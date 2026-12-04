import { runMain } from "../../scripts/lib/cli.ts";
import { cfg } from "./lib/config.ts";
import { runCompose } from "./lib/docker.ts";
import { uploadFonts } from "./lib/fonts.ts";
import { ensureDesign } from "./lib/import.ts";
import { Penpot, PenpotError } from "./lib/penpot.ts";

// oxlint-disable no-await-in-loop -- the login retry loop awaits sequentially on purpose

const main = async (): Promise<void> => {
  console.log(await runCompose("up", "-d"));

  console.log("Waiting for the Penpot API ...");

  // Create the profile once on the very first boot.
  const penpot = new Penpot(cfg.url);
  const deadline = Date.now() + 4 * 60 * 1000;
  let provisioned = false;

  for (;;) {
    try {
      await penpot.login(cfg.email, cfg.password);
      break;
    } catch (error) {
      const isAuth =
        error instanceof PenpotError &&
        error.status !== undefined &&
        error.status >= 400 &&
        error.status < 500;
      if (isAuth && !provisioned) {
        console.log("Profile not found - creating it with manage.py ...");

        await runCompose(
          "exec",
          "-T",
          "penpot-backend",
          "python3",
          "manage.py",
          "create-profile",
          "-e",
          cfg.email,
          "-p",
          cfg.password,
          "-n",
          "gophercon.jp Creative",
          "--skip-tutorial",
          "--skip-walkthrough",
        );
        provisioned = true;
        continue;
      }

      if (Date.now() > deadline) {
        throw error;
      }
      await Bun.sleep(3000);
    }
  }

  console.log("Ensuring the gophercon.jp project / design files ...");

  const designs: { file: string; fileId: string; action: string }[] = [];
  for (const file of [...cfg.files, ...cfg.libs]) {
    const design = await ensureDesign(penpot, file);
    designs.push({ file, fileId: design.fileId, action: design.action });
  }

  console.log("Uploading fonts from public/font ...");

  const teams = await penpot.getTeams();
  const team = teams.find((t) => t.isDefault) ?? teams[0];
  if (team) {
    await uploadFonts(penpot, team.id);
  }

  console.log("");
  console.log("Penpot is ready:");
  console.log(`  URL:     ${cfg.url}`);
  console.log(`  Account: ${cfg.email} / ${cfg.password}`);
  console.log(`  Project: ${cfg.project}`);
  for (const design of designs) {
    console.log(`  File:    ${design.file} (${design.fileId})   [${design.action}]`);
  }
  console.log("");
  console.log("To design with VS Code Copilot Chat (via MCP):");
  console.log(`  1. Open ${cfg.url} and sign in with the account above.`);
  console.log("  2. Open the design file (project: gophercon.jp).");
  console.log("  3. Enable MCP: Account -> Integrations -> MCP Server (generate a key if asked).");
  console.log("  4. Run `bun run penpot:mcp` and paste the URL it shows (writes .mcp.json).");
  console.log("  5. Start a session with Copilot harness and ask Copilot to create the design.");
  console.log("");
  console.log("MCP always acts on the page focused in the active Penpot tab.");
};

runMain(main, "penpot");

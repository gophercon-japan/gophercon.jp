import { chmodSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";

import { ask, runMain } from "../../scripts/lib/cli.ts";
import { paths } from "./lib/config.ts";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const loadMcpConfig = (): Record<string, unknown> => {
  if (!existsSync(paths.workspaceMcp)) {
    return {};
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(paths.workspaceMcp, "utf8"));
  } catch {
    throw new Error(`Cannot parse ${paths.workspaceMcp} as JSON; fix it manually, then re-run.`);
  }
  if (!isRecord(parsed)) {
    throw new Error(`${paths.workspaceMcp} must be a JSON object; fix it manually, then re-run.`);
  }

  return parsed;
};

const main = async (): Promise<void> => {
  const input = (await ask("MCP URL (Account -> Integrations -> MCP Server): ")).trim();
  if (!input) {
    throw new Error("No URL given");
  }

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new Error(`Invalid MCP URL: ${input}`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`Invalid MCP URL: only http: and https: are supported (got ${url.protocol})`);
  }

  const config = loadMcpConfig();
  const existingServers = config.mcpServers;
  if (existingServers !== undefined && !isRecord(existingServers)) {
    throw new Error(
      `${paths.workspaceMcp} has an invalid "mcpServers" entry; fix it manually, then re-run.`,
    );
  }

  config.mcpServers = {
    ...existingServers,
    penpot: { type: "http", url: url.toString(), tools: ["*"] },
  };

  mkdirSync(dirname(paths.workspaceMcp), { recursive: true });
  // The URL embeds an MCP key; keep the file readable only by the owner.
  await Bun.write(paths.workspaceMcp, `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600 });
  chmodSync(paths.workspaceMcp, 0o600);

  console.log(`Wrote ${paths.workspaceMcp}`);
  console.log("Start a session with Copilot harness, then verify with");
  console.log("`MCP: List Servers` or by asking Copilot to use the penpot tools.");
  console.log("The file contains your MCP key but is git-ignored (.mcp.json).");
};

runMain(main, "penpot");

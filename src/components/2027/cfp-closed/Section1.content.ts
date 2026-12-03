import { t, type Dictionary } from "intlayer";

import type { Breakable } from "../../_common/breakable/types";

export const key = "2027-cfp-closed-section1" as const;

const content = {
  key,
  content: {
    title: t<Breakable>({
      en: [["Call for", "Proposals"], "is closed"],
      ja: [["プロポーザル", "募集は"], "終了しました"],
    }),
    body: t<Breakable>({
      en: [
        ["Thank you", ["for your", "submissions."]],
        { break: true },
        [
          [["The selection results", "have been sent"], "to all applicants."],
          [
            ["If you haven't", "received an email,"],
            ["please check", "your spam folder."],
          ],
          [
            ["If you still", "can't find it,"],
            [
              "contact us at",
              { link: "program@gophercon.jp →", href: "mailto:program@gophercon.jp" },
            ],
          ],
        ],
      ],
      ja: [
        [
          ["たくさんの", "ご応募、"],
          ["誠に", "ありがとう", "ございました。"],
        ],
        { break: true },
        [
          ["ご応募いただいた", "皆さまに、"],
          ["選考結果を", "メールで", "お送りしました。"],
        ],
        [
          ["メールが", "届いていない場合は、"],
          ["迷惑メールフォルダを", "ご確認のうえ、"],
          [
            [{ link: "program@gophercon.jp", href: "mailto:program@gophercon.jp" }, "まで"],
            "お問い合わせください。",
          ],
        ],
      ],
    }),
  },
} satisfies Dictionary;

export default content;

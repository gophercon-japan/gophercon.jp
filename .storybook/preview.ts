import { definePreview } from "@storybook-astro/framework";

import Styles2027 from "./2027Styles.astro";
import IndexStyles from "./indexStyles.astro";

const preview = definePreview({
  decorators: [
    (_Story, context) => {
      switch ((context.title ?? "").split("/")[0]) {
        case "2027":
          return { component: Styles2027 };
        case "Index":
        default:
          return { component: IndexStyles };
      }
    },
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});

export default preview;

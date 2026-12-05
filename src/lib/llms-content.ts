import { llmsFullTxt, llmsTxt, ROOT_URL } from "@/lib/seo-kit";
import { ABOUT, FAQ, HOW_IT_WORKS } from "@/lib/home-content";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const details = ABOUT.join("\n\n");

/** /llms.txt: what the site is and where to read more. */
export function llmsIndex(): string {
  return llmsTxt({
    name: SITE_NAME,
    summary: SITE_DESCRIPTION,
    details,
    sections: [
      {
        title: "Pages",
        links: [
          { title: "Drive", url: `${SITE_URL}/`, description: "the game, with About, How it works and FAQ" },
          { title: "Full text", url: `${SITE_URL}/llms-full.txt`, description: "the page's copy as plain Markdown" },
        ],
      },
      {
        title: "About the author",
        links: [
          { title: "Source code", url: "https://github.com/BadCodesGG/drive", description: "the game's repository" },
          { title: "badcodes.dev", url: ROOT_URL, description: "the other apps by the same author" },
        ],
      },
    ],
  });
}

/** /llms-full.txt: the home page's copy itself. */
export function llmsFull(): string {
  return llmsFullTxt({
    name: SITE_NAME,
    summary: SITE_DESCRIPTION,
    details,
    sections: [
      { title: "How it works", entries: HOW_IT_WORKS.map((step) => ({ title: step.title, body: step.body })) },
      { title: "FAQ", entries: FAQ.map((item) => ({ title: item.question, body: item.answer })) },
    ],
  });
}

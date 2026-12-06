import { ROOT_URL } from "@/lib/seo-kit";
import { ABOUT, FAQ, HOW_IT_WORKS } from "@/lib/home-content";

const H2 = "font-display text-2xl font-black tracking-tight text-ink md:text-3xl";
const LINK = "inline-block py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-ink underline decoration-dotted underline-offset-2 hover:decoration-solid focus-visible:outline-2 focus-visible:outline-accent";

/**
 * The About, How it works and FAQ copy under the stage, server-rendered so crawlers and readers
 * without JavaScript get the same text. Outside the stage section, so the game's fade and inert
 * never touch it; while a drive is under way globals.css hides it (data-home-copy) and locks the
 * page, since the drive fills the window on its own.
 */
export function HomeCopy() {
  return (
    <div data-home-copy className="border-t border-border bg-surface">
      <div className="mx-auto max-w-3xl space-y-14 px-6 py-16 leading-relaxed text-ink-secondary md:px-16">
        <section aria-labelledby="about" className="space-y-4">
          <h2 id="about" className={H2}>
            About Drive
          </h2>
          {ABOUT.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>

        <section aria-labelledby="how-it-works" className="space-y-5">
          <h2 id="how-it-works" className={H2}>
            How it works
          </h2>
          <ol className="grid gap-3 sm:grid-cols-2">
            {HOW_IT_WORKS.map((step, i) => (
              <li key={step.title} className="border border-border bg-bg p-4 sm:last:odd:col-span-2">
                <h3 className="mb-1.5 font-display text-lg font-bold text-ink">
                  <span className="mr-2 font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {step.title}
                </h3>
                <p className="text-sm md:text-base">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="faq" className="space-y-5">
          <h2 id="faq" className={H2}>
            Frequently asked questions
          </h2>
          <dl className="space-y-6">
            {FAQ.map((item) => (
              <div key={item.question} className="space-y-1.5">
                <dt className="font-display text-lg font-bold text-ink">{item.question}</dt>
                <dd>{item.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}

/** The page footer: the link back to the root site. Hidden with the copy while driving. */
export function HomeFooter() {
  return (
    <footer data-home-copy className="border-t border-border bg-bg px-6 py-6 text-center">
      <a href={ROOT_URL} target="_top" className={LINK}>
        Part of badcodes.dev
      </a>
    </footer>
  );
}

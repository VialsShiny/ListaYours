import { PageHero } from "@/components/layout/PageHero";
import { Notice } from "@/components/feedback/Notice";
import { legal } from "@/content/voice-legal";

type LegalPageProps = {
  eyebrow: string;
  title: string;
  sections: Array<{ title: string; paragraphs: string[] }>;
};

/**
 * Static legal page: hero, review notice, then titled sections of plain paragraphs.
 */
export function LegalPage({ eyebrow, title, sections }: LegalPageProps) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} />
      <div className="container flex max-w-3xl flex-col gap-8 pt-10 pb-12 md:pt-14">
        <Notice>{legal.reviewNote}</Notice>
        {sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-3">
            <h2 className="display-sub text-[clamp(1.25rem,7vw,1.75rem)] break-words">
              {section.title}
            </h2>
            {section.paragraphs.map((text) => (
              <p key={text} className="text-secondary break-words text-soft">
                {text}
              </p>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

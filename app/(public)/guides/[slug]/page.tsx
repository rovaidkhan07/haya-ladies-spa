import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { GUIDES, getGuide } from "@/lib/guides";
import { SITE_NAME, SITE_URL, breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.metaTitle,
    description: guide.metaDescription,
    path: `/guides/${guide.slug}`,
    keywords: [guide.primaryKeyword, ...guide.keywords],
    ogType: "article",
  });
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.metaDescription,
    inLanguage: "en-PK",
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntityOfPage: `${SITE_URL}/guides/${guide.slug}`,
    image: `${SITE_URL}/images/og.jpg`,
  };

  return (
    <article className="mx-auto max-w-[800px] px-4 py-12">
      <JsonLd
        data={[
          articleJsonLd,
          faqJsonLd(guide.faqs),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/guides" },
            { name: guide.title, path: `/guides/${guide.slug}` },
          ]),
        ]}
      />
      <p className="section-label">Haya Guides</p>
      <h1 className="font-display text-4xl sm:text-5xl mt-2 leading-tight">{guide.title}</h1>
      <p className="text-muted mt-5 leading-relaxed">{guide.intro}</p>

      {guide.sections.map((section) => (
        <section key={section.heading} className="mt-10">
          <h2 className="font-display text-3xl">{section.heading}</h2>
          {section.paragraphs.map((p) => (
            <p key={p.slice(0, 40)} className="text-muted mt-3 leading-relaxed">{p}</p>
          ))}
          {section.bullets && (
            <ul className="mt-4 space-y-2 text-sm text-muted">
              {section.bullets.map((b) => (
                <li key={b} className="flex gap-2">
                  <span aria-hidden="true" className="text-gold-dark">•</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <section className="mt-12">
        <h2 className="font-display text-3xl mb-5">Frequently asked questions</h2>
        <div className="space-y-3">
          {guide.faqs.map((f) => (
            <details key={f.question} className="bg-white rounded-2xl card-shadow card-hover p-5">
              <summary className="cursor-pointer font-medium min-h-[44px] flex items-center">{f.question}</summary>
              <p className="text-sm text-muted mt-2 leading-relaxed">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <nav aria-label="Related pages" className="mt-12 bg-sand rounded-2xl p-6">
        <h2 className="font-display text-2xl mb-4">Continue exploring</h2>
        <ul className="space-y-2 text-sm">
          {guide.related.map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="text-emerald font-medium hover:underline">
                {r.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/guides" className="text-emerald font-medium hover:underline">
              All spa guides for women
            </Link>
          </li>
        </ul>
      </nav>
    </article>
  );
}

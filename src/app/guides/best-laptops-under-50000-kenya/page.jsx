import ArticleLayout from '@/src/components/content/ArticleLayout';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://smartnest.co.ke';
const title = 'Best Laptops Under KSh 50,000 in Kenya';
const description =
  'What to expect from a laptop under KSh 50,000 in Kenya, the specifications worth prioritising and how to avoid a bad buy.';

export const metadata = {
  title,
  description,
  alternates: { canonical: '/guides/best-laptops-under-50000-kenya' },
  openGraph: { title, description, url: '/guides/best-laptops-under-50000-kenya', type: 'article' },
};

const faq = [
  {
    q: 'Can I get a good laptop under KSh 50,000 in Kenya?',
    a: 'Yes. Refurbished business laptops with an Intel Core i5, 8GB RAM and a 256GB SSD are commonly available in this range. Look for a warranty and check battery health.',
  },
  {
    q: 'Is a Core i5 better than a Core i3?',
    a: 'Generally yes for multitasking and longer useful life. An older Core i5 often performs better than a newer low-end processor, but generation, RAM and storage also matter.',
  },
  {
    q: 'Should I upgrade RAM or storage first?',
    a: 'If the laptop has 4GB RAM, upgrade to 8GB first. If it has 8GB and a hard drive, move to a 256GB or 512GB SSD for the biggest everyday speed improvement.',
  },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      headline: title,
      description,
      author: { '@type': 'Organization', name: 'SmartNest' },
      publisher: { '@type': 'Organization', name: 'SmartNest' },
      mainEntityOfPage: `${siteUrl}/guides/best-laptops-under-50000-kenya`,
    },
    {
      '@type': 'FAQPage',
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ArticleLayout title={title} description={description} faq={faq}>
        <h2 className="text-2xl font-bold text-gray-900">What KSh 50,000 buys</h2>
        <p>
          In this budget, refurbished business laptops usually offer the best value: Intel Core i5
          or Ryzen 5 processors, 8GB RAM, a 256GB SSD and a 14-inch Full HD screen. New laptops at
          this price tend to use entry-level processors and may have 4GB or 8GB RAM.
        </p>

        <h2 className="text-2xl font-bold text-gray-900">Specifications to prioritise</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>8GB RAM</strong> — do not buy 4GB unless you can upgrade it immediately.</li>
          <li><strong>SSD storage</strong> — 256GB minimum; avoid a hard drive as the main disk.</li>
          <li><strong>Core i5 / Ryzen 5</strong> — 8th generation Intel or newer is a good baseline.</li>
          <li><strong>Full HD screen</strong> — 1920×1080 is much more comfortable than 1366×768.</li>
          <li><strong>Battery health</strong> — ask for the report on refurbished machines.</li>
        </ul>

        <h2 className="text-2xl font-bold text-gray-900">What to avoid</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Laptops with no warranty or no way to test before paying.</li>
          <li>4GB RAM soldered to the board with no upgrade path.</li>
          <li>Very old processors sold only because the screen looks new.</li>
          <li>“Gaming” laptops at this price with weak integrated graphics and poor batteries.</li>
        </ul>

        <h2 className="text-2xl font-bold text-gray-900">Best use cases</h2>
        <p>
          At this budget, expect a dependable machine for browsing, Microsoft Office, online
          classes, accounting, customer support and light photo editing. Serious video editing,
          3D rendering and modern gaming need a higher budget.
        </p>

        <p>
          See current stock in our{' '}
          <a className="text-emerald-700 font-medium hover:underline" href="/category/laptops">
            laptops category
          </a>{' '}
          or read the{' '}
          <a className="text-emerald-700 font-medium hover:underline" href="/guides/refurbished-vs-new-laptops-kenya">
            refurbished vs new comparison
          </a>.
        </p>
      </ArticleLayout>
    </>
  );
}

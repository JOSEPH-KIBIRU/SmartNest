import ArticleLayout from '@/src/components/content/ArticleLayout';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://smartnest.co.ke';
const title = 'Refurbished vs New Laptops in Kenya';
const description =
  'Should you buy a refurbished or new laptop in Kenya? Compare price, warranty, battery, performance and risk before choosing.';

export const metadata = {
  title,
  description,
  alternates: { canonical: '/guides/refurbished-vs-new-laptops-kenya' },
  openGraph: { title, description, url: '/guides/refurbished-vs-new-laptops-kenya', type: 'article' },
};

const faq = [
  {
    q: 'Are refurbished laptops reliable?',
    a: 'Quality refurbished business laptops are reliable when the seller tests the screen, keyboard, ports, battery and storage, and offers a warranty. Business-grade HP, Dell and Lenovo machines are designed for years of office use and are easier to repair.',
  },
  {
    q: 'What does ex-UK laptop mean in Kenya?',
    a: 'It usually means a laptop previously used in the United Kingdom and imported after being refurbished or cleared from corporate use. Ask about battery health, warranty and whether the charger is included.',
  },
  {
    q: 'Do refurbished laptops come with a warranty?',
    a: 'Reputable sellers offer a warranty, often 3–12 months depending on the model and condition. Always confirm what is covered and get it in writing.',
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
      mainEntityOfPage: `${siteUrl}/guides/refurbished-vs-new-laptops-kenya`,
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
        <h2 className="text-2xl font-bold text-gray-900">The short answer</h2>
        <p>
          Buy new if you need the latest processor, the longest warranty and a fresh battery, and
          your budget allows it. Buy refurbished if you want the best performance per shilling and
          you are buying from a seller who tests the machine and backs it with a warranty.
        </p>

        <h2 className="text-2xl font-bold text-gray-900">Cost comparison</h2>
        <p>
          A refurbished ex-UK business laptop can cost 40–60% less than a comparable new model.
          That difference often pays for a RAM or SSD upgrade, a bag, a mouse and still leaves
          change. New entry-level laptops have become more affordable, but their processors and
          build quality may be lower than a premium business machine from a previous generation.
        </p>

        <h2 className="text-2xl font-bold text-gray-900">What you gain with new</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Full manufacturer warranty and the latest components.</li>
          <li>A battery with little or no wear.</li>
          <li>Newer ports, Wi-Fi standards and software support.</li>
        </ul>

        <h2 className="text-2xl font-bold text-gray-900">What you gain with refurbished</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>More performance for the same budget, especially business-class machines.</li>
          <li>Repairable designs with widely available parts and chargers.</li>
          <li>Better resale value relative to what you paid.</li>
        </ul>

        <h2 className="text-2xl font-bold text-gray-900">The refurbished checklist</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Ask for battery health and test the charger.</li>
          <li>Check the screen for dead pixels and pressure marks.</li>
          <li>Test every port, the keyboard, trackpad, webcam and speakers.</li>
          <li>Confirm the SSD size and whether RAM is soldered or upgradeable.</li>
          <li>Get a written warranty and a receipt with the serial number.</li>
        </ul>

        <p>
          Browse our{' '}
          <a className="text-emerald-700 font-medium hover:underline" href="/category/laptops">
            laptops in Kenya
          </a>{' '}
          or read the{' '}
          <a className="text-emerald-700 font-medium hover:underline" href="/guides/laptop-buying-guide-kenya">
            full laptop buying guide
          </a>.
        </p>
      </ArticleLayout>
    </>
  );
}

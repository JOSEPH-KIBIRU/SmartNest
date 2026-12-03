import ArticleLayout from '@/src/components/content/ArticleLayout';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://smartnest.co.ke';
const title = 'Laptop Buying Guide Kenya (2026)';
const description =
  'How to choose a laptop in Kenya: budget, RAM, SSD, processor, battery, warranty, new vs refurbished and where to buy in Nairobi.';

export const metadata = {
  title,
  description,
  alternates: { canonical: '/guides/laptop-buying-guide-kenya' },
  openGraph: { title, description, url: '/guides/laptop-buying-guide-kenya', type: 'article' },
};

const faq = [
  {
    q: 'How much should I spend on a laptop in Kenya?',
    a: 'A reliable refurbished business laptop starts around KSh 25,000–40,000. Brand-new entry laptops cost roughly KSh 45,000–70,000, while gaming and professional machines run from KSh 80,000 upwards.',
  },
  {
    q: 'Is 8GB RAM enough for a laptop in Kenya?',
    a: '8GB is enough for browsing, office work, online classes and light design. Choose 16GB if you run many browser tabs, design software, virtual machines or games.',
  },
  {
    q: 'Should I buy a new or refurbished laptop?',
    a: 'Refurbished business laptops give better value per shilling and are usually easier to repair. Buy from a seller who offers a warranty, shows battery health and tests the keyboard, screen and ports.',
  },
  {
    q: 'Do you deliver laptops outside Nairobi?',
    a: 'Yes. Nairobi orders are usually delivered the same or next day, and countrywide delivery is arranged through courier services.',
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
      mainEntityOfPage: `${siteUrl}/guides/laptop-buying-guide-kenya`,
    },
    {
      '@type': 'FAQPage',
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Nyumbani', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: `${siteUrl}/guides` },
        { '@type': 'ListItem', position: 3, name: title, item: `${siteUrl}/guides/laptop-buying-guide-kenya` },
      ],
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
        <h2 className="text-2xl font-bold text-gray-900">Start with the work, not the brand</h2>
        <p>
          The right laptop depends on what you do every day. A student writing assignments and
          attending online classes has different needs from a designer rendering video or a gamer
          running modern titles. Decide the main use first, then match the processor, memory and
          storage to it.
        </p>

        <h2 className="text-2xl font-bold text-gray-900">Minimum specifications to look for</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Processor:</strong> Intel Core i5 (8th gen or newer) or AMD Ryzen 5.</li>
          <li><strong>Memory:</strong> 8GB minimum; 16GB for design, development or gaming.</li>
          <li><strong>Storage:</strong> 256GB SSD minimum. Avoid mechanical hard drives for the main drive.</li>
          <li><strong>Display:</strong> 14–15.6 inches, Full HD (1920×1080) where possible.</li>
          <li><strong>Battery:</strong> Ask for battery health on refurbished units and expect 4–8 hours of light use.</li>
          <li><strong>Ports:</strong> USB-A, USB-C, HDMI and a headphone jack are still practical for Kenyan offices and classrooms.</li>
        </ul>

        <h2 className="text-2xl font-bold text-gray-900">New or refurbished?</h2>
        <p>
          Brand-new laptops offer the latest processors, longer warranty and the newest battery.
          Refurbished business laptops — especially ex-UK HP EliteBook, Dell Latitude and Lenovo
          ThinkPad models — often cost half as much and are built to be repaired. The key is buying
          from a seller who checks the screen, keyboard, ports, battery and storage before delivery.
        </p>

        <p>
          Read our detailed comparison:{' '}
          <a className="text-emerald-700 font-medium hover:underline" href="/guides/refurbished-vs-new-laptops-kenya">
            refurbished vs new laptops in Kenya
          </a>.
        </p>

        <h2 className="text-2xl font-bold text-gray-900">Set a realistic budget</h2>
        <p>
          In Kenya, a usable refurbished business laptop generally starts around KSh 25,000. Expect
          KSh 45,000–70,000 for a solid new entry-level machine, and KSh 80,000+ for gaming,
          creative work or premium ultrabooks. Always include the cost of a bag, mouse and any
          storage upgrade.
        </p>

        <h2 className="text-2xl font-bold text-gray-900">Check before you pay</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Test the keyboard, trackpad, webcam, speakers, Wi-Fi and every USB port.</li>
          <li>Ask for the battery report or health percentage.</li>
          <li>Confirm the warranty period and what it covers.</li>
          <li>Check that the charger is the correct original or compatible model.</li>
          <li>Get a receipt with the serial number.</li>
        </ul>

        <h2 className="text-2xl font-bold text-gray-900">Where to buy in Kenya</h2>
        <p>
          Buy from a seller with a physical location, clear warranty terms and after-sales support.
          SmartNest delivers in Nairobi and countrywide, and can advise on the right configuration
          for your budget. Browse our{' '}
          <a className="text-emerald-700 font-medium hover:underline" href="/category/laptops">
            laptops category
          </a>{' '}
          or message us on WhatsApp.
        </p>
      </ArticleLayout>
    </>
  );
}

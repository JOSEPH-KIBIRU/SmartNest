import Link from 'next/link';
import { Mail, MapPin, MessageCircle, Phone, Clock, Truck, ShieldCheck, Wrench } from 'lucide-react';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://smartnest.co.ke';
const title = 'Contact SmartNest Kenya';
const description =
  'Contact SmartNest for laptops, computer accessories, home goods, delivery and repair support in Nairobi and across Kenya.';

export const metadata = {
  title,
  description,
  alternates: { canonical: '/contact' },
  openGraph: { title, description, url: '/contact', type: 'website' },
};

const faq = [
  {
    q: 'Do you deliver outside Nairobi?',
    a: 'Yes. We deliver countrywide through courier partners. Delivery timelines and fees depend on the destination.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'Checkout currently supports cash on delivery. For M-Pesa or bank transfer arrangements, contact us on WhatsApp before ordering.',
  },
  {
    q: 'Do you repair laptops?',
    a: 'Yes. We handle screen replacement, keyboard and battery replacement, SSD upgrades, software installation and general diagnostics.',
  },
  {
    q: 'Can I get advice before buying?',
    a: 'Yes. Send us your budget and what you need the device for, and we will recommend a suitable option.',
  },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'LocalBusiness',
      '@id': `${siteUrl}/#business`,
      name: 'SmartNest',
      url: siteUrl,
      telephone: '+254738119756',
      email: 'support@smartnest.co.ke',
      priceRange: 'KES',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Nairobi',
        addressCountry: 'KE',
      },
      areaServed: ['Nairobi', 'Kenya'],
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '08:00',
          closes: '18:00',
        },
      ],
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
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Contact', item: `${siteUrl}/contact` },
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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Contact SmartNest</h1>
        <p className="text-lg text-gray-600 mb-8">
          Help with fashion, electronics, laptops, delivery or repairs.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-gray-900">Contact details</h2>
            <p className="flex items-center gap-3 text-gray-700">
              <Phone className="h-5 w-5 text-emerald-700" /> +254 738 119 756
            </p>
            <p className="flex items-center gap-3 text-gray-700">
              <MessageCircle className="h-5 w-5 text-emerald-700" /> WhatsApp: +254 738 119 756
            </p>
            <p className="flex items-center gap-3 text-gray-700">
              <Mail className="h-5 w-5 text-emerald-700" /> support@smartnest.co.ke
            </p>
            <p className="flex items-center gap-3 text-gray-700">
              <MapPin className="h-5 w-5 text-emerald-700" /> Nairobi, Kenya
            </p>
            <p className="flex items-center gap-3 text-gray-700">
              <Clock className="h-5 w-5 text-emerald-700" /> Mon–Sat, 8:00am–6:00pm
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-gray-900">Delivery, payment & repairs</h2>
            <p className="flex items-start gap-3 text-gray-700">
              <Truck className="h-5 w-5 text-emerald-700 mt-0.5" />
              Same or next-day delivery in Nairobi; countrywide courier delivery.
            </p>
            <p className="flex items-start gap-3 text-gray-700">
              <ShieldCheck className="h-5 w-5 text-emerald-700 mt-0.5" />
              Cash on delivery at checkout. Contact us for M-Pesa or bank transfer arrangements.
            </p>
            <p className="flex items-start gap-3 text-gray-700">
              <Wrench className="h-5 w-5 text-emerald-700 mt-0.5" />
              Laptop repairs, upgrades and diagnostics. See our{' '}
              <Link href="/category/laptop-repairs" className="text-emerald-700 font-medium hover:underline">
                repair services
              </Link>.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-12">
          <a
            href="https://wa.me/254738119756"
            className="inline-flex items-center justify-center px-6 py-3 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800"
          >
            <MessageCircle className="mr-2 h-5 w-5" /> Chat on WhatsApp
          </a>
          <Link
            href="/products"
            className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
          >
            Browse Products
          </Link>
          <Link
            href="/guides"
            className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
          >
            Buying Guides
          </Link>
        </div>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faq.map((item) => (
              <details key={item.q} className="bg-white border border-gray-200 rounded-lg p-4">
                <summary className="font-semibold text-gray-900 cursor-pointer">{item.q}</summary>
                <p className="mt-2 text-gray-700">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

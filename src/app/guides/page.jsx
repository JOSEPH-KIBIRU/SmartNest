import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';

export const metadata = {
  title: 'Buying Guides',
  description:
    'Laptop and computer buying guides for Kenya: choosing specifications, new vs refurbished, budgets and where to buy.',
  alternates: { canonical: '/guides' },
};

const guides = [
  {
    href: '/guides/laptop-buying-guide-kenya',
    title: 'Laptop Buying Guide Kenya',
    description: 'Specifications, budget, warranty and what to check before paying for a laptop.',
  },
  {
    href: '/guides/refurbished-vs-new-laptops-kenya',
    title: 'Refurbished vs New Laptops',
    description: 'Price, warranty, battery and risk compared before you choose.',
  },
  {
    href: '/guides/best-laptops-under-50000-kenya',
    title: 'Best Laptops Under KSh 50,000',
    description: 'What to expect in this budget and how to avoid a bad buy.',
  },
];

export default function Page() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center gap-2 mb-3">
        <BookOpen className="h-6 w-6 text-emerald-700" />
        <h1 className="text-3xl font-bold text-gray-900">Buying Guides</h1>
      </div>
      <p className="text-gray-600 mb-8">
        Practical advice for buying laptops and computer equipment in Kenya.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {guides.map((guide) => (
          <Link
            key={guide.href}
            href={guide.href}
            className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow group"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-emerald-700">
              {guide.title}
            </h2>
            <p className="text-sm text-gray-600 mb-4">{guide.description}</p>
            <span className="inline-flex items-center text-emerald-700 text-sm font-medium">
              Read more <ArrowRight className="ml-1 h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

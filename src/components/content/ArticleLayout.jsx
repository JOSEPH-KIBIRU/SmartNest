import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';

export default function ArticleLayout({
  title,
  description,
  breadcrumb,
  children,
  faq = [],
}) {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-gray-500 mb-5">
        <Link href="/" className="hover:text-emerald-700">Home</Link>
        <span>/</span>
        <Link href="/guides" className="hover:text-emerald-700">Guides</Link>
        <span>/</span>
        <span className="text-gray-700">{breadcrumb || title}</span>
      </nav>

      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">{title}</h1>
      <p className="text-lg text-gray-600 mb-8">{description}</p>

      <div className="space-y-5 text-gray-700 leading-relaxed">{children}</div>

      {faq.length > 0 && (
        <section className="mt-12">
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
      )}

      <div className="mt-12 bg-emerald-50 border border-emerald-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Ready to buy?</h2>
        <p className="text-gray-700 mb-4">
          Browse laptops and computer products, or contact us for free buying advice.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/category/laptops"
            className="inline-flex items-center justify-center px-5 py-3 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800"
          >
            Browse Laptops <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
          <a
            href="https://wa.me/254738119756"
            className="inline-flex items-center justify-center px-5 py-3 bg-white border border-emerald-300 text-emerald-700 rounded-lg font-semibold hover:bg-emerald-100"
          >
            <Phone className="mr-2 h-4 w-4" /> WhatsApp 0738 119 756
          </a>
        </div>
      </div>
    </article>
  );
}

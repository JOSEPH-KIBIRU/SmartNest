'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

const TABS = [
  { key: 'jacket', label: 'Jackets' },
  { key: 'shirt', label: 'Shirts' },
  { key: 't-shirt', label: 'T-Shirts' },
  { key: 'pants', label: 'Pants' },
  { key: 'dress', label: 'Dresses' },
  { key: 'hoodie', label: 'Hoodies' },
];

function Hanger() {
  return (
    <svg viewBox="0 0 80 52" className="w-16 h-10 mx-auto text-zinc-500" aria-hidden="true">
      <path
        d="M40 4c0-3 2-4 4-4 3 0 5 2 5 5 0 4-4 5-4 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M40 14 10 38c-2 1.6-1 4 1.6 4h56.8c2.6 0 3.6-2.4 1.6-4L40 14Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ClothingRail({ products = [] }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const headingRef = useRef(null);
  const [activeType, setActiveType] = useState('jacket');

  const railItems = products
    .filter((product) => product.garmentType === activeType)
    .sort((a, b) => a.name.localeCompare(b.name));

  useLayoutEffect(() => {
    let ctx;
    let media;
    let cancelled = false;

    const setup = async () => {
      const gsapModule = await import('gsap');
      const gsap = gsapModule.default ?? gsapModule.gsap;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;

      ctx = gsap.context(() => {
        const letters = headingRef.current?.querySelectorAll('[data-letter]');
        if (letters?.length && !reduceMotion) {
          gsap.from(letters, {
            yPercent: 115,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.035,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
            },
          });
        }

        if (reduceMotion) return;

        const cards = trackRef.current?.querySelectorAll('[data-rail-card]');
        if (cards?.length) {
          gsap.fromTo(
            cards,
            { opacity: 0, y: 26, rotateZ: -3 },
            {
              opacity: 1,
              y: 0,
              rotateZ: 0,
              duration: 0.5,
              ease: 'power2.out',
              stagger: 0.06,
            },
          );
        }

        media = gsap.matchMedia();
        media.add('(min-width: 768px)', () => {
          const track = trackRef.current;
          const section = sectionRef.current;
          if (!track || !section) return;

          const distance = Math.max(
            0,
            track.scrollWidth - window.innerWidth + 96,
          );
          if (distance === 0) return;

          const tween = gsap.to(track, {
            x: -distance,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              end: 'bottom 20%',
              scrub: 1.1,
              invalidateOnRefresh: true,
            },
          });

          const cards = track.querySelectorAll('[data-rail-card]');
          if (cards.length) {
            gsap.to(cards, {
              rotateY: 10,
              rotateZ: 1.5,
              stagger: 0.04,
              ease: 'sine.inOut',
              scrollTrigger: {
                trigger: section,
                start: 'top 80%',
                end: 'bottom 20%',
                scrub: 1.4,
              },
            });
          }

          return () => tween.kill();
        });
      }, sectionRef);
    };

    setup();

    return () => {
      cancelled = true;
      media?.revert();
      ctx?.revert();
    };
  }, [activeType, products.length]);

  if (products.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#f5ede3] text-gray-900"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 md:pt-20">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.3em] uppercase text-emerald-800 mb-3">
              Shop the rail
            </p>
            <h2
              ref={headingRef}
              aria-label="New in fashion"
              className="text-4xl md:text-6xl font-black tracking-tight leading-none overflow-hidden"
            >
              {'NEW IN FASHION'.split('').map((character, index) => (
                <span key={`${character}-${index}`} data-letter className="inline-block">
                  {character === ' ' ? '\u00A0' : character}
                </span>
              ))}
            </h2>
            <p className="text-gray-600 mt-4 max-w-xl">
              Pick a garment type, then scroll the rail. Five colours per style,
              styled for everyday Kenya.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/rack"
              className="inline-flex items-center rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
            >
              Open the interactive rack
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/category/fashion"
              className="inline-flex items-center text-emerald-800 font-semibold hover:text-emerald-900"
            >
              Shop all fashion <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-7" role="tablist" aria-label="Clothing types">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeType === tab.key}
              onClick={() => setActiveType(tab.key)}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                activeType === tab.key
                  ? 'bg-emerald-800 text-white border-emerald-800'
                  : 'bg-transparent text-gray-700 border-gray-400 hover:border-emerald-700 hover:text-emerald-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto md:overflow-hidden mt-10">
        <div className="relative min-w-full pt-10">
          <div className="absolute top-8 left-0 right-0 h-2 bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700 shadow-md" />
          <div className="absolute top-8 left-0 right-0 h-10 bg-gradient-to-b from-black/10 to-transparent" />

          <div
            ref={trackRef}
            className="flex gap-8 md:gap-14 px-6 md:px-16 pb-20 will-change-transform"
          >
            {railItems.map((product, index) => (
              <Link
                key={product._id}
                href={`/product/${product.slug || product._id}`}
                data-rail-card
                className="group block w-[170px] md:w-[220px] shrink-0 snap-center"
                style={{ transform: `rotateY(${index % 2 === 0 ? -3 : 3}deg)` }}
              >
                <div className="relative z-10 -mt-2">
                  <Hanger />
                </div>
                <div className="relative aspect-[3/4] bg-[#f5ede3] overflow-hidden rounded-sm -mt-10">
                  <Image
                    src={product.images?.[0] || '/placeholder.svg'}
                    alt={product.name}
                    fill
                    priority={index < 3}
                    sizes="(max-width: 768px) 45vw, 220px"
                    className="object-contain p-1 drop-shadow-[0_7px_12px_rgba(0,0,0,0.16)] transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2 left-2 bg-emerald-800 text-white text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-sm">
                    New
                  </span>
                </div>
                <div className="mt-3 text-center">
                  <p className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-emerald-800">
                    {product.name}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    KSh {product.price.toLocaleString()}
                  </p>
                  <span className="inline-flex items-center gap-1.5 mt-1.5 text-xs text-gray-600">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/10"
                      style={{ backgroundColor: product.attributes?.colorHex || '#d1d5db' }}
                    />
                    {product.attributes?.color || 'Colour'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

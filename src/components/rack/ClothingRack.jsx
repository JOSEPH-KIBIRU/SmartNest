'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import RackRail from './RackRail';
import SelectedGarment from './SelectedGarment';
import GarmentDetails from './GarmentDetails';
import RackNavigation from './RackNavigation';

function availableSizes(product) {
  const raw = product?.attributes?.sizes;
  if (Array.isArray(raw) && raw.length > 0) return raw.map(String);
  return ['S', 'M', 'L', 'XL', 'XXL'];
}

function defaultSize(product) {
  const sizes = availableSizes(product);
  return sizes[Math.min(1, sizes.length - 1)];
}

function baseName(product) {
  return (product.name.split(' - ')[0] || product.name).trim();
}

async function loadGsap() {
  const module = await import('gsap');
  return module.default ?? module.gsap;
}

export default function ClothingRack({ groups = [] }) {
  const initialSlug =
    groups.find((group) => group.products.length > 0)?.slug ||
    groups[0]?.slug ||
    '';

  const [activeSlug, setActiveSlug] = useState(initialSlug);
  const [selectedId, setSelectedId] = useState(null);
  const [view, setView] = useState('front');
  const [selectedSize, setSelectedSize] = useState(null);
  const [added, setAdded] = useState(false);

  const sectionRef = useRef(null);
  const railRef = useRef(null);
  const previousSelectedRef = useRef(null);
  const directionRef = useRef(0);
  const focusTimerRef = useRef(null);
  const addedTimerRef = useRef(null);
  const { addToCart } = useCart();

  const activeGroup =
    groups.find((group) => group.slug === activeSlug) || groups[0] || null;
  const products = activeGroup?.products ?? [];
  const selectedIndex = products.findIndex((item) => item._id === selectedId);
  const selectedProduct =
    selectedIndex >= 0 ? products[selectedIndex] : null;
  const sizes = selectedProduct ? availableSizes(selectedProduct) : [];
  const colourVariants = selectedProduct
    ? products.filter((item) => baseName(item) === baseName(selectedProduct))
    : [];

  useEffect(() => {
    return () => {
      window.clearTimeout(focusTimerRef.current);
      window.clearTimeout(addedTimerRef.current);
    };
  }, []);

  // Animate the garments into the rack whenever the shopper changes category.
  useLayoutEffect(() => {
    let cancelled = false;

    const run = async () => {
      const gsap = await loadGsap();
      if (cancelled || !railRef.current) return;

      const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      if (reduceMotion) return;

      const items = railRef.current.querySelectorAll('[data-rack-item]');
      if (items.length === 0) return;

      gsap.fromTo(
        items,
        {
          opacity: 0,
          y: 28,
          rotateZ: (index) => (index % 2 === 0 ? -2.5 : 2.5),
        },
        {
          opacity: 1,
          y: 0,
          rotateZ: 0,
          duration: 0.55,
          ease: 'power2.out',
          stagger: 0.05,
          clearProps: 'transform,opacity',
        },
      );
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [activeSlug]);

  // Animate the selected garment forward out of the rack, then slide between
  // garments when the shopper uses previous / next.
  useLayoutEffect(() => {
    if (!selectedProduct) {
      previousSelectedRef.current = null;
      return;
    }

    const wasFirstSelection = previousSelectedRef.current === null;
    previousSelectedRef.current = selectedProduct._id;
    let cancelled = false;

    const run = async () => {
      const gsap = await loadGsap();
      if (cancelled) return;

      const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      if (reduceMotion) return;

      const root = sectionRef.current;
      const target = root?.querySelector('[data-selected-garment]');
      const details = root?.querySelector('[data-garment-details]');
      if (!target) return;

      if (wasFirstSelection) {
        const source = root.querySelector(
          `[data-rack-item="${selectedProduct._id}"]`,
        );
        const sourceRect = source?.getBoundingClientRect();
        const sourceInView =
          sourceRect &&
          sourceRect.right > 0 &&
          sourceRect.left < window.innerWidth;
        const initialTargetRect = target.getBoundingClientRect();
        const targetOffScreen =
          initialTargetRect.top > window.innerHeight - 160 ||
          initialTargetRect.bottom < 80;

        if (
          source &&
          sourceInView &&
          !targetOffScreen &&
          window.innerWidth >= 768
        ) {
          const targetRect = initialTargetRect;
          const scale = Math.min(
            sourceRect.width / Math.max(targetRect.width, 1),
            1,
          );
          const x =
            sourceRect.left +
            sourceRect.width / 2 -
            (targetRect.left + targetRect.width / 2);
          const y =
            sourceRect.top +
            sourceRect.height / 2 -
            (targetRect.top + targetRect.height / 2);

          gsap.fromTo(
            target,
            {
              x,
              y,
              scale,
              opacity: 0.3,
              transformOrigin: 'center center',
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          );
        } else {
          gsap.fromTo(
            target,
            { opacity: 0, y: 22 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            },
          );
        }

        if (details) {
          gsap.fromTo(
            details,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              delay: 0.2,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            },
          );
        }
      } else {
        const direction = directionRef.current || 0;
        gsap.fromTo(
          target,
          { opacity: 0, x: direction * 48 },
          {
            opacity: 1,
            x: 0,
            duration: 0.45,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
        );
        if (details) {
          gsap.fromTo(
            details,
            { opacity: 0, x: direction * 28 },
            {
              opacity: 1,
              x: 0,
              duration: 0.45,
              delay: 0.04,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            },
          );
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [selectedProduct]);

  const focusDetailTitle = () => {
    window.clearTimeout(focusTimerRef.current);

    focusTimerRef.current = window.setTimeout(() => {
      const detail = sectionRef.current?.querySelector('[data-rack-detail]');
      const bounds = detail?.getBoundingClientRect();

      // If the product details are off screen (short laptop or phone), bring
      // them into view once the rack has settled into its compact state.
      if (bounds && (bounds.top > window.innerHeight - 260 || bounds.top < 90)) {
        const reduceMotion = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        const headerHeight =
          document.querySelector('header')?.getBoundingClientRect().height ??
          80;
        window.scrollTo({
          top: bounds.top + window.scrollY - headerHeight - 12,
          behavior: reduceMotion ? 'auto' : 'smooth',
        });
      }

      sectionRef.current
        ?.querySelector('[data-rack-detail-title]')
        ?.focus({ preventScroll: true });
    }, 540);
  };

  const selectProduct = (productId) => {
    const product = products.find((item) => item._id === productId);
    if (!product) return;
    directionRef.current = 0;
    setSelectedId(productId);
    setSelectedSize(defaultSize(product));
    setView('front');
    setAdded(false);
    focusDetailTitle();
  };

  const changeTab = (slug) => {
    if (slug === activeSlug) return;
    directionRef.current = 0;
    setActiveSlug(slug);
    setSelectedId(null);
    setView('front');
    setAdded(false);
  };

  const move = (direction) => {
    if (!selectedProduct || products.length < 2) return;
    const nextIndex =
      (selectedIndex + direction + products.length) % products.length;
    const nextProduct = products[nextIndex];
    directionRef.current = direction;
    setSelectedId(nextProduct._id);
    setSelectedSize(defaultSize(nextProduct));
    setView('front');
    setAdded(false);
  };

  const returnToRack = () => {
    const lastId = selectedId;
    setSelectedId(null);
    setView('front');
    setAdded(false);
    directionRef.current = 0;
    window.clearTimeout(focusTimerRef.current);
    focusTimerRef.current = window.setTimeout(() => {
      if (!lastId) return;
      sectionRef.current
        ?.querySelector(`[data-rack-item="${lastId}"]`)
        ?.focus({ preventScroll: true });
    }, 80);
  };

  const selectVariant = (variantId) => {
    const variant = products.find((item) => item._id === variantId);
    if (!variant || variant._id === selectedId) return;
    const variantSizes = availableSizes(variant);
    directionRef.current = 0;
    setSelectedId(variantId);
    setSelectedSize(
      selectedSize &&
        variantSizes.some((size) => String(size) === String(selectedSize))
        ? selectedSize
        : defaultSize(variant),
    );
    setView('front');
    setAdded(false);
  };

  const handleAddToCart = () => {
    if (!selectedProduct || selectedProduct.inventory <= 0) return;
    const attributes = {};
    if (selectedSize) attributes.size = selectedSize;
    if (selectedProduct.attributes?.color) {
      attributes.color = selectedProduct.attributes.color;
    }
    addToCart(selectedProduct, 1, attributes);
    setAdded(true);
    window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setAdded(false), 2200);
  };

  useEffect(() => {
    if (!selectedProduct) return;

    const onKeyDown = (event) => {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (event.key === 'Escape') {
        event.preventDefault();
        returnToRack();
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        move(-1);
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        move(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#f5ede3] text-gray-900"
    >
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-16 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-600">
          <Link href="/" className="hover:text-emerald-800">
            Home
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span className="text-gray-800">Clothing Rack</span>
        </nav>

        <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-emerald-800">
              Interactive clothing rack
            </p>
            <h1 className="mt-3 text-4xl font-black leading-[1.02] tracking-tight md:text-6xl">
              The Clothing Rack
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-gray-700 md:text-base">
              Shift through the rail, then lift a piece forward. See the fabric
              up close, turn it around, pick a size and add it to your cart
              without leaving the rack.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/category/fashion"
              className="inline-flex items-center rounded-full border border-black/20 bg-white/60 px-5 py-2.5 text-sm font-semibold text-gray-900 transition-colors hover:border-emerald-800 hover:text-emerald-900"
            >
              Shop all fashion
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div
          className="mt-8 flex gap-1 overflow-x-auto border-b border-black/10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Clothing racks"
          onKeyDown={(event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
              return;
            }
            event.preventDefault();
            const current = groups.findIndex(
              (group) => group.slug === activeSlug,
            );
            const step = event.key === 'ArrowRight' ? 1 : -1;
            const next =
              (current + step + groups.length) % groups.length;
            changeTab(groups[next].slug);
            window.setTimeout(() => {
              document
                .getElementById(`rack-tab-${groups[next].slug}`)
                ?.focus();
            }, 0);
          }}
        >
          {groups.map((group) => {
            const active = group.slug === activeSlug;
            return (
              <button
                key={group.slug}
                type="button"
                role="tab"
                id={`rack-tab-${group.slug}`}
                aria-selected={active}
                aria-controls="rack-panel"
                onClick={() => changeTab(group.slug)}
                className={`relative shrink-0 px-4 py-3 text-sm font-semibold transition-colors ${
                  active
                    ? 'text-emerald-900'
                    : 'text-gray-600 hover:text-emerald-900'
                }`}
              >
                {group.label}
                <span className="ml-1.5 text-[11px] font-medium text-gray-600">
                  {group.products.length}
                </span>
                <span
                  className={`absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-emerald-800 transition-opacity ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        <p className="sr-only" role="status">
          {selectedProduct
            ? `${selectedProduct.name} selected. ${selectedIndex + 1} of ${products.length} on the ${activeGroup?.label} rack.`
            : ''}
        </p>

        <div
          id="rack-panel"
          role="tabpanel"
          aria-labelledby={`rack-tab-${activeGroup?.slug || ''}`}
          className={`mt-8 overflow-hidden transition-[opacity,transform] duration-500 ${
            selectedProduct
              ? 'max-h-[150px] scale-[0.985] opacity-60 md:max-h-[220px] lg:max-h-[240px]'
              : 'max-h-[1400px] opacity-100'
          }`}
        >
          <div ref={railRef}>
            <RackRail
              group={activeGroup}
              selectedId={selectedId}
              onSelect={selectProduct}
              dimmed={Boolean(selectedProduct)}
              paused={Boolean(selectedProduct)}
            />
          </div>
        </div>

        {selectedProduct ? (
          <div
            data-rack-detail
            className="relative z-20 -mt-4 grid gap-6 md:-mt-36 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:gap-8 lg:-mt-48 lg:gap-14"
          >
            <SelectedGarment
              key={selectedProduct._id}
              product={selectedProduct}
              view={view}
              onViewChange={setView}
            />

            <div
              data-garment-details
              className="rounded-sm border border-black/10 bg-white/45 p-5 md:p-7"
            >
              <RackNavigation
                index={selectedIndex}
                count={products.length}
                onPrev={() => move(-1)}
                onNext={() => move(1)}
                onBack={returnToRack}
              />
              <div className="mt-5">
                <GarmentDetails
                  product={selectedProduct}
                  group={activeGroup}
                  sizes={sizes}
                  selectedSize={selectedSize}
                  onSelectSize={setSelectedSize}
                  colourVariants={colourVariants}
                  onSelectVariant={selectVariant}
                  onAddToCart={handleAddToCart}
                  added={added}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-5 text-sm text-gray-700">
            <p className="inline-flex items-center gap-2">
              <Sparkles
                className="h-4 w-4 text-emerald-800"
                aria-hidden="true"
              />
              Choose any piece to lift it off the rail and see it up close.
            </p>
            <p className="text-gray-600">
              {activeGroup?.products.length || 0} pieces on this rack
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

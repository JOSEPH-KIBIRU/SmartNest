'use client';

import { useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import Hanger from './Hanger';
import GarmentViewToggle from './GarmentViewToggle';

export default function SelectedGarment({ product, view, onViewChange }) {
  const flipRef = useRef(null);
  const hasBackImage = (product.images?.length ?? 0) > 1;
  const frontImage = product.images?.[0] || '/placeholder.svg';
  const backImage = hasBackImage ? product.images[1] : frontImage;

  useLayoutEffect(() => {
    let cancelled = false;
    let tween;

    const run = async () => {
      const module = await import('gsap');
      const gsap = module.default ?? module.gsap;
      if (cancelled || !flipRef.current) return;

      const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;

      if (reduceMotion) {
        gsap.set(flipRef.current, { rotateY: view === 'back' ? 180 : 0 });
        return;
      }

      tween = gsap.to(flipRef.current, {
        rotateY: view === 'back' ? 180 : 0,
        duration: 0.75,
        ease: 'power3.inOut',
        overwrite: true,
      });
    };

    run();

    return () => {
      cancelled = true;
      tween?.kill();
    };
  }, [view]);

  return (
    <div className="mx-auto w-full max-w-[420px] lg:max-w-[540px]">
      <div className="relative">
        <div
          className="pointer-events-none absolute inset-x-6 top-[7px] z-0 h-[7px] rounded-full bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700 shadow-[0_3px_10px_rgba(0,0,0,0.2)]"
          aria-hidden="true"
        />
        <div className="relative z-10 flex justify-center">
          <Hanger className="h-12 w-20" />
        </div>

        <div
          data-selected-garment
          className="relative -mt-8 aspect-[4/5] w-full [perspective:1400px]"
        >
          <div
            ref={flipRef}
            className="absolute inset-0 [transform-style:preserve-3d]"
          >
            <div
              className="absolute inset-0 [backface-visibility:hidden]"
              aria-hidden={view === 'back'}
            >
              <Image
                src={frontImage}
                alt={view === 'back' ? '' : product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 540px"
                className="object-contain p-2 drop-shadow-[0_18px_30px_rgba(0,0,0,0.16)]"
              />
            </div>
            <div
              className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]"
              aria-hidden={view === 'front'}
            >
              <Image
                src={backImage}
                alt={view === 'back' ? `${product.name} back view` : ''}
                fill
                sizes="(max-width: 1024px) 100vw, 540px"
                className={`object-contain p-2 drop-shadow-[0_18px_30px_rgba(0,0,0,0.16)] ${
                  hasBackImage ? '' : '[transform:scaleX(-1)]'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      <GarmentViewToggle
        view={view}
        onChange={onViewChange}
        hasBackImage={hasBackImage}
      />
    </div>
  );
}

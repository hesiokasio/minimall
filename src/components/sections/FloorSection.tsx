'use client';

import React from 'react';
import { Floor } from '../../types';
import StoreRow from './StoreRow';

interface FloorSectionProps {
  floor: Floor;
}

export default function FloorSection({ floor }: FloorSectionProps) {
  const stores = Array.isArray(floor?.stores) ? floor.stores : [];

  return (
    <section className="relative w-full bg-[#f4f3f0] pt-3 pb-12 sm:pt-5 sm:pb-16 md:pb-20 overflow-hidden">
      {stores.length === 0 ? (
        <div className="pl-4 sm:pl-6 md:pl-12 lg:pl-20 pr-4 sm:pr-6 md:pr-20 py-8 text-xs font-mono uppercase tracking-[0.2em] text-black/35">
          No stores on this floor yet.
        </div>
      ) : (
        <div className="relative z-10 flex flex-col gap-2 sm:gap-4 md:gap-8">
          {stores.map((store) => (
            <div
              key={store.id}
              id={`store-${store.id}`}
              className="scroll-mt-20 sm:scroll-mt-24"
            >
              <StoreRow store={store} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
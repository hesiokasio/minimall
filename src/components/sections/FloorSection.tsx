'use client';

import React from 'react';
import { Floor } from '../../types';
import StoreRow from './StoreRow';

interface FloorSectionProps {
  floor: Floor;
}

export default function FloorSection({ floor }: FloorSectionProps) {
  return (
    <section className="relative w-full bg-[#f4f3f0] pt-6 pb-20 overflow-hidden">
      <div className="relative z-10 flex flex-col gap-6 md:gap-10">
        {floor.stores.map((store) => (
          <div key={store.id} id={`store-${store.id}`}>
            <StoreRow store={store} />
          </div>
        ))}
      </div>
    </section>
  );
}
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Floor } from '../../types';

interface DynamicFloor extends Floor {
  code?: string;
  type?: 'retail' | 'food_court';
}

interface FloorPortalProps {
  floor: DynamicFloor;
  levelNumber: number;
}

export default function FloorPortal({ floor, levelNumber }: FloorPortalProps) {
  const brandNames = floor.stores ? floor.stores.map((s) => s.name) : [];
  const rawCode = floor.code ? String(floor.code).trim() : String(levelNumber);
  const upperCode = rawCode.toUpperCase();
  const storeCount = brandNames.length < 10 ? `0${brandNames.length}` : `${brandNames.length}`;
  const isFoodCourt = floor.type === 'food_court' || upperCode.startsWith('FC');

  const getFloorLabel = () => {
    if (isFoodCourt) return 'Food Court';
    if (upperCode === 'GF' || rawCode === '0') return 'Ground Floor';
    if (rawCode.startsWith('-')) return 'Basement';
    return 'Floor';
  };

  const floorLabel = getFloorLabel();

  return (
    <div
      className={`relative w-full pl-4 md:pl-12 lg:pl-20 pr-4 md:pr-28 pb-6 md:pb-8 select-none ${
        levelNumber > 1 ? 'pt-16 md:pt-28' : 'pt-6 md:pt-10'
      }`}
    >
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'left' }}
        className="w-full h-[1px] bg-black/80"
      />

      <div className="flex items-center justify-between pt-3 pb-6 md:pb-8 text-[9px] md:text-[10px] font-mono uppercase tracking-[0.25em] text-black/45">
        <span>{isFoodCourt ? `Zone ${rawCode}` : `Level ${rawCode}`}</span>
        <span>{storeCount} {brandNames.length === 1 ? 'Store' : 'Stores'}</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-end gap-3.5 md:gap-5"
        >
          <span className="text-6xl sm:text-7xl md:text-[5.5rem] font-extralight tracking-tighter text-black leading-[0.82] tabular-nums uppercase">
            {rawCode}
          </span>

          <div className="pb-1">
            <h2 className="text-sm md:text-base font-bold uppercase tracking-[0.22em] text-black leading-none">
              {floorLabel}
            </h2>
            <p className="text-[9px] md:text-[10px] font-mono uppercase tracking-[0.2em] text-black/45 mt-2">
              {isFoodCourt ? 'Dining & Cafes' : 'Curated Department'}
            </p>
          </div>
        </motion.div>

        {brandNames.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pb-1 md:max-w-md md:justify-end">
            {brandNames.map((brand, i) => (
              <React.Fragment key={i}>
                <span className="text-[10px] md:text-xs font-medium tracking-wide uppercase text-black/70">
                  {brand}
                </span>
                {i < brandNames.length - 1 && (
                  <span className="text-black/25 text-[10px]">/</span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
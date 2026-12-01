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
      className={`relative w-full pl-4 sm:pl-6 md:pl-12 lg:pl-20 pr-4 sm:pr-6 md:pr-28 pb-4 sm:pb-6 md:pb-8 select-none ${
        levelNumber > 1 ? 'pt-10 sm:pt-14 md:pt-24' : 'pt-5 sm:pt-8 md:pt-10'
      }`}
    >
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'left' }}
        className="w-full h-[1px] bg-black/80"
      />

      <div className="flex items-center justify-between pt-2.5 sm:pt-3 pb-4 sm:pb-6 md:pb-8 text-[9px] md:text-[10px] font-mono uppercase tracking-[0.22em] md:tracking-[0.25em] text-black/45 tabular-nums">
        <span>{isFoodCourt ? `Zone ${rawCode}` : `Level ${rawCode}`}</span>
        <span>
          {storeCount} {brandNames.length === 1 ? 'Store' : 'Stores'}
        </span>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5 md:gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-end gap-3 sm:gap-4 md:gap-5 min-w-0"
        >
          <span className="text-5xl sm:text-7xl md:text-[5.5rem] font-extralight tracking-tighter text-black leading-[0.82] tabular-nums uppercase shrink-0">
            {rawCode}
          </span>

          <div className="pb-0.5 sm:pb-1 min-w-0">
            <h2 className="text-xs sm:text-sm md:text-base font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-black leading-none truncate">
              {floorLabel}
            </h2>
            <p className="text-[9px] md:text-[10px] font-mono uppercase tracking-[0.16em] sm:tracking-[0.2em] text-black/45 mt-1.5 sm:mt-2 truncate">
              {isFoodCourt ? 'Dining & Cafes' : 'Curated Department'}
            </p>
          </div>
        </motion.div>

        {brandNames.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2 sm:gap-x-2.5 gap-y-1 pb-0.5 sm:pb-1 md:max-w-md md:justify-end">
            {brandNames.map((brand, i) => (
              <React.Fragment key={`${brand}-${i}`}>
                <span className="text-[10px] sm:text-[11px] md:text-xs font-medium tracking-wide uppercase text-black/70">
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
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils } from 'lucide-react';

export interface ElevatorFloorItem {
  id: string;
  code: string;
  title: string;
  type?: 'retail' | 'food_court';
  storeCount?: number;
}

interface ElevatorPanelProps {
  floors: ElevatorFloorItem[];
  activeFloor: string;
  onFloorClick: (floorCode: string) => void;
}

export default function ElevatorPanel({
  floors = [],
  activeFloor,
  onFloorClick,
}: ElevatorPanelProps) {
  const [hoveredFloor, setHoveredFloor] = useState<string | null>(null);
  const mobileBtnRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  useEffect(() => {
    const activeBtn = mobileBtnRefs.current[activeFloor];
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeFloor]);

  if (!floors.length) return null;

  return (
    <>
      {/* نسخه دسکتاپ و تبلت: پنل عمودی سمت راست */}
      <nav
        aria-label="Floor selector"
        className="hidden md:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 items-center select-none font-sans pointer-events-auto"
      >
        <div className="flex flex-col items-center bg-white/55 backdrop-blur-2xl border border-white/70 py-4 px-2 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
          <div className="flex flex-col gap-1.5 relative">
            {floors.map((floor) => {
              const isActive = activeFloor === floor.code;
              const isHovered = hoveredFloor === floor.code;
              const isFoodCourt =
                floor.type === 'food_court' || floor.code.toUpperCase().startsWith('FC');

              return (
                <div key={floor.id} className="relative flex items-center justify-center">
                  <button
                    type="button"
                    aria-label={floor.title || `Floor ${floor.code}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => onFloorClick(floor.code)}
                    onMouseEnter={() => setHoveredFloor(floor.code)}
                    onMouseLeave={() => setHoveredFloor(null)}
                    className="cursor-pointer relative w-8 h-10 rounded-full flex flex-col items-center justify-center focus:outline-none transition-transform active:scale-90"
                  >
                    {isActive && (
                      <motion.div
                        layoutId="active-floor-indicator-desktop"
                        className="absolute w-8 h-8 bg-[#0a0a0a] rounded-full shadow-md"
                        transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                      />
                    )}

                    <div className="relative z-10 flex flex-col items-center justify-center leading-none mt-0.5">
                      {isFoodCourt ? (
                        <div className="flex flex-col items-center gap-[3px]">
                          <Utensils
                            size={10}
                            strokeWidth={isActive ? 2.5 : 1.75}
                            className={isActive ? 'text-white' : 'text-black/55'}
                          />
                          <span
                            className={`text-[6.5px] font-bold tracking-tighter font-mono uppercase ${
                              isActive ? 'text-white' : 'text-black/45'
                            }`}
                          >
                            {floor.code}
                          </span>
                        </div>
                      ) : (
                        <>
                          <span
                            className={`text-[11px] font-mono font-bold transition-colors tabular-nums uppercase ${
                              isActive ? 'text-white' : 'text-black/60 hover:text-black'
                            }`}
                          >
                            {floor.code}
                          </span>
                          <span
                            className={`w-[2px] h-[2px] rounded-full mt-1 transition-colors ${
                              isActive ? 'bg-white' : 'bg-black/15'
                            }`}
                          />
                        </>
                      )}
                    </div>
                  </button>

                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, x: 10, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-full mr-3 pointer-events-none flex items-center gap-3 bg-black/90 backdrop-blur-md text-white px-3.5 py-2 rounded-xl shadow-xl whitespace-nowrap border border-white/10"
                      >
                        <div className="flex flex-col text-left">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/15 text-white font-bold tracking-widest uppercase">
                              {floor.code}
                            </span>
                            <span className="text-xs font-bold tracking-tight">{floor.title}</span>
                          </div>
                          <span className="text-[9px] text-white/50 tracking-wider font-light mt-0.5 tabular-nums">
                            {isFoodCourt
                              ? 'Food Court & Dining'
                              : `${floor.storeCount ?? 0} ${
                                  floor.storeCount === 1 ? 'Store' : 'Stores'
                                }`}
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* نسخه موبایل: داک افقی شناور در پایین صفحه */}
      <nav
        aria-label="Floor selector"
        className="md:hidden fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-1.5rem)] select-none font-sans pointer-events-auto"
      >
        <div
          dir="ltr"
          className="flex items-center gap-1 bg-white/80 backdrop-blur-2xl border border-black/[0.08] p-1.5 rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.12)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {floors.map((floor) => {
            const isActive = activeFloor === floor.code;
            const isFoodCourt =
              floor.type === 'food_court' || floor.code.toUpperCase().startsWith('FC');

            return (
              <button
                key={floor.id}
                ref={(el) => {
                  mobileBtnRefs.current[floor.code] = el;
                }}
                type="button"
                aria-label={floor.title || `Floor ${floor.code}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => onFloorClick(floor.code)}
                className="cursor-pointer relative shrink-0 min-w-[36px] h-9 px-2.5 rounded-full flex items-center justify-center gap-1 focus:outline-none transition-transform active:scale-90"
              >
                {isActive && (
                  <motion.div
                    layoutId="active-floor-indicator-mobile"
                    className="absolute inset-0 bg-[#0a0a0a] rounded-full shadow-sm"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}

                <span
                  className={`relative z-10 flex items-center gap-1 text-[11px] font-mono font-bold uppercase tabular-nums leading-none transition-colors ${
                    isActive ? 'text-white' : 'text-black/65'
                  }`}
                >
                  {isFoodCourt && (
                    <Utensils size={11} strokeWidth={isActive ? 2.4 : 1.8} />
                  )}
                  <span>{floor.code}</span>
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
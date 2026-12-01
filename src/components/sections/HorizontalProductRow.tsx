'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, Variants } from 'framer-motion';
import { Plus, Package } from 'lucide-react';
import { Product } from '../../types';
import Container from '../layout/Container';

interface HorizontalRowProps {
  category: string;
  title: string;
  products: Product[];
}

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 80, damping: 20, duration: 0.8 },
  },
};

const HorizontalProductRow = ({ category, title, products }: HorizontalRowProps) => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragConstraints, setDragConstraints] = useState(0);

  useEffect(() => {
    const updateConstraints = () => {
      if (carouselRef.current && trackRef.current) {
        const maxDrag = trackRef.current.scrollWidth - carouselRef.current.offsetWidth;
        setDragConstraints(Math.max(0, maxDrag));
      }
    };

    updateConstraints();

    const observer = new ResizeObserver(updateConstraints);
    if (carouselRef.current) observer.observe(carouselRef.current);
    if (trackRef.current) observer.observe(trackRef.current);

    window.addEventListener('resize', updateConstraints);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateConstraints);
    };
  }, [products]);

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-50px' }}
      variants={sectionVariants}
      className="w-full py-10 sm:py-16 md:py-24 relative z-20 overflow-hidden"
    >
      <Container>
        {/* ۱. هدرِ ردیف */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 md:mb-12 gap-3 md:gap-4">
          <div className="min-w-0">
            <span className="text-[9px] md:text-[10px] uppercase tracking-[0.3em] text-black/40 font-bold mb-2 sm:mb-3 block">
              {category}
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight text-black">
              {title}
            </h2>
          </div>
          <div className="text-[9px] uppercase tracking-[0.2em] text-black/40 hidden md:flex items-center gap-2 font-mono shrink-0">
            Drag to explore <span className="text-lg leading-none">&rarr;</span>
          </div>
        </div>

        {/* ۲. کانتینر درگ */}
        <div ref={carouselRef} className="w-full overflow-hidden touch-pan-y" dir="ltr">
          <motion.div
            ref={trackRef}
            drag={dragConstraints > 0 ? 'x' : false}
            dragConstraints={{ right: 0, left: -dragConstraints }}
            dragElastic={0.15}
            className="flex gap-3.5 sm:gap-4 md:gap-6 pb-6 md:pb-12 cursor-grab active:cursor-grabbing w-fit pr-4 md:pr-[10vw]"
          >
            {products.map((product: any, index) => {
              const imgSrc = product.image || product.image_url || product.images?.[0];

              return (
                <motion.div
                  key={product.id}
                  className="shrink-0 w-[220px] sm:w-[250px] md:w-[280px] lg:w-[320px] aspect-[4/5] relative rounded-[1.25rem] sm:rounded-[1.5rem] md:rounded-[2rem] overflow-hidden group bg-white border border-black/[0.04] shadow-sm hover:shadow-[0_12px_30px_rgb(0,0,0,0.06)] transition-shadow duration-300 select-none"
                  whileHover={{ y: -8 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                >
                  {/* شماره‌گذاری مینیمال */}
                  <div className="absolute top-4 left-4 sm:top-5 sm:left-5 z-10 text-[9px] md:text-[10px] font-mono font-bold text-black/30 pointer-events-none tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </div>

                  {/* عکس محصول */}
                  <div className="absolute inset-0 bg-[#f8f8f8] flex items-center justify-center p-5 sm:p-6">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={product.name}
                        className="w-full h-full object-cover mix-blend-multiply opacity-90 transition-transform duration-700 group-hover:scale-110 pointer-events-none"
                        draggable={false}
                      />
                    ) : (
                      <Package className="w-10 h-10 text-black/15" />
                    )}
                  </div>

                  {/* فوترِ کارت (در موبایل و تبلت همیشه قابل مشاهده، در دسکتاپ با هاور) */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 md:p-5 opacity-100 translate-y-0 lg:opacity-0 lg:translate-y-4 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-all duration-300 pointer-events-none">
                    <div className="bg-white/95 backdrop-blur-md rounded-2xl md:rounded-[1.25rem] p-3 sm:p-4 flex items-center justify-between gap-2 shadow-lg pointer-events-auto border border-black/5">
                      <div className="flex-1 min-w-0 pr-1">
                        <h3 className="font-bold text-xs md:text-sm text-black truncate">
                          {product.name}
                        </h3>
                        <p className="text-black/50 font-mono text-[10px] md:text-xs mt-0.5 tabular-nums truncate">
                          {product.price}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Add ${product.name}`}
                        className="shrink-0 w-8 h-8 md:w-10 md:h-10 bg-black text-white rounded-full flex items-center justify-center hover:bg-gray-800 active:scale-95 hover:scale-105 transition-all shadow-md cursor-pointer"
                      >
                        <Plus size={16} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </Container>
    </motion.section>
  );
};

export default HorizontalProductRow;
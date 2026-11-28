'use client';
export const dynamic = 'force-dynamic';
import React, { use, useEffect, useState, useRef } from 'react';
import { motion, animate } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';

import FloorSection from '../../../../components/sections/FloorSection';
import FloorPortal from '../../../../components/sections/FloorPortal';
import ElevatorPanel from '../../../../components/layout/ElevatorPanel';

export default function MallInterior({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [mallInfo, setMallInfo] = useState<any>(null);
  const [interiorData, setInteriorData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [activeFloor, setActiveFloor] = useState<string>('');
  const floorRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const isManualScrolling = useRef(false);
  const scrollAnimationRef = useRef<any>(null);
  const FloorPortalComponent = FloorPortal as React.ComponentType<any>;

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const supabase = createClient();

      try {
        const { data: mall, error: mallError } = await supabase
          .from('malls')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (mallError) {
          console.error('Error fetching mall:', mallError);
          setIsLoading(false);
          return;
        }

        if (!mall) {
          console.error('Mall not found for id:', id);
          setIsLoading(false);
          return;
        }

        const { data: stores, error: storesError } = await supabase
          .from('stores')
          .select('*, products(*)')
          .eq('mall_id', mall.id);

        if (storesError) throw storesError;

        setMallInfo({
          id: mall.id,
          title: mall.name,
          image:
            mall.image_url ||
            mall.cover_image ||
            'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?q=80&w=2000&auto=format&fit=crop',
        });

        const rawLayout =
          Array.isArray(mall.floors_layout) && mall.floors_layout.length > 0
            ? mall.floors_layout
            : Array.from(
                { length: Number(mall.floors || mall.total_floors || 1) },
                (_, idx) => ({
                  code: String(idx + 1),
                  title: `طبقه ${idx + 1}`,
                  type: 'retail' as const,
                })
              ).reverse();

        const floorsArray = rawLayout.map((item: any, idx: number) => {
          const codeStr = String(item.code ?? idx + 1);
          const floorStores = (stores || [])
            .filter((store) => {
              const storeFloor = String(store.floor_code ?? store.floor ?? store.floor_level ?? '1');
              if (codeStr === 'GF' && storeFloor === '0') return true;
              return storeFloor === codeStr;
            })
            .map((store) => ({
              id: store.id,
              name: store.name || store.brand_name || 'بدون نام',
              tagline: store.category || store.tagline || '',
              logo: store.logo_url || store.cover_image_url || null,
              products: (store.products || [])
                .filter((p: any) => p.is_published !== false && p.status !== 'inactive')
                .map((p: any) => ({
                  id: p.id,
                  name: p.name,
                  price: p.price,
                  discount_percent: p.discount_percent || 0,
                  discount_price: p.discount_price || null,
                  image: p.images && p.images.length > 0 ? p.images[0] : p.image_url || p.image,
                })),
            }));

          return {
            id: `floor-${codeStr}-${idx}`,
            code: codeStr,
            title: item.title || `طبقه ${codeStr}`,
            type: item.type || 'retail',
            storeCount: floorStores.length,
            stores: floorStores,
          };
        });

        setInteriorData({ floors: floorsArray });

        if (floorsArray.length > 0) {
          setActiveFloor(floorsArray[0].code);
        }
      } catch (error) {
        console.error('Error fetching live mall data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      loadData();
    }
  }, [id]);

  useEffect(() => {
    if (!interiorData?.floors?.length) return;

    const handleScroll = () => {
      if (isManualScrolling.current) return;
      const triggerPoint = window.innerHeight * 0.3;
      let detectedFloor = interiorData.floors[0].code;

      interiorData.floors.forEach((floor: any) => {
        const element = floorRefs.current[floor.code];
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= triggerPoint && rect.bottom >= triggerPoint) {
            detectedFloor = floor.code;
          }
        }
      });

      setActiveFloor((prev) => (prev !== detectedFloor ? detectedFloor : prev));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [interiorData]);

  const handleFloorClick = (floorCode: string) => {
    const targetElement = floorRefs.current[floorCode];
    if (!targetElement) return;

    if (scrollAnimationRef.current) {
      scrollAnimationRef.current.stop();
    }

    const startY = window.scrollY;
    const targetY = targetElement.getBoundingClientRect().top + window.scrollY - 40;
    const distance = Math.abs(targetY - startY);
    const duration = Math.min(Math.max(distance / 2200, 0.65), 1.6);

    const stopOnUserInput = () => {
      if (scrollAnimationRef.current) {
        scrollAnimationRef.current.stop();
      }
      window.removeEventListener('wheel', stopOnUserInput);
      window.removeEventListener('touchstart', stopOnUserInput);
    };

    window.addEventListener('wheel', stopOnUserInput, { passive: true });
    window.addEventListener('touchstart', stopOnUserInput, { passive: true });

    scrollAnimationRef.current = animate(startY, targetY, {
      duration,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (latest) => {
        window.scrollTo(0, latest);
      },
      onComplete: () => {
        setActiveFloor(floorCode);
        window.removeEventListener('wheel', stopOnUserInput);
        window.removeEventListener('touchstart', stopOnUserInput);
      },
    });
  };

  if (isLoading || !mallInfo || !interiorData) {
    return (
      <div className="w-full h-screen bg-[#0a0a0a] flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="text-white tracking-[0.3em] text-xs uppercase font-mono"
        >
          Connecting to Database...
        </motion.div>
      </div>
    );
  }

  return (
    <main className="relative w-full bg-[#f4f3f0] text-[#1a1a1a] selection:bg-black selection:text-white">
      <ElevatorPanel
        floors={interiorData.floors}
        activeFloor={activeFloor}
        onFloorClick={handleFloorClick}
      />

      <section className="relative w-full h-[70vh] overflow-hidden flex flex-col justify-center items-center bg-black">
        <div className="absolute top-8 left-6 md:left-12 z-50">
          <Link href="/" className="flex items-center gap-2 text-white/70 hover:text-white transition-colors group">
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-mono tracking-widest uppercase mt-0.5">Directory</span>
          </Link>
        </div>

        <motion.div
          className="absolute inset-0 z-0"
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.7 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        >
          <Image
            src={mallInfo.image}
            alt={mallInfo.title}
            fill
            priority
            sizes="100vw"
            className="object-cover grayscale opacity-80 will-change-transform transform-gpu"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/40 to-[#f4f3f0]" />
        </motion.div>

        <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 text-white">
          <motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-5xl md:text-8xl font-bold tracking-tighter uppercase leading-none"
          >
            {mallInfo.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="mt-4 text-white/70 font-light tracking-widest uppercase text-xs"
          >
            Scroll to explore {interiorData.floors.length} floors
          </motion.p>
        </div>
      </section>

      <div className="relative z-20 pb-32">
        {interiorData.floors.map((floor: any, index: number) => (
          <div
            key={floor.id}
            id={`floor-${floor.code}`}
            ref={(el) => {
              floorRefs.current[floor.code] = el;
            }}
            className="scroll-mt-6"
          >
            <FloorPortalComponent floor={floor} levelNumber={index + 1} />
            <FloorSection floor={floor} />
          </div>
        ))}
      </div>
    </main>
  );
}
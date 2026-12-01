import React from 'react';
import Link from 'next/link';
import { createClient } from '../../utils/supabase/client';
import Container from '../layout/Container';

type FullBannerProps = {
  sectionId?: string;
};

export default async function FullBanner({ sectionId }: FullBannerProps) {
  if (!sectionId) return null;

  const supabase = createClient();

  const { data: banners } = await supabase
    .from('home_section_items')
    .select('image_url, target_link, title')
    .eq('section_id', sectionId)
    .limit(1);

  const banner = banners?.[0];
  if (!banner || !banner.image_url) return null;

  const targetLink = banner.target_link?.trim();
  const hasValidLink = Boolean(targetLink && targetLink !== '#');

  const bannerContent = (
    <>
      <img
        src={banner.image_url}
        alt={banner.title || 'Promotional Banner'}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-black/[0.04] group-hover:bg-transparent transition-colors duration-500" />
    </>
  );

  const wrapperClass =
    'block relative w-full aspect-[16/9] sm:aspect-[21/9] lg:aspect-auto lg:h-[440px] xl:h-[500px] rounded-[1.25rem] sm:rounded-[1.5rem] md:rounded-[2rem] overflow-hidden bg-[#f4f3f0] border border-black/[0.04] shadow-sm';

  return (
    <section className="w-full py-6 sm:py-10 md:py-16 relative z-20 overflow-hidden">
      <Container>
        {hasValidLink ? (
          <Link
            href={targetLink!}
            className={`${wrapperClass} group cursor-pointer active:scale-[0.99] transition-transform`}
          >
            {bannerContent}
          </Link>
        ) : (
          <div className={`${wrapperClass} group`}>{bannerContent}</div>
        )}
      </Container>
    </section>
  );
}
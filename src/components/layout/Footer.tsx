import React from 'react';
import Container from '../layout/Container';

const Footer = () => {
  return (
    <footer className="w-full bg-[#161616] text-white pt-14 pb-12 sm:pt-20 sm:pb-16 md:pt-24 md:pb-20 relative overflow-hidden">
      {/* واترمارک پس‌زمینه متناسب با عرض صفحه */}
      <div className="absolute -bottom-5 sm:-bottom-9 md:-bottom-12 left-1/2 -translate-x-1/2 text-[8.5rem] sm:text-[14rem] md:text-[22rem] font-bold text-white/[0.03] pointer-events-none select-none leading-none tracking-tighter z-0 whitespace-nowrap">
        2026
      </div>

      <Container>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start gap-10 sm:gap-12 md:gap-24">
          {/* ستون چپ: لوگو و توضیحات */}
          <div className="max-w-sm">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mb-3.5 sm:mb-5 flex flex-wrap items-center gap-x-2">
              <span>SPATIAL</span>
              <span className="font-light">COMMERCE</span>
            </h2>
            <p className="text-xs sm:text-[13px] text-white/50 leading-relaxed font-light">
              Defining the next era of digital commerce through spatial interfaces and curated
              editorial experiences.
            </p>
          </div>

          {/* ستون راست: لینک‌ها (در موبایل ۲ ستون تمام‌عرض، در دسکتاپ کنار هم) */}
          <div className="w-full sm:w-auto grid grid-cols-2 sm:flex gap-8 sm:gap-16 md:gap-28">
            {/* ستون شبکه‌های اجتماعی */}
            <div className="flex flex-col gap-3.5 sm:gap-4 md:gap-5">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-semibold mb-0.5 sm:mb-1 block">
                Connect
              </span>
              <a
                href="#"
                className="text-sm font-light text-white/70 hover:text-white transition-colors py-0.5 w-fit"
              >
                Instagram
              </a>
              <a
                href="#"
                className="text-sm font-light text-white/70 hover:text-white transition-colors py-0.5 w-fit"
              >
                Twitter
              </a>
              <a
                href="#"
                className="text-sm font-light text-white/70 hover:text-white transition-colors py-0.5 w-fit"
              >
                LinkedIn
              </a>
            </div>

            {/* ستون قوانین و مقررات */}
            <div className="flex flex-col gap-3.5 sm:gap-4 md:gap-5">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-semibold mb-0.5 sm:mb-1 block">
                Legal
              </span>
              <a
                href="#"
                className="text-sm font-light text-white/70 hover:text-white transition-colors py-0.5 w-fit"
              >
                Privacy Policy
              </a>
              <a
                href="#"
                className="text-sm font-light text-white/70 hover:text-white transition-colors py-0.5 w-fit"
              >
                Terms of Service
              </a>
              <a
                href="#"
                className="text-sm font-light text-white/70 hover:text-white transition-colors py-0.5 w-fit"
              >
                Returns
              </a>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
import React from 'react';
import { CompanyStat } from '@/types';

interface StatsSectionProps {
  stats?: CompanyStat[];
}

export const StatsSection: React.FC<StatsSectionProps> = ({ stats = [] }) => {
  // If stats is empty, fallback to default display
  const displayStats = stats.length > 0 ? stats : [
    { id: '1', value: '4+', label: 'Years of Experience', display_order: 1, is_active: true, created_at: '' },
    { id: '2', value: '850+', label: 'Happy Clients Served', display_order: 2, is_active: true, created_at: '' },
    { id: '3', value: '210+', label: 'Active Distributors', display_order: 3, is_active: true, created_at: '' },
    { id: '4', value: '10+', label: 'Premium Products', display_order: 4, is_active: true, created_at: '' },
    { id: '5', value: '6+', label: 'States Covered', display_order: 5, is_active: true, created_at: '' },
  ];

  return (
    <section className="bg-[#FAF7F2] py-12 sm:py-16 lg:py-20 border-b border-stone-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 lg:mb-14">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-wider sm:tracking-[0.22em] font-semibold text-[#267B43] block mb-2 sm:mb-3">
            GROWTH & REACH · SABARKANTHA, GUJARAT
          </span>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl md:text-4xl lg:text-[40px] text-[#1C2C40] leading-[1.18] tracking-[-0.025em]">
            Numbers that reflect our{' '}
            <span className="text-[#C9184A] font-semibold">dedication.</span>
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] md:text-base text-stone-600 leading-[1.68] max-w-2xl mx-auto">
            From carefully chosen raw papayas in Gujarat to hundreds of bakeries, confectioners, and sweet celebrations across India.
          </p>
        </div>

        {/* Responsive Stats Grid */}
        {/* Mobile: 1-col on tiny screens, 2-col on small screens, 3-col on tablets/iPad, 5-col on desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4 md:gap-5 lg:gap-6">
          {displayStats.map((stat, idx) => {
            const isLastOdd = displayStats.length % 2 !== 0 && idx === displayStats.length - 1;
            return (
              <div
                key={stat.id || idx}
                className={`group relative bg-white rounded-2xl p-6 sm:p-7 md:p-8 border border-stone-200/90 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center justify-center overflow-hidden ${
                  isLastOdd ? 'sm:col-span-2 md:col-span-1' : ''
                }`}
              >
                {/* Subtle Top Accent Ribbon on hover */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#C9184A] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Big Stat Value Number */}
                <div className="font-heading text-3xl sm:text-4xl md:text-4xl lg:text-[44px] font-extrabold text-[#C9184A] tracking-[-0.03em] leading-none group-hover:scale-105 transition-transform duration-300">
                  {stat.value}
                </div>

                {/* Stat Label */}
                <span className="mt-2.5 sm:mt-3 text-xs sm:text-[13px] font-semibold uppercase tracking-wider text-[#1C2C40] leading-snug">
                  {stat.label}
                </span>

                {/* Subtle Underline Indicator */}
                <span className="w-6 h-0.5 bg-stone-200 group-hover:bg-[#C9184A]/40 group-hover:w-10 rounded-full mt-3 transition-all duration-300" />
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

'use client'

import React from 'react'
import { ChevronLeft } from 'lucide-react'
import { BrandLogo } from '@/components/BrandAssets'
import { t } from '@/lib/i18n'

const CONTENT = {
  বাংলা: {
    pageTitle: 'আমাদের সম্পর্কে',
    heroHeading: 'EDP Hydropower – Energias de Portugal, S.A.',
    intro:
      'EDP Hydropower – Energias de Portugal, S.A. পর্তুগালের একটি আন্তর্জাতিক জলবিদ্যুৎ কোম্পানি। এটি ইউরোপের পরিচিত বিদ্যুৎ উৎপাদন ও নবায়নযোগ্য জ্বালানি প্রযুক্তির অন্যতম একটি প্রতিষ্ঠান।',
    badge: 'পর্তুগালের কোম্পানি',
    sec1Title: '১. কোম্পানির সাধারণ পরিচিতি',
    colTopic: 'বিষয়',
    colInfo: 'তথ্য',
    overviewRows: [
      ['পূর্ণ নাম', 'Energias de Portugal, S.A.'],
      ['সংক্ষিপ্ত নাম', 'EDP'],
      ['প্রতিষ্ঠার বছর', '১৯৭৬'],
      ['প্রতিষ্ঠার দেশ', 'পর্তুগাল'],
      ['প্রধান কার্যালয়', 'লিসবন, পর্তুগাল'],
      ['ব্যবসার ধরন', 'বিদ্যুৎ ও জ্বালানি'],
      ['কোম্পানির ধরন', 'পাবলিক লিমিটেড কোম্পানি'],
      ['আন্তর্জাতিক কার্যক্রম', 'একাধিক দেশে'],
    ],
    sec2Title: '২. প্রতিষ্ঠার ইতিহাস',
    historyPoints: [
      '৩০ জুন ১৯৭৬ সালে EDP Hydropower প্রতিষ্ঠিত হয়।',
      'শুরুতে পর্তুগালের বিদ্যুৎ খাতের ১৩টি জাতীয়করণকৃত প্রতিষ্ঠান একীভূত করে এটি গঠন করা হয়।',
      '১৯৯১ সালে কোম্পানিটি সীমিত দায়বদ্ধ কোম্পানিতে রূপান্তরিত হয়।',
      'পরবর্তীতে আন্তর্জাতিক বাজারে ব্যবসা সম্প্রসারণ করে।',
      '২০২৬ সালে কোম্পানিটি প্রতিষ্ঠার ৫০ বছর পূর্ণ করেছে।',
    ],
    sec3Title: '৩. কোম্পানিটি কী কী কাজ করে?',
    services: [
      {
        key: 'wind',
        title: 'বায়ু বিদ্যুৎ উৎপাদন',
        desc: 'বাতাসের শক্তি ব্যবহার করে বিদ্যুৎ উৎপাদন করে।',
      },
      {
        key: 'solar',
        title: 'সৌর বিদ্যুৎ',
        desc: 'সূর্যের আলো থেকে বিদ্যুৎ উৎপাদন করে।',
      },
      {
        key: 'hydro',
        title: 'জলবিদ্যুৎ',
        desc: 'পানির প্রবাহ ব্যবহার করে বিদ্যুৎ তৈরি করে।',
      },
      {
        key: 'dist',
        title: 'বিদ্যুৎ বিতরণ',
        desc: 'বিদ্যুৎ সরবরাহ, নেটওয়ার্ক পরিচালনা ও গ্রাহকসেবা দেয়।',
      },
    ],
    sec4Title: '৪. কোন কোন দেশে ব্যবসা রয়েছে?',
    sec4Intro: 'EDP চারটি প্রধান অঞ্চলে কার্যক্রম পরিচালনা করে:',
    regions: ['ইউরোপ', 'উত্তর আমেরিকা', 'দক্ষিণ আমেরিকা', 'এশিয়া-প্যাসিফিক'],
    sec4Foot: 'পর্তুগাল, স্পেন, ব্রাজিল, যুক্তরাষ্ট্রসহ বিভিন্ন দেশে তাদের কার্যক্রম রয়েছে।',
    sec5Title: '৫. কোম্পানির আকার ও কার্যক্রম',
    sec5Intro: 'EDP Hydropower এর প্রকাশিত তথ্য অনুযায়ী:',
    colStat: 'পরিসংখ্যান',
    scaleRows: [
      ['প্রতিষ্ঠার বছর', '১৯৭৬'],
      ['বিদ্যুৎ উৎপাদন ক্ষমতা', 'প্রায় ৩২.৮ GW'],
      ['বিদ্যুৎ নেটওয়ার্ক', '৩৩০,০০০ কিলোমিটার বেশি'],
      ['নবায়নযোগ্য বিদ্যুতের অংশ', 'প্রায় ৮৭%'],
      ['কর্মী', '১১,০০০-এর বেশি'],
      ['কার্যক্রমের অঞ্চল', '৪টি'],
    ],
    sec6Title: '৬. মালিকানা ও শেয়ারবাজার',
    sec6Intro: 'EDP একটি শেয়ারবাজারে তালিকাভুক্ত কোম্পানি।',
    ownershipPoints: [
      'শেয়ারবাজার: Euronext Lisbon।',
      'চীনের China Three Gorges Corporation একটি বড় শেয়ারহোল্ডার।',
      'BlackRock ও উল্লেখযোগ্য শেয়ারহোল্ডার।',
      'সাধারণ বিনিয়োগকারীরাও শেয়ারবাজারের মাধ্যমে এর শেয়ার কিনতে পারেন।',
    ],
    sec7Title: '৭. কোম্পানির অফিসিয়াল ওয়েবসাইট ও যোগাযোগ',
    officialSub: 'Official corporate website',
    websiteLabel: 'ওয়েবসাইট:',
    hqLabel: 'প্রধান কার্যালয়:',
    regLabel: 'কোম্পানি রেজিস্ট্রেশন নম্বর:',
    capitalLabel: 'শেয়ার মূলধন:',
  },
  English: {
    pageTitle: 'About Us',
    heroHeading: 'EDP Hydropower – Energias de Portugal, S.A.',
    intro:
      'EDP Hydropower – Energias de Portugal, S.A. is an international hydroelectric company from Portugal. It is one of Europe’s leading institutions in power generation and renewable energy technology.',
    badge: 'Portuguese Company',
    sec1Title: '1. General Company Overview',
    colTopic: 'Topic',
    colInfo: 'Details',
    overviewRows: [
      ['Full Name', 'Energias de Portugal, S.A.'],
      ['Short Name', 'EDP'],
      ['Founded', '1976'],
      ['Country of Origin', 'Portugal'],
      ['Headquarters', 'Lisbon, Portugal'],
      ['Industry', 'Electricity & Energy'],
      ['Company Type', 'Public Limited Company'],
      ['International Operations', 'Multiple countries'],
    ],
    sec2Title: '2. Company History',
    historyPoints: [
      'EDP Hydropower was founded on June 30, 1976.',
      'It was initially formed by merging 13 nationalized Portuguese electricity companies.',
      'In 1991, the company was transformed into a limited liability company.',
      'It later expanded its business into international energy markets.',
      'In 2026, the company marks 50 years since its founding.',
    ],
    sec3Title: '3. What Does the Company Do?',
    services: [
      {
        key: 'wind',
        title: 'Wind Power Generation',
        desc: 'Generates electricity using the power of wind.',
      },
      {
        key: 'solar',
        title: 'Solar Energy',
        desc: 'Generates clean electricity directly from sunlight.',
      },
      {
        key: 'hydro',
        title: 'Hydropower',
        desc: 'Generates electricity using the natural flow of water.',
      },
      {
        key: 'dist',
        title: 'Power Distribution',
        desc: 'Provides electricity supply, grid network operations, and customer service.',
      },
    ],
    sec4Title: '4. Global Presence',
    sec4Intro: 'EDP operates across four major global regions:',
    regions: ['Europe', 'North America', 'South America', 'Asia-Pacific'],
    sec4Foot: 'Its operations span Portugal, Spain, Brazil, the United States, and many other countries.',
    sec5Title: '5. Company Scale & Operations',
    sec5Intro: 'According to published EDP Hydropower data:',
    colStat: 'Statistics',
    scaleRows: [
      ['Founded', '1976'],
      ['Generation Capacity', 'Approx. 32.8 GW'],
      ['Power Grid Network', 'Over 330,000 km'],
      ['Renewable Energy Share', 'Approx. 87%'],
      ['Employees', 'Over 11,000'],
      ['Operating Regions', '4'],
    ],
    sec6Title: '6. Ownership & Stock Market',
    sec6Intro: 'EDP is a publicly listed company.',
    ownershipPoints: [
      'Stock Exchange: Euronext Lisbon.',
      'China Three Gorges Corporation is a major shareholder.',
      'BlackRock is also a notable shareholder.',
      'Individual investors can also purchase its shares through the stock market.',
    ],
    sec7Title: '7. Official Website & Contact',
    officialSub: 'Official corporate website',
    websiteLabel: 'Website:',
    hqLabel: 'Headquarters:',
    regLabel: 'Company Registration No:',
    capitalLabel: 'Share Capital:',
  },
}

export default function AboutScreen({ lang = 'বাংলা', settings = {}, onBack }) {
  const c = lang === 'English' ? CONTENT.English : CONTENT.বাংলা

  const gridImages = [
    settings.img_about_grid_1 || '/images/hero-home.jpg',
    settings.img_about_grid_2 || '/images/hero-edp-dark.jpg',
    settings.img_about_grid_3 || '/images/start-power.jpg',
    settings.img_about_grid_4 || '/images/hero-edp-auth.jpg',
  ]
  const historyImg = settings.img_about_history || '/images/account-bg.jpg'
  const serviceImgs = {
    wind: settings.img_about_wind || '/images/cat-wind.jpg',
    solar: settings.img_about_solar || '/images/cat-solar.jpg',
    hydro: settings.img_about_hydro || '/images/hero-home.jpg',
    dist: settings.img_about_dist || '/images/cat-sustainable.jpg',
  }

  return (
    <div className="flex-1 flex flex-col bg-white pb-28 text-[#0f172a]">
      {/* Blue Header */}
      <div className="bg-gradient-to-r from-[#02247a] via-[#0645c8] to-[#0074ff] h-14 px-3 flex items-center justify-between text-white sticky top-0 z-20 shadow-md">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center rounded-full active:bg-white/20 cursor-pointer"
          aria-label="Back"
        >
          <ChevronLeft className="w-7 h-7" strokeWidth={2.5} />
        </button>
        <h1 className="text-[19px] font-extrabold tracking-tight">{t(lang, 'aboutUs')}</h1>
        <div className="w-9" />
      </div>

      <div className="px-4 py-5 space-y-6">
        {/* Title & 2x2 Image Collage */}
        <section className="space-y-3.5">
          <h2 className="text-[16px] font-bold text-[#0f172a] leading-snug">
            {c.heroHeading}
          </h2>

          <div className="grid grid-cols-2 gap-1.5 rounded-2xl overflow-hidden shadow-sm border border-slate-100">
            {gridImages.map((src, idx) => (
              <div key={idx} className="h-[108px] w-full overflow-hidden bg-slate-100">
                <img
                  src={src}
                  alt={`EDP Hydropower ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          <p className="text-[14.5px] leading-[1.7] text-[#1e293b]">
            {c.intro}
          </p>

          <div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#e3f9ec] text-[#0b8a42] text-[12.5px] font-bold">
              {c.badge}
            </span>
          </div>
        </section>

        {/* Section 1: General Company Overview */}
        <section className="space-y-3">
          <h3 className="text-[18px] font-extrabold text-[#0f172a]">{c.sec1Title}</h3>
          <div className="border-t border-slate-200 divide-y divide-slate-200 text-[13.5px]">
            <div className="grid grid-cols-[1.05fr_1.35fr] py-2.5 font-bold text-[#0f172a]">
              <span>{c.colTopic}</span>
              <span>{c.colInfo}</span>
            </div>
            {c.overviewRows.map(([label, value], i) => (
              <div key={i} className="grid grid-cols-[1.05fr_1.35fr] py-2.5 gap-2">
                <span className="text-[#334155] font-medium">{label}</span>
                <span className="text-[#0f172a] font-medium">{value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: History */}
        <section className="space-y-3">
          <h3 className="text-[18px] font-extrabold text-[#0f172a]">{c.sec2Title}</h3>
          <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-100 bg-slate-100">
            <img
              src={historyImg}
              alt="EDP Hydropower History"
              className="w-full h-[190px] object-cover"
            />
          </div>
          <ul className="list-disc pl-5 space-y-2 text-[14px] leading-[1.65] text-[#1e293b]">
            {c.historyPoints.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </section>

        {/* Section 3: What the Company Does */}
        <section className="space-y-3">
          <h3 className="text-[18px] font-extrabold text-[#0f172a]">{c.sec3Title}</h3>
          <div className="divide-y divide-slate-200">
            {c.services.map((srv) => (
              <div key={srv.key} className="py-4 flex items-center gap-3.5">
                <div className="w-[104px] h-[82px] rounded-2xl overflow-hidden shrink-0 border border-slate-100 bg-slate-100">
                  <img
                    src={serviceImgs[srv.key]}
                    alt={srv.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="text-[15px] font-extrabold text-[#0f172a] leading-snug">
                    {srv.title}
                  </div>
                  <p className="text-[13.5px] text-[#334155] leading-relaxed">
                    {srv.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Global Presence */}
        <section className="space-y-2.5">
          <h3 className="text-[18px] font-extrabold text-[#0f172a]">{c.sec4Title}</h3>
          <p className="text-[14.5px] text-[#1e293b]">{c.sec4Intro}</p>
          <ol className="list-decimal pl-6 space-y-1.5 text-[14.5px] text-[#0f172a] font-medium">
            {c.regions.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ol>
          <p className="text-[14px] leading-[1.65] text-[#334155] pt-1">
            {c.sec4Foot}
          </p>
        </section>

        {/* Section 5: Scale & Operations */}
        <section className="space-y-3">
          <h3 className="text-[18px] font-extrabold text-[#0f172a]">{c.sec5Title}</h3>
          <p className="text-[14px] text-[#334155]">{c.sec5Intro}</p>
          <div className="border-t border-slate-200 divide-y divide-slate-200 text-[13.5px]">
            <div className="grid grid-cols-[1.2fr_1fr] py-2.5 font-bold text-[#0f172a]">
              <span>{c.colTopic}</span>
              <span>{c.colStat}</span>
            </div>
            {c.scaleRows.map(([label, value], i) => (
              <div key={i} className="grid grid-cols-[1.2fr_1fr] py-2.5 gap-2">
                <span className="text-[#334155] font-medium">{label}</span>
                <span className="text-[#0f172a] font-semibold">{value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Section 6: Ownership & Stock Market */}
        <section className="space-y-2.5">
          <h3 className="text-[18px] font-extrabold text-[#0f172a]">{c.sec6Title}</h3>
          <p className="text-[14px] text-[#1e293b]">{c.sec6Intro}</p>
          <ul className="list-disc pl-5 space-y-2 text-[14px] leading-[1.65] text-[#1e293b]">
            {c.ownershipPoints.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </section>

        {/* Section 7: Official Website & Contact */}
        <section className="space-y-3">
          <h3 className="text-[18px] font-extrabold text-[#0f172a]">{c.sec7Title}</h3>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <div className="flex items-center gap-3">
              <BrandLogo size={48} className="p-[2px] shrink-0" />
              <div>
                <div className="text-[15.5px] font-extrabold text-[#0f172a] leading-tight">
                  EDP – Energias de Portugal
                </div>
                <div className="text-[12.5px] text-slate-500 mt-0.5">
                  {c.officialSub}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-[13.5px] text-[#1e293b] pt-1">
              <div>
                <span className="font-semibold">{c.websiteLabel}</span>{' '}
                <a
                  href="https://www.edphydropower.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#0b69ff] underline decoration-dotted underline-offset-2 font-medium"
                >
                  www.edphydropower.com
                </a>
              </div>
              <div>
                <div className="font-semibold">{c.hqLabel}</div>
                <div className="text-slate-700 mt-0.5">
                  Avenida 24 de Julho 12, 1249-300 Lisbon, Portugal.
                </div>
              </div>
              <div>
                <span className="font-semibold">{c.regLabel}</span> 500697256
              </div>
              <div>
                <span className="font-semibold">{c.capitalLabel}</span> €4,184,021,624
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

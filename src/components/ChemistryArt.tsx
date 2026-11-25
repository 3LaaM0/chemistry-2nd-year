'use client';

import React from 'react';
import { ChemistrySubject } from '@/types';
import { Language } from '@/lib/i18n';

/**
 * Cute Cartoon Bubbling Flask Logo
 */
export const CartoonFlaskLogo: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <div
    className={`${className} rounded-2xl bg-gradient-to-br from-cyan-400 via-emerald-400 to-violet-500 p-1.5 shadow-lg shadow-cyan-500/30 flex items-center justify-center shrink-0`}
  >
    <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" fill="none">
      {/* Floating bubbles */}
      <circle cx="28" cy="10" r="3.5" fill="#fef08a" stroke="#0f172a" strokeWidth="2.2" className="animate-bubble" />
      <circle cx="38" cy="7" r="2.5" fill="#f472b6" stroke="#0f172a" strokeWidth="2" className="animate-bubble" />
      {/* Flask glass body */}
      <path
        d="M24 16H40V25L53 47C55.5 51.2 52.5 56 47.6 56H16.4C11.5 56 8.5 51.2 11 47L24 25V16Z"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Vibrant glowing liquid inside */}
      <path
        d="M17.5 38C22 35.5 27 40.5 32 38C37 35.5 42 39.5 46.5 38L51.5 46.8C53.2 49.8 51 53.5 47.5 53.5H16.5C13 53.5 10.8 49.8 12.5 46.8L17.5 38Z"
        fill="#10b981"
      />
      {/* Liquid bubbles & cute smile */}
      <circle cx="24" cy="46" r="2.2" fill="#0f172a" />
      <circle cx="40" cy="46" r="2.2" fill="#0f172a" />
      <path d="M28 48.5C29.5 51 34.5 51 36 48.5" stroke="#0f172a" strokeWidth="2.3" strokeLinecap="round" />
      {/* Flask rim */}
      <rect x="21" y="13" width="22" height="5" rx="2.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.5" />
    </svg>
  </div>
);

/**
 * Cartoon Chemistry Hero Banner for StudySpace & EngineConnect
 */
export const ChemistryHeroBanner: React.FC<{ lang: Language }> = ({ lang }) => (
  <div className="relative overflow-hidden rounded-3xl border-2 border-cyan-400/35 dark:border-cyan-400/30 bg-gradient-to-br from-cyan-500 via-teal-500 to-violet-600 p-5 sm:p-7 text-white shadow-xl shadow-cyan-500/20">
    {/* Soft decorative glows */}
    <div className="pointer-events-none absolute -top-12 -left-12 w-44 h-44 rounded-full bg-yellow-300/25 blur-2xl" />
    <div className="pointer-events-none absolute -bottom-14 right-10 w-52 h-52 rounded-full bg-pink-400/25 blur-2xl" />

    <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-5">
      {/* Text Content */}
      <div className="space-y-2 text-center sm:text-right flex-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-xs font-extrabold tracking-wide">
          <span className="w-2 h-2 rounded-full bg-yellow-300 animate-pulse" />
          <span dir="ltr">Faculty of Science</span>
        </div>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight drop-shadow-xs">
          {lang === 'ar'
            ? 'أهلاً بك في ملخصات كلية العلوم 🧪'
            : 'Welcome to Science Smart Summaries 🧪'}
        </h2>
        <p className="text-xs sm:text-sm text-white/90 max-w-xl leading-relaxed">
          {lang === 'ar'
            ? 'حوّل محاضرات كلية العلوم إلى ملازم منظمة بالمعادلات والقوانين والجداول في دقائق بتصميم ممتع وذكي.'
            : 'Turn your Faculty of Science lectures into organized study guides with equations, laws, and tables in minutes.'}
        </p>
      </div>

      {/* Cartoon Chemistry Lab Illustration */}
      <div className="shrink-0 animate-float-slow">
        <svg viewBox="0 0 220 140" className="w-48 sm:w-56 h-auto drop-shadow-lg" fill="none">
          {/* Floating Molecule (Benzene-like) */}
          <g transform="translate(14, 16)">
            <polygon points="18,4 30,11 30,25 18,32 6,25 6,11" fill="#fde047" fillOpacity="0.25" stroke="#fef08a" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="18" cy="18" r="5" stroke="#fef08a" strokeWidth="2" strokeDasharray="3 2" />
            <circle cx="18" cy="4" r="3" fill="#fef08a" />
            <circle cx="30" cy="25" r="3" fill="#38bdf8" />
            <circle cx="6" cy="25" r="3" fill="#f472b6" />
          </g>

          {/* Cute Smiling Atom on Right */}
          <g transform="translate(154, 14)">
            <ellipse cx="26" cy="26" rx="22" ry="9" stroke="#e0f2fe" strokeWidth="2.2" transform="rotate(35 26 26)" />
            <ellipse cx="26" cy="26" rx="22" ry="9" stroke="#f9a8d4" strokeWidth="2.2" transform="rotate(-35 26 26)" />
            <circle cx="26" cy="26" r="10" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="22.5" cy="24.5" r="1.4" fill="#0f172a" />
            <circle cx="29.5" cy="24.5" r="1.4" fill="#0f172a" />
            <path d="M23.5 28.5C24.8 30 27.2 30 28.5 28.5" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="44" cy="18" r="3.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="8" cy="34" r="3.5" fill="#34d399" stroke="#0f172a" strokeWidth="1.8" />
          </g>

          {/* Cartoon Test Tube (Left of Flask) */}
          <g transform="translate(46, 48)">
            <rect x="6" y="14" width="22" height="58" rx="11" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
            <path d="M8.5 40H25.5V61C25.5 65.8 21.8 69.5 17 69.5C12.2 69.5 8.5 65.8 8.5 61V40Z" fill="#f472b6" />
            <rect x="3" y="10" width="28" height="6" rx="3" fill="#fde047" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="14" cy="52" r="2.2" fill="#ffffff" fillOpacity="0.8" />
            <circle cx="20" cy="59" r="1.6" fill="#ffffff" fillOpacity="0.8" />
            <circle cx="17" cy="4" r="3" fill="#f9a8d4" stroke="#0f172a" strokeWidth="1.8" className="animate-bubble" />
          </g>

          {/* Main Cartoon Smiling Erlenmeyer Flask */}
          <g transform="translate(82, 22)">
            {/* Bubbles rising */}
            <circle cx="29" cy="12" r="5" fill="#67e8f9" stroke="#0f172a" strokeWidth="2.2" className="animate-bubble" />
            <circle cx="42" cy="6" r="3.5" fill="#fde047" stroke="#0f172a" strokeWidth="2" className="animate-bubble" />
            <circle cx="20" cy="4" r="2.8" fill="#a7f3d0" stroke="#0f172a" strokeWidth="1.8" className="animate-bubble" />

            {/* Flask outline */}
            <path
              d="M24 26H42V44L61 78C64.5 84.5 59.8 92 52.4 92H13.6C6.2 92 1.5 84.5 5 78L24 44V26Z"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Glowing Emerald-Cyan Liquid */}
            <path
              d="M14 63C21 59 27 67 33 63C39 59 46 66 52 63L58.5 76C61.2 81 57.6 88 51.8 88H14.2C8.4 88 4.8 81 7.5 76L14 63Z"
              fill="#34d399"
            />
            {/* Gloss reflection */}
            <path d="M18 48L11 61" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
            {/* Cute kawaii face */}
            <circle cx="25" cy="76" r="2.7" fill="#0f172a" />
            <circle cx="41" cy="76" r="2.7" fill="#0f172a" />
            <circle cx="20" cy="79" r="2.5" fill="#fb7185" fillOpacity="0.65" />
            <circle cx="46" cy="79" r="2.5" fill="#fb7185" fillOpacity="0.65" />
            <path d="M29 79C31 82.5 35 82.5 37 79" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            {/* Rim */}
            <rect x="20" y="21" width="26" height="7" rx="3.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.8" />
          </g>

          {/* Lab Bench Shadow Line */}
          <ellipse cx="110" cy="126" rx="74" ry="6" fill="#0f172a" fillOpacity="0.22" />
        </svg>
      </div>
    </div>
  </div>
);

/**
 * Cute Cartoon Subject SVG Icons (one per Chemistry department subject)
 */
export const SubjectCartoonIcon: React.FC<{ subject: ChemistrySubject }> = ({ subject }) => {
  switch (subject) {
    case 'linear_abstract_algebra':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none">
          <rect x="5" y="5" width="30" height="30" rx="8" fill="#818cf8" stroke="#0f172a" strokeWidth="2.4" />
          <path d="M13 12H10V28H13M27 12H30V28H27" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="17" cy="16" r="2.2" fill="#fef08a" />
          <circle cx="23" cy="16" r="2.2" fill="#ffffff" />
          <circle cx="17" cy="24" r="2.2" fill="#ffffff" />
          <circle cx="23" cy="24" r="2.2" fill="#67e8f9" />
        </svg>
      );
    case 'organic_chemistry':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none">
          <polygon points="20,4 33,11.5 33,26.5 20,34 7,26.5 7,11.5" fill="#34d399" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="20" cy="19" r="6" stroke="#ffffff" strokeWidth="2.4" />
          <circle cx="20" cy="4" r="3" fill="#fef08a" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="33" cy="26.5" r="3" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="7" cy="26.5" r="3" fill="#f472b6" stroke="#0f172a" strokeWidth="1.8" />
        </svg>
      );
    case 'dynamics':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none">
          <circle cx="20" cy="22" r="13" fill="#fb923c" stroke="#0f172a" strokeWidth="2.4" />
          <path d="M20 22L27 14" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="20" cy="22" r="3" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
          <path d="M12 10L16 7M28 10L24 7" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'physics':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none">
          <ellipse cx="20" cy="20" rx="16" ry="7" stroke="#38bdf8" strokeWidth="2.4" transform="rotate(35 20 20)" />
          <ellipse cx="20" cy="20" rx="16" ry="7" stroke="#a78bfa" strokeWidth="2.4" transform="rotate(-35 20 20)" />
          <circle cx="20" cy="20" r="6" fill="#0ea5e9" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="33" cy="14" r="2.6" fill="#fef08a" stroke="#0f172a" strokeWidth="1.6" />
          <circle cx="7" cy="26" r="2.6" fill="#34d399" stroke="#0f172a" strokeWidth="1.6" />
        </svg>
      );
    case 'calculus':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none">
          <rect x="5" y="5" width="30" height="30" rx="8" fill="#f472b6" stroke="#0f172a" strokeWidth="2.4" />
          <path d="M12 28C15 28 16 12 20 12C24 12 25 28 28 28" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="20" cy="12" r="2.5" fill="#fef08a" stroke="#0f172a" strokeWidth="1.5" />
        </svg>
      );
  }
};

/**
 * Subtle Playful Chemistry Background Doodles
 */
export const ChemistryBgDoodles: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 opacity-[0.07] dark:opacity-[0.09] no-print">
    <svg className="absolute top-24 left-6 w-28 h-28 text-cyan-500 animate-float-slow" viewBox="0 0 80 80" fill="none">
      <polygon points="40,8 66,23 66,53 40,68 14,53 14,23" stroke="currentColor" strokeWidth="4" />
      <circle cx="40" cy="38" r="13" stroke="currentColor" strokeWidth="3.5" strokeDasharray="6 4" />
    </svg>
    <svg className="absolute top-1/3 right-4 w-24 h-24 text-emerald-500 animate-bubble" viewBox="0 0 80 80" fill="none">
      <circle cx="40" cy="40" r="10" stroke="currentColor" strokeWidth="4" />
      <ellipse cx="40" cy="40" rx="32" ry="12" stroke="currentColor" strokeWidth="3.5" transform="rotate(40 40 40)" />
      <ellipse cx="40" cy="40" rx="32" ry="12" stroke="currentColor" strokeWidth="3.5" transform="rotate(-40 40 40)" />
    </svg>
    <svg className="absolute bottom-28 left-12 w-24 h-24 text-violet-500 animate-float-slow" viewBox="0 0 80 80" fill="none">
      <path d="M30 14H50V32L66 60C69 65 65 72 59 72H21C15 72 11 65 14 60L30 32V14Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      <path d="M22 54H58" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  </div>
);

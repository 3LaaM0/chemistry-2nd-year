'use client';

import React from 'react';
import { 
  Sparkles, 
  BookOpen,
  GraduationCap,
  ExternalLink
} from 'lucide-react';
import { Language } from '@/lib/i18n';
import { CartoonFlaskLogo } from '@/components/ChemistryArt';

interface FooterProps {
  lang: Language;
}

export const Footer: React.FC<FooterProps> = ({ lang }) => {
  const socialLinks = [
    {
      name: '3laa',
      label: '@Alsh5_3laa',
      title: lang === 'ar' ? 'تواصل عبر تليجرام: @Alsh5_3laa' : 'Telegram: @Alsh5_3laa',
      href: 'https://t.me/Alsh5_3laa',
      bgClass: 'bg-gradient-to-r from-[#24A1DE] to-[#0ea5e9] hover:brightness-105 shadow-sky-500/30',
      renderIcon: (sizeClass: string) => (
        <svg className={`${sizeClass} fill-white`} viewBox="0 0 24 24">
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
        </svg>
      ),
    },
    {
      name: 'S7lp',
      label: '@s7lpmoz',
      title: lang === 'ar' ? 'تواصل عبر تليجرام: @s7lpmoz' : 'Telegram: @s7lpmoz',
      href: 'https://t.me/s7lpmoz',
      bgClass: 'bg-gradient-to-r from-[#24A1DE] to-[#0ea5e9] hover:brightness-105 shadow-sky-500/30',
      renderIcon: (sizeClass: string) => (
        <svg className={`${sizeClass} fill-white`} viewBox="0 0 24 24">
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
        </svg>
      ),
    },
  ];

  const courses = [
    { name: 'بيولوجي', dot: 'bg-emerald-400' },
    { name: 'كيمياء', dot: 'bg-cyan-400' },
    { name: 'جيولوجيا', dot: 'bg-orange-400' },
    { name: 'فيزياء', dot: 'bg-sky-400' },
    { name: 'رياضة', dot: 'bg-pink-400' },
  ];

  return (
    <footer className="relative z-10 w-full border-t border-cyan-500/20 bg-white/95 dark:bg-[#0c1012] text-slate-900 dark:text-slate-100 no-print mt-10 sm:mt-16 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {/* Column 1: Brand & Developer Credit */}
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center gap-3">
              <CartoonFlaskLogo className="w-10 h-10" />
              <div className="flex flex-col">
                <span className="text-base font-black bg-gradient-to-r from-cyan-500 via-emerald-500 to-violet-500 bg-clip-text text-transparent" dir="ltr">
                  Science
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium" dir="ltr">
                  Faculty of Science
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {lang === 'ar'
                ? 'منصة ملخصات المحاضرات الذكية لطلاب كلية العلوم لتفريغ وتلخيص المحاضرات بأعلى دقة علمية وتنظيم أكاديمي.'
                : 'Smart lecture summaries for Faculty of Science students.'}
            </p>
            <div className="pt-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-50 dark:bg-[#141819] border border-cyan-400/35 text-xs font-bold text-cyan-700 dark:text-cyan-300 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span dir="ltr">Developed by 3laa &amp; S7lp</span>
              </div>
            </div>
          </div>

          {/* Column 2: Subjects Covered */}
          <div className="space-y-2.5 sm:space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 border-b border-slate-200 dark:border-slate-800 pb-2">
              {lang === 'ar' ? 'الأقسام' : 'Departments'}
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
              {courses.map((course) => (
                <li
                  key={course.name}
                  className="flex items-center gap-2 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors"
                >
                  <span className={`w-2 h-2 rounded-full ${course.dot} shrink-0`} />
                  {course.name}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Features */}
          <div className="space-y-2.5 sm:space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 border-b border-slate-200 dark:border-slate-800 pb-2">
              {lang === 'ar' ? 'مميزات المنصة' : 'Smart Features'}
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                <span>التفريغ الشامل المتكامل والمسرد الكامل</span>
              </li>
              <li className="flex items-center gap-2">
                <GraduationCap className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>عزل تنبيهات ومواضع أسئلة الامتحانات</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-violet-500 font-mono font-bold text-[11px] shrink-0">MP3</span>
                <span>ضاغط وتصغير حجم التسجيلات الطويلة</span>
              </li>
              <li className="flex items-center gap-2">
                <ExternalLink className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>تصدير PDF منسق للطباعة بدون أخطاء</span>
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-pink-500 shrink-0" />
                <span>حفظ محلي آمن في متصفحك</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact via WhatsApp & Telegram */}
          <div className="space-y-2.5 sm:space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 border-b border-slate-200 dark:border-slate-800 pb-2">
              {lang === 'ar' ? 'تواصل معنا' : 'Contact Us'}
            </h4>
            <div className="flex flex-col gap-2 pt-1">
              {socialLinks.map((item) => (
                <a key={item.name} href={item.href} target="_blank" rel="noopener noreferrer" title={item.title} aria-label={`Telegram ${item.name}`}
                  className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-teal-700 dark:hover:text-teal-300 w-fit">
                  <span className="w-8 h-8 rounded-full bg-[#229ed9] flex items-center justify-center">{item.renderIcon('w-4 h-4')}</span>
                  <span dir="ltr">{item.name}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-200 dark:border-slate-800 mt-8 sm:mt-10 pt-5 sm:pt-6 flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p className="text-center md:text-right">
            © 2026 Science • Faculty of Science (كلية العلوم)
          </p>

          <div className="flex items-center gap-2">
            <span className="bg-gradient-to-r from-cyan-500 to-violet-500 bg-clip-text text-transparent font-extrabold text-center" dir="ltr">
              Developed by 3laa &amp; S7lp
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

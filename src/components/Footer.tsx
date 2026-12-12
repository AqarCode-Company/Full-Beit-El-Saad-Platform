import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { VERIFIED_BRAND_FACTS } from '../data/seedCatalog';
import { useStore } from '../context/StoreContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BrandLogo } from './BrandLogo';
import { openCookieSettings } from './CookieConsent';
import { Button } from './ui/Button';

export function Footer() {
  const { locale, t, navigate, siteSettings, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      showToast(
        locale === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح' : 'Please enter a valid email address',
        'error',
      );
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'newsletterSubscribers'), {
        email: cleaned,
        locale,
        createdAt: serverTimestamp(),
      });
      setEmail('');
      showToast(
        locale === 'ar'
          ? 'تم تسجيل بريدك في نشرة بيت السعد'
          : 'Subscribed to Beit El Saad atelier notes',
        'success',
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'newsletterSubscribers');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#1C1917] dark:bg-[#0D0B0A] text-[#FAF7F2] border-t border-[#2E2925] dark:border-[#26201C] mt-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 space-y-14">
        {/* Newsletter Band */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-[#332E2A] items-end">
          <div className="lg:col-span-6 space-y-2">
            <h3 className="font-display text-3xl font-medium text-[#FAF7F2]">
              {t.sections.newsletterTitle}
            </h3>
            <p className="text-sm text-[#B8AFA4] max-w-xl">{t.sections.newsletterBody}</p>
          </div>
          <form onSubmit={handleSubscribe} className="lg:col-span-6 flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.sections.newsletterPlaceholder}
              required
              className="flex-1 rounded-xl bg-[#292524] border border-[#44403C] px-4 py-3 text-sm text-[#FAF7F2] placeholder-[#A8A29E] focus:outline-none focus:border-[#D48C46]"
            />
            <Button type="submit" variant="accent" size="lg" disabled={submitting}>
              {submitting ? '...' : t.sections.newsletterCta}
            </Button>
          </form>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-sm">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              aria-label={t.brandName}
              className="inline-flex items-center cursor-pointer focus:outline-none"
            >
              <BrandLogo variant="onDark" size="lg" />
            </button>
            <p className="text-[#B8AFA4] leading-relaxed">{t.footer.tagline}</p>
          </div>

          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.16em] text-[#B8AFA4]">
              {t.footer.showroomTitle}
            </p>
            <p className="text-[#E4DDD0] leading-relaxed">
              {locale === 'ar' ? siteSettings.showroomAddressAr : siteSettings.showroomAddressEn}
            </p>
            <p className="text-[#B8AFA4] font-mono-tabular">{siteSettings.showroomPhone}</p>
            <p className="text-xs text-[#B8AFA4]">
              {locale === 'ar' ? VERIFIED_BRAND_FACTS.hoursAr : VERIFIED_BRAND_FACTS.hoursEn}
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs uppercase tracking-[0.16em] text-[#B8AFA4]">
              {t.footer.exploreTitle}
            </p>
            <ul className="space-y-2 text-[#E4DDD0]">
              <li>
                <button onClick={() => navigate('/shop')} className="hover:text-white cursor-pointer">
                  {t.nav.shop}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/collections')}
                  className="hover:text-white cursor-pointer"
                >
                  {t.nav.collections}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/bespoke')} className="hover:text-white cursor-pointer">
                  {t.nav.bespoke}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/trade')} className="hover:text-white cursor-pointer">
                  {t.nav.trade}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/about')} className="hover:text-white cursor-pointer">
                  {t.nav.story}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/contact')} className="hover:text-white cursor-pointer">
                  {locale === 'ar' ? 'معرض القاهرة وحجز زيارة' : 'Cairo Showroom & Visit'}
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs uppercase tracking-[0.16em] text-[#B8AFA4]">
              {t.footer.policiesTitle}
            </p>
            <ul className="space-y-2 text-[#E4DDD0]">
              <li>
                <button onClick={() => navigate('/account')} className="hover:text-white cursor-pointer">
                  {locale === 'ar' ? 'بوابة العميل وحسابي' : 'Client Portal & Account'}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/track')} className="hover:text-white cursor-pointer">
                  {locale === 'ar' ? 'تتبع حالة الطلب' : 'Order & Quote Tracking'}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/admin')} className="hover:text-white cursor-pointer">
                  {locale === 'ar' ? 'لوحة إدارة الأتيليه' : 'Atelier Operations Dashboard'}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/policies/faq')} className="hover:text-white cursor-pointer">
                  {locale === 'ar' ? 'الأسئلة الشائعة' : 'FAQ'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/policies/shipping')}
                  className="hover:text-white cursor-pointer"
                >
                  {locale === 'ar' ? 'سياسة الشحن والزجاج الحساس' : 'Shipping & Fragile Glass Policy'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/policies/returns')}
                  className="hover:text-white cursor-pointer"
                >
                  {locale === 'ar' ? 'الاستبدال والاسترجاع' : 'Returns & Custom Orders'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/policies/privacy')}
                  className="hover:text-white cursor-pointer"
                >
                  {locale === 'ar' ? 'الخصوصية والشروط' : 'Privacy & Terms'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="hover:text-white cursor-pointer"
                >
                  {locale === 'ar' ? 'إعدادات ملفات الارتباط' : 'Cookie Preferences'}
                </button>
              </li>
              <li className="pt-2 flex items-center gap-4 text-xs text-[#B8AFA4]">
                <a
                  href={VERIFIED_BRAND_FACTS.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white underline underline-offset-4"
                >
                  Instagram
                </a>
                <a
                  href={VERIFIED_BRAND_FACTS.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white underline underline-offset-4"
                >
                  Facebook
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#332E2A] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B8AFA4]">
          <span>{t.footer.copyright}</span>
          <span>
            {locale === 'ar'
              ? 'القاهرة · شيراتون مصر الجديدة · العبور'
              : 'Cairo · Heliopolis Sheraton · El Obour Workshops'}
          </span>
        </div>
      </div>
    </footer>
  );
}

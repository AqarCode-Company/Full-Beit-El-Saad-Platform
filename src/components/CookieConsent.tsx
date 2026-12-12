import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Cookie, Settings2, ShieldCheck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { Switch } from './ui/Switch';

const COOKIE_STORAGE_KEY = 'beit_el_saad_cookie_consent_v1';

interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

export function openCookieSettings() {
  window.dispatchEvent(new CustomEvent('beitelsaad:open-cookie-settings'));
}

export function CookieConsent() {
  const { locale, navigate } = useStore();
  const isAr = locale === 'ar';

  const [bannerVisible, setBannerVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [allowPreferences, setAllowPreferences] = useState(true);
  const [allowAnalytics, setAllowAnalytics] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(COOKIE_STORAGE_KEY);
      if (!raw) {
        const timer = window.setTimeout(() => setBannerVisible(true), 500);
        return () => window.clearTimeout(timer);
      }
      const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
      setAllowPreferences(parsed.preferences ?? true);
      setAllowAnalytics(parsed.analytics ?? true);
    } catch {
      setBannerVisible(true);
    }
  }, []);

  useEffect(() => {
    const onOpen = () => setModalOpen(true);
    window.addEventListener('beitelsaad:open-cookie-settings', onOpen);
    return () => window.removeEventListener('beitelsaad:open-cookie-settings', onOpen);
  }, []);

  const persistConsent = (prefs: boolean, analytics: boolean) => {
    const payload: CookiePreferences = {
      essential: true,
      preferences: prefs,
      analytics,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(payload));
    setAllowPreferences(prefs);
    setAllowAnalytics(analytics);
    setBannerVisible(false);
    setModalOpen(false);
  };

  return (
    <>
      {/* Bottom-Center Floating Consent Bar */}
      <AnimatePresence>
        {bannerVisible && !modalOpen && (
          <motion.div
            role="dialog"
            aria-label={isAr ? 'تفضيلات ملفات تعريف الارتباط' : 'Cookie consent'}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-2xl rounded-2xl bg-white/95 dark:bg-[#1D1815]/95 backdrop-blur-md border border-[#E4DDD0] dark:border-[#342D27] p-4 sm:p-5 shadow-2xl"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#F2ECE1] dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] flex items-center justify-center shrink-0 mt-0.5">
                    <Cookie className="w-4 h-4 text-[#9A5B25] dark:text-[#D48C46]" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                      {isAr ? 'خصوصيتك وملفات تعريف الارتباط' : 'Your Privacy & Cookie Preferences'}
                    </p>
                    <p className="text-xs text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
                      {isAr
                        ? 'نستخدم ملفات أساسية لحفظ حقيبة التسوق، اللغة، والمظهر (فاتح/داكن)، وملفات اختيارية لتحسين تجربتك في أتيليه بيت السعد.'
                        : 'Beit El Saad uses essential cookies for your shopping bag, authentication, language, and theme, plus optional cookies to refine gallery discovery.'}{' '}
                      <button
                        type="button"
                        onClick={() => navigate('/policies/privacy')}
                        className="underline text-[#9A5B25] dark:text-[#D48C46] hover:opacity-80 cursor-pointer"
                      >
                        {isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}
                      </button>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => persistConsent(false, false)}
                  aria-label={isAr ? 'إغلاق واستخدام الأساسي فقط' : 'Dismiss with essential only'}
                  className="p-1.5 rounded-lg text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-2.5 pt-1 border-t border-[#E4DDD0]/70 dark:border-[#342D27]">
                <Button variant="ghost" size="sm" onClick={() => setModalOpen(true)}>
                  <Settings2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تخصيص' : 'Customize'}</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => persistConsent(false, false)}
                >
                  {isAr ? 'الأساسية فقط' : 'Essential Only'}
                </Button>
                <Button
                  variant="accent"
                  size="sm"
                  onClick={() => persistConsent(true, true)}
                >
                  {isAr ? 'قبول الكل' : 'Accept All'}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Granular Cookie Preferences Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidthClass="max-w-lg"
      >
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-3 border-b border-[#E4DDD0] dark:border-[#342D27] pb-4">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.16em] text-[#9A5B25] dark:text-[#D48C46]">
                {isAr ? 'إعدادات الخصوصية' : 'Privacy Controls'}
              </p>
              <h2 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                {isAr ? 'تفضيلات ملفات تعريف الارتباط' : 'Manage Cookie Preferences'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close modal"
              className="p-2 rounded-xl bg-[#F2ECE1] dark:bg-[#25201C] text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {/* Essential */}
            <div className="rounded-xl bg-[#F2ECE1] dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-4 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#1C1917] dark:text-[#F5EFE6] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#2D5D5C] dark:text-[#4C918F]" />
                  <span>{isAr ? 'ملفات ضرورية للعمل' : 'Strictly Necessary Cookies'}</span>
                </p>
                <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                  {isAr
                    ? 'تحفظ حقيبة التسوق وتسجيل الدخول وإعدادات الأمان ولا يمكن تعطيلها.'
                    : 'Required for shopping bag, sign-in security, and checkout state. Always enabled.'}
                </p>
              </div>
              <span className="text-[11px] font-medium text-[#2D5D5C] dark:text-[#4C918F] shrink-0 pt-0.5">
                {isAr ? 'مفعّل دائماً' : 'Always On'}
              </span>
            </div>

            {/* Preferences */}
            <div className="rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-4">
              <Switch
                checked={allowPreferences}
                onChange={setAllowPreferences}
                label={isAr ? 'تذكر اللغة والمظهر والعملة' : 'Display & Locale Preferences'}
                description={
                  isAr
                    ? 'تحفظ تفضيلك للوضع الداكن أو الفاتح، اللغة العربية أو الإنجليزية، والعملة.'
                    : 'Remembers your dark/light theme, Arabic/English view, and selected currency.'
                }
              />
            </div>

            {/* Analytics */}
            <div className="rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-4">
              <Switch
                checked={allowAnalytics}
                onChange={setAllowAnalytics}
                label={isAr ? 'تحسين تجربة الكتالوج' : 'Atelier Discovery & Catalog Insights'}
                description={
                  isAr
                    ? 'تساعدنا على فهم أكثر مجموعات الزجاج والإضاءة طلباً لتحسين التوافر.'
                    : 'Helps our Cairo studio prioritize glass colorways and stock availability.'
                }
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[#E4DDD0] dark:border-[#342D27]">
            <Button variant="secondary" size="sm" onClick={() => persistConsent(false, false)}>
              {isAr ? 'رفض الاختيارية' : 'Essential Only'}
            </Button>
            <Button
              size="sm"
              onClick={() => persistConsent(allowPreferences, allowAnalytics)}
            >
              {isAr ? 'حفظ التفضيلات' : 'Save Preferences'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

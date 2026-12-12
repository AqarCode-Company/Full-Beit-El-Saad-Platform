import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Calendar, Clock, Copy, ExternalLink, MapPin, Phone } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { Accordion } from '../components/ui/Accordion';
import { Button } from '../components/ui/Button';
import { DatePicker } from '../components/ui/DatePicker';
import { Dropdown } from '../components/ui/Dropdown';
import { InputField, TextareaField } from '../components/ui/Field';
import { useStore } from '../context/StoreContext';
import { BRAND_IMAGES, VERIFIED_BRAND_FACTS } from '../data/seedCatalog';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  appointmentSchema,
  type AppointmentTimeWindow,
  type AppointmentVisitType,
} from '../types/commerce';

export function AboutPage() {
  const { locale, navigate } = useStore();
  const isAr = locale === 'ar';

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A5B25] dark:text-[#D48C46]">
            {isAr ? 'تأسست في القاهرة · ٢٠١٥' : 'Founded in Cairo · 2015'}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1917] dark:text-[#F5EFE6] leading-tight">
            {isAr
              ? 'قصة بيت السعد: مي الغندور وحرفة الضوء والزجاج'
              : 'The Story of Beit El Saad: Light, Colour & Egyptian Glass'}
          </h1>
          <p className="text-base text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
            {isAr
              ? 'تأسست علامة بيت السعد عام ٢٠١٥ على يد المصممة المصرية مي الغندور، بعد مسيرة امتدت لأكثر من ٢٠ إلى ٢٥ عاماً في مجال التوريدات الفندقية والضيافة الفاخرة. انطلق المشروع من شغف طفولتها بوهج الفوانيس الرمضانية والألوان، ليتحول إلى أتيليه مصري يحفظ الحرف التراثية ويعيد تقديمها بلغة معاصرة.'
              : 'Founded in 2015 by Egyptian designer May El-Ghandour after more than two decades in luxury hospitality supply, Beit El Saad grew from a childhood fascination with the warm glow of Ramadan lanterns into a contemporary lighting atelier rooted in Egyptian heritage.'}
          </p>
          <p className="text-base text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
            {isAr
              ? 'تعمل العلامة مع حرفيي نفخ الزجاج في القاهرة القديمة وورش التصنيع في العبور، وتدعم الشباب والسيدات المنتجات من منازلهن، مع استخدام ما يصل إلى ٥٠٪ من الزجاج المعاد تدويره ونسبة عالية من الخامات المحلية صديقة البيئة.'
              : 'Collaborating closely with Old Cairo glassblowers, El Obour workshops, local youth, and home-based women artisans, Beit El Saad produces 100% Egyptian handmade lighting using locally sourced components and up to 50% recycled glass.'}
          </p>
        </div>
        <div className="lg:col-span-6 aspect-[4/3] rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] overflow-hidden">
          <ResilientImage
            src={BRAND_IMAGES.craftGlassblower}
            alt="Old Cairo glassblower workshop"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10 border-y border-[#E4DDD0] dark:border-[#342D27]">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.14em] text-[#9A5B25] dark:text-[#D48C46]">
            {isAr ? 'الحرفية والاستدامة' : 'Artisanship & Recycled Glass'}
          </p>
          <h2 className="font-display text-2xl font-medium">
            {isAr ? 'حماية الحرف من الاندثار' : 'Preserving Endangered Craft'}
          </h2>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
            {isAr
              ? 'إحياء فنون نفخ الزجاج وتشكيل النحاس في القاهرة القديمة عبر تصاميم تناسب المنازل الساحلية والفنادق.'
              : 'Mouth-blown recycled glass and hand-worked brass engineered for both warm Cairo residences and Mediterranean coastal retreats.'}
          </p>
        </div>
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.14em] text-[#9A5B25] dark:text-[#D48C46]">
            {isAr ? 'التمكين المجتمعي' : 'Artisan Empowerment'}
          </p>
          <h2 className="font-display text-2xl font-medium">
            {isAr ? 'السيدات والشباب الحرفيون' : 'Women & Youth Makers'}
          </h2>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
            {isAr
              ? 'تدريب وتشغيل السيدات من المنزل والشباب الحرفيين في سلاسل الإنتاج والتشطيب.'
              : 'Training and partnering with home-based women artisans and emerging Egyptian makers across assembly and glass finishing.'}
          </p>
        </div>
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.14em] text-[#9A5B25] dark:text-[#D48C46]">
            {isAr ? 'الظهور الإعلامي' : 'Editorial & Media'}
          </p>
          <h2 className="font-display text-2xl font-medium">
            {isAr ? 'شارك تانك مصر وSceneHome' : 'SceneHome & Shark Tank Egypt'}
          </h2>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
            {isAr
              ? 'نالت العلامة اهتماماً واسعاً في الإعلام التصميمي وعرضت رؤيتها التوسعية في برنامج شارك تانك مصر (الموسم الرابع).'
              : 'Profiled by SceneHome ("Love Story With Light, Colour & Glass") and featured on Shark Tank Egypt Season 4 to scale regional hospitality and export growth.'}
          </p>
          <a
            href={VERIFIED_BRAND_FACTS.sceneHomeArticle}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#9A5B25] dark:text-[#D48C46] underline underline-offset-4 pt-1"
          >
            <span>SceneHome Feature</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      <div className="flex flex-wrap gap-4">
        <Button size="lg" onClick={() => navigate('/shop')}>
          {isAr ? 'تصفح المتجر' : 'Explore Catalog'}
        </Button>
        <Button variant="secondary" size="lg" onClick={() => navigate('/trade')}>
          {isAr ? 'مشاريع الضيافة' : 'Trade & Hospitality'}
        </Button>
      </div>
    </main>
  );
}

export function ContactPage() {
  const { locale, siteSettings, user, loginWithGoogle, refreshUserRecords, navigate, showToast } =
    useStore();
  const isAr = locale === 'ar';

  const [visitorName, setVisitorName] = useState(user?.displayName || '');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitType, setVisitType] = useState<AppointmentVisitType>('private_residence');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredWindow, setPreferredWindow] = useState<AppointmentTimeWindow>('afternoon_14_17');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookedCode, setBookedCode] = useState('');

  const copyText = async (val: string, label: string) => {
    try {
      await navigator.clipboard.writeText(val);
      showToast(isAr ? `تم نسخ ${label}` : `${label} copied`, 'success');
    } catch {
      showToast(val, 'neutral');
    }
  };

  const handleBookVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    let activeUser = user;
    if (!activeUser || !activeUser.emailVerified) {
      activeUser = await loginWithGoogle();
      if (!activeUser) return;
    }

    const parsed = appointmentSchema.safeParse({
      visitorName: visitorName || activeUser.displayName || 'Visitor',
      visitorPhone,
      visitType,
      preferredDate,
      preferredWindow,
      notes,
    });

    if (!parsed.success) {
      showToast(
        isAr ? 'يرجى استكمال بيانات الموعد بشكل صحيح' : 'Please complete all booking fields',
        'error',
      );
      return;
    }

    setSubmitting(true);
    const appointmentCode = `BES-VST-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      await addDoc(collection(db, 'showroomAppointments'), {
        appointmentCode,
        userId: activeUser.uid,
        visitorName: parsed.data.visitorName,
        visitorEmail: activeUser.email || '',
        visitorPhone: parsed.data.visitorPhone,
        visitType: parsed.data.visitType,
        preferredDate: parsed.data.preferredDate,
        preferredWindow: parsed.data.preferredWindow,
        notes: parsed.data.notes,
        status: 'requested',
        adminNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await refreshUserRecords();
      setBookedCode(appointmentCode);
      showToast(
        isAr ? 'تم تسجيل طلب زيارة المعرض بنجاح' : 'Showroom appointment request received',
        'success',
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'showroomAppointments');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-12">
      <div className="space-y-3 border-b border-[#E4DDD0] dark:border-[#342D27] pb-8">
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
          {isAr ? 'معرض القاهرة والتواصل' : 'Cairo Showroom & Contact'}
        </h1>
        <p className="text-base text-[#57534E] dark:text-[#B8AFA4] max-w-2xl">
          {isAr
            ? 'زوروا معرض بيت السعد في شيراتون مصر الجديدة لاستكشاف عينات الزجاج المنفوخ أو تحديد موعد استشارة لمشاريعكم.'
            : 'Visit the Beit El Saad showroom in Heliopolis, Cairo to inspect hand-blown glass tints and brass finishes in person.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 space-y-3">
          <MapPin className="w-5 h-5 text-[#9A5B25] dark:text-[#D48C46]" />
          <h2 className="font-display text-2xl font-medium">
            {isAr ? 'عنوان المعرض' : 'Showroom Address'}
          </h2>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
            {isAr ? siteSettings.showroomAddressAr : siteSettings.showroomAddressEn}
          </p>
          <button
            type="button"
            onClick={() =>
              void copyText(
                isAr ? siteSettings.showroomAddressAr : siteSettings.showroomAddressEn,
                isAr ? 'العنوان' : 'Address',
              )
            }
            className="inline-flex items-center gap-1.5 text-xs text-[#9A5B25] dark:text-[#D48C46] hover:underline cursor-pointer pt-1"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{isAr ? 'نسخ العنوان' : 'Copy Address'}</span>
          </button>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 space-y-3">
          <Phone className="w-5 h-5 text-[#9A5B25] dark:text-[#D48C46]" />
          <h2 className="font-display text-2xl font-medium">
            {isAr ? 'الهاتف والواتساب' : 'Telephone'}
          </h2>
          <p className="text-sm font-mono-tabular text-[#1C1917] dark:text-[#F5EFE6]">
            {siteSettings.showroomPhone}
          </p>
          <div className="pt-1 flex flex-wrap gap-4 text-xs">
            <button
              type="button"
              onClick={() => void copyText(siteSettings.showroomPhone, isAr ? 'الهاتف' : 'Phone')}
              className="inline-flex items-center gap-1 text-[#9A5B25] dark:text-[#D48C46] hover:underline cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{isAr ? 'نسخ الرقم' : 'Copy Number'}</span>
            </button>
            <a
              href={VERIFIED_BRAND_FACTS.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="underline text-[#9A5B25] dark:text-[#D48C46]"
            >
              @beit.el.saad
            </a>
            <a
              href={VERIFIED_BRAND_FACTS.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="underline text-[#9A5B25] dark:text-[#D48C46]"
            >
              Facebook
            </a>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 space-y-3">
          <Clock className="w-5 h-5 text-[#9A5B25] dark:text-[#D48C46]" />
          <h2 className="font-display text-2xl font-medium">
            {isAr ? 'ساعات العمل' : 'Opening Hours'}
          </h2>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
            {isAr ? VERIFIED_BRAND_FACTS.hoursAr : VERIFIED_BRAND_FACTS.hoursEn}
          </p>
        </div>
      </div>

      {/* Cairo Showroom Visit & Consultation Booking */}
      <section className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 sm:p-10 max-w-4xl shadow-sm">
        {bookedCode ? (
          <div className="py-6 space-y-4">
            <p className="text-xs uppercase tracking-[0.16em] text-[#15803D] dark:text-[#4ADE80]">
              {isAr ? 'تم تأكيد الطلب' : 'Appointment Logged'}
            </p>
            <h2 className="font-display text-3xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
              {isAr
                ? 'تم استلام طلب زيارة معرض شيراتون'
                : 'Heliopolis Showroom Visit Requested'}
            </h2>
            <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
              {isAr ? 'كود الموعد:' : 'Appointment Reference:'}{' '}
              <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                {bookedCode}
              </span>
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button onClick={() => navigate('/account')}>
                {isAr ? 'متابعة الموعد في حسابي' : 'View in Client Portal'}
              </Button>
              <Button variant="secondary" onClick={() => setBookedCode('')}>
                {isAr ? 'حجز موعد آخر' : 'Book Another Visit'}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBookVisit} className="space-y-5">
            <div className="border-b border-[#E4DDD0] dark:border-[#342D27] pb-4 space-y-1">
              <p className="text-xs uppercase tracking-[0.16em] text-[#9A5B25] dark:text-[#D48C46] inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{isAr ? 'حجز زيارة المعرض' : 'Private Showroom Appointment'}</span>
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                {isAr
                  ? 'احجز استشارة إضاءة أو معاينة عينات الزجاج في مصر الجديدة'
                  : 'Book a Glass Sample Viewing or Lighting Consultation'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                required
                label={isAr ? 'الاسم الكامل *' : 'Full Name *'}
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
              />
              <InputField
                required
                label={isAr ? 'رقم الهاتف / واتساب *' : 'Phone / WhatsApp *'}
                value={visitorPhone}
                onChange={(e) => setVisitorPhone(e.target.value)}
                placeholder="+20 1..."
                className="font-mono-tabular"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#57534E] dark:text-[#B8AFA4] mb-1.5">
                  {isAr ? 'الغرض من الزيارة' : 'Consultation Focus'}
                </label>
                <Dropdown<AppointmentVisitType>
                  value={visitType}
                  onChange={setVisitType}
                  ariaLabel="Consultation Focus"
                  options={[
                    {
                      value: 'private_residence',
                      label: isAr ? 'إضاءة منزل خاص' : 'Private Residence Lighting',
                    },
                    {
                      value: 'trade_architect',
                      label: isAr ? 'مهندس ديكور / مشروع ضيافة' : 'Architect / Hospitality Trade',
                    },
                    {
                      value: 'sample_viewing',
                      label: isAr ? 'معاينة عينات الزجاج والنحاس' : 'Glass & Brass Sample Viewing',
                    },
                  ]}
                />
              </div>

              <DatePicker
                required
                label={isAr ? 'التاريخ المفضل *' : 'Preferred Date *'}
                value={preferredDate}
                onChange={setPreferredDate}
              />

              <div>
                <label className="block text-xs text-[#57534E] dark:text-[#B8AFA4] mb-1.5">
                  {isAr ? 'الفترة الزمنية' : 'Time Window'}
                </label>
                <Dropdown<AppointmentTimeWindow>
                  value={preferredWindow}
                  onChange={setPreferredWindow}
                  ariaLabel="Time Window"
                  options={[
                    {
                      value: 'morning_11_14',
                      label: isAr ? 'صباحاً (١١ ص – ٢ م)' : 'Morning (11 AM – 2 PM)',
                    },
                    {
                      value: 'afternoon_14_17',
                      label: isAr ? 'ظهراً (٢ م – ٥ م)' : 'Afternoon (2 PM – 5 PM)',
                    },
                    {
                      value: 'evening_17_20',
                      label: isAr ? 'مساءً (٥ م – ٨ م)' : 'Evening (5 PM – 8 PM)',
                    },
                  ]}
                />
              </div>
            </div>

            <TextareaField
              rows={3}
              label={isAr ? 'ملاحظات أو مخطط الغرف (اختياري)' : 'Project Notes or Pieces to Inspect'}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                isAr
                  ? 'اذكر إذا كنت ترغب في معاينة نجف معين أو ألوان زجاج محددة...'
                  : 'Mention any chandelier silhouettes, glass tints, or room plans...'
              }
            />

            <Button type="submit" size="lg" disabled={submitting}>
              {submitting ? '...' : isAr ? 'تأكيد طلب الموعد' : 'Request Showroom Appointment'}
            </Button>
          </form>
        )}
      </section>
    </main>
  );
}

export function PolicyPage({ kind }: { kind: string }) {
  const { locale } = useStore();
  const isAr = locale === 'ar';

  const contentMap: Record<
    string,
    { titleEn: string; titleAr: string; sections: { qEn: string; qAr: string; aEn: string; aAr: string }[] }
  > = {
    faq: {
      titleEn: 'Frequently Asked Questions',
      titleAr: 'الأسئلة الشائعة',
      sections: [
        {
          qEn: 'Are all lighting pieces handmade in Egypt?',
          qAr: 'هل جميع وحدات الإضاءة مصنوعة يدوياً في مصر؟',
          aEn: 'Yes. Beit El Saad collaborates directly with Old Cairo glassblowers, local brass artisans, youth, and home-based women makers.',
          aAr: 'نعم، تتعاون بيت السعد مباشرة مع حرفيي نفخ الزجاج في القاهرة القديمة وصناع النحاس والشباب والسيدات المنتجات.',
        },
        {
          qEn: 'Can I request custom chandelier dimensions or glass colors?',
          qAr: 'هل يمكن تعديل مقاسات الثريات أو ألوان الزجاج؟',
          aEn: 'Yes. Use our Bespoke Studio form and Atelier Sizing Calculator to specify drop height, canopy width, and preferred glass tints for a studio quotation.',
          aAr: 'نعم، يمكنك عبر صفحة التفصيل الخاص وحاسبة المقاسات تحديد القطر وارتفاع التعليق وألوان الزجاج المطلوبة للحصول على عرض سعر.',
        },
        {
          qEn: 'Why do some catalog entries show indicative pricing?',
          qAr: 'لماذا تظهر بعض القطع بأسعار استرشادية؟',
          aEn: 'Because handcrafted dimensions and custom clusters vary per space, final pricing is confirmed by the studio or updated directly by Admin.',
          aAr: 'تختلف تكلفة القطع اليدوية باختلاف المقاس وعدد نقاط الإضاءة، ويتم تأكيد السعر النهائي عبر الاستوديو أو الإدارة.',
        },
        {
          qEn: 'How can I track my order after placing it?',
          qAr: 'كيف يمكنني متابعة حالة طلبي بعد التأكيد؟',
          aEn: 'Visit the Order & Quote Tracking portal (/track or /account) and enter your order number (e.g. BES-2026-4812) to view live atelier craft, crating, and courier status.',
          aAr: 'يمكنك زيارة صفحة تتبع الطلبات وإدخال رقم الطلب لمتابعة مراحل التصنيع والتغليف المقوى والشحن مباشرة.',
        },
      ],
    },
    shipping: {
      titleEn: 'Shipping & Fragile Glass Handling Policy',
      titleAr: 'سياسة الشحن وتغليف الزجاج الحساس',
      sections: [
        {
          qEn: 'Reinforced Fragile Crating',
          qAr: 'التغليف المقوى للزجاج المنفوخ',
          aEn: 'All hand-blown glass shades travel individually wrapped in high-density foam inside custom wooden or double-wall reinforced cartons.',
          aAr: 'يتم تغليف كل وحدة زجاجية منفوخة على حدة بطبقات حماية رغوية وصناديق مقواة لضمان السلامة أثناء النقل.',
        },
        {
          qEn: 'Delivery Zones & Lead Times',
          qAr: 'نطاقات التوصيل ومواعيد التسليم',
          aEn: 'Cairo & Giza in-stock items ship in 3–7 business days. Alexandria, North Coast (Sahel), and Red Sea shipments are scheduled via dedicated fragile transit.',
          aAr: 'تصل الطلبات الجاهزة داخل القاهرة والجيزة خلال ٣–٧ أيام عمل، ويتم جدولة شحن الإسكندرية والساحل والبحر الأحمر عبر نقل مخصص.',
        },
      ],
    },
    returns: {
      titleEn: 'Returns, Inspection & Custom Commissions',
      titleAr: 'سياسة الاستبدال والفحص والطلبات الخاصة',
      sections: [
        {
          qEn: 'Inspection on Delivery',
          qAr: 'الفحص عند الاستلام',
          aEn: 'Clients are encouraged to inspect blown glass components upon courier arrival. Any transit damage documented on delivery is replaced promptly by the atelier.',
          aAr: 'يرجى فحص القطع الزجاجية عند الاستلام، وفي حال وجود أي تلف أثناء النقل يتم استبدال القطعة فوراً من الأتيليه.',
        },
        {
          qEn: 'Made-to-Order & Bespoke Pieces',
          qAr: 'القطع المصنوعة حسب الطلب',
          aEn: 'Custom dimensions and bespoke color palettes begin artisan production once a quotation is approved and are non-returnable unless defective.',
          aAr: 'تبدأ ورش التصنيع تنفيذ القطع المخصصة بعد اعتماد عرض السعر ولا تخضع للاسترجاع إلا في حالة وجود عيب تصنيع.',
        },
      ],
    },
    privacy: {
      titleEn: 'Privacy Policy & Terms of Service',
      titleAr: 'سياسة الخصوصية وشروط الاستخدام',
      sections: [
        {
          qEn: 'Data & Delivery Privacy',
          qAr: 'حماية البيانات وخصوصية التوصيل',
          aEn: 'Your phone number, delivery address, and project briefs are stored strictly in owner-protected records and used solely to fulfill orders and quotations.',
          aAr: 'تُحفظ أرقام الهواتف وعناوين التوصيل وملفات المشاريع في سجلات مؤمنة ولا تُستخدم إلا لتنفيذ الطلبات وعروض الأسعار.',
        },
        {
          qEn: 'Payment & Gateway Security',
          qAr: 'أمان المدفوعات',
          aEn: 'Beit El Saad never stores raw card credentials. Online card gateways (when enabled) process strictly through certified merchant endpoints.',
          aAr: 'لا تحتفظ المنصة بأي بيانات بطاقات بنكية، وتتم عمليات الدفع عند تفعيلها عبر بوابات الدفع المعتمدة فقط.',
        },
      ],
    },
  };

  const docData = contentMap[kind] || contentMap.faq;

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-8 py-12 space-y-10">
      <h1 className="font-display text-4xl font-medium text-[#1C1917] dark:text-[#F5EFE6] border-b border-[#E4DDD0] dark:border-[#342D27] pb-6">
        {isAr ? docData.titleAr : docData.titleEn}
      </h1>
      <Accordion
        defaultOpenId="sec-0"
        items={docData.sections.map((sec, idx) => ({
          id: `sec-${idx}`,
          title: isAr ? sec.qAr : sec.qEn,
          content: isAr ? sec.aAr : sec.aEn,
        }))}
      />
    </main>
  );
}

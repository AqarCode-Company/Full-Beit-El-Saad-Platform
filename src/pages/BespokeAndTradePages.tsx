import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Upload } from 'lucide-react';
import { LightingSizingCalculator } from '../components/LightingSizingCalculator';
import { ResilientImage } from '../components/ResilientImage';
import { Button } from '../components/ui/Button';
import { DatePicker } from '../components/ui/DatePicker';
import { Dropdown } from '../components/ui/Dropdown';
import { InputField, TextareaField } from '../components/ui/Field';
import { useStore } from '../context/StoreContext';
import { BRAND_IMAGES } from '../data/seedCatalog';
import { ApiError, submitBespokeRequest, submitTradeInquiry } from '../lib/api';
import { b2bSchema, bespokeSchema, type B2BProjectType } from '../types/commerce';

export function BespokePage() {
  const {
    locale,
    t,
    navigate,
    showToast,
    bespokePrefill,
    setBespokePrefill,
    deliveryDetails,
  } = useStore();
  const isAr = locale === 'ar';

  const [requesterName, setRequesterName] = useState('');
  const [requesterEmail, setRequesterEmail] = useState('');
  const [requesterPhone, setRequesterPhone] = useState(deliveryDetails.phone || '');
  const [productType, setProductType] = useState('Tiered Blown-Glass Chandelier');
  const [desiredDimensions, setDesiredDimensions] = useState('');
  const [materialPreference, setMaterialPreference] = useState('Recycled Blown Glass & Aged Brass');
  const [colorFinish, setColorFinish] = useState('Warm Amber & Olive');
  const [quantity, setQuantity] = useState(1);
  const [budgetBand, setBudgetBand] = useState('EGP 15,000 – 35,000');
  const [targetDeliveryDate, setTargetDeliveryDate] = useState('');
  const [projectBrief, setProjectBrief] = useState('');
  const [referenceFileName, setReferenceFileName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState('');

  useEffect(() => {
    if (!bespokePrefill) return;
    if (bespokePrefill.productType) setProductType(bespokePrefill.productType);
    if (bespokePrefill.desiredDimensions) setDesiredDimensions(bespokePrefill.desiredDimensions);
    if (bespokePrefill.materialPreference) setMaterialPreference(bespokePrefill.materialPreference);
    if (bespokePrefill.colorFinish) setColorFinish(bespokePrefill.colorFinish);
    if (bespokePrefill.projectBrief) setProjectBrief(bespokePrefill.projectBrief);
    setBespokePrefill(null);
  }, [bespokePrefill, setBespokePrefill]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = bespokeSchema.safeParse({
      requesterName,
      requesterPhone,
      productType,
      desiredDimensions,
      materialPreference,
      colorFinish,
      quantity,
      budgetBand,
      targetDeliveryDate,
      projectBrief,
      referenceFileName,
    });

    if (!parsed.success) {
      showToast(
        isAr ? 'يرجى استكمال الحقول المطلوبة بشكل صحيح' : 'Please check all required brief fields',
        'error',
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(requesterEmail.trim())) {
      showToast(isAr ? 'يرجى إدخال بريد إلكتروني صحيح' : 'Add a valid email address', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitBespokeRequest({
        name: parsed.data.requesterName,
        email: requesterEmail.trim(),
        phone: parsed.data.requesterPhone,
        productType: parsed.data.productType,
        desiredDimensions: parsed.data.desiredDimensions,
        materialPreference: parsed.data.materialPreference,
        colorFinish: parsed.data.colorFinish,
        quantity: parsed.data.quantity,
        budgetBand: parsed.data.budgetBand,
        targetDeliveryDate: parsed.data.targetDeliveryDate,
        projectBrief: parsed.data.projectBrief,
        referenceFileName: parsed.data.referenceFileName,
      });
      setSubmittedCode(result.reference);
      showToast(t.bespoke.successTitle, 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError
          ? err.message
          : isAr
            ? 'تعذر إرسال الطلب، يرجى المحاولة مرة أخرى'
            : 'The brief could not be sent. Please try again.',
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 space-y-6"
        >
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A5B25] dark:text-[#D48C46]">
            {isAr ? 'تصميم حسب الطلب' : 'Bespoke Commissions'}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
            {t.bespoke.title}
          </h1>
          <p className="text-base text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
            {t.bespoke.subtitle}
          </p>
          <div className="aspect-[4/3] rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] overflow-hidden">
            <ResilientImage
              src={BRAND_IMAGES.nagafChandelier}
              alt={t.bespoke.title}
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-xs text-[#57534E] dark:text-[#B8AFA4] rounded-xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-4">
            {isAr
              ? 'شاركنا مقاسات المساحة أو صورة مرجعية، وسيعود إليك فريق الأتيليه بعرض سعر ومدة تجهيز.'
              : 'Share your space dimensions or a reference image and the atelier team replies with a quote and lead time.'}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 sm:p-10 shadow-sm"
        >
          {submittedCode ? (
            <div className="py-10 space-y-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#15803D] dark:text-[#4ADE80]">
                {isAr ? 'تم التسجيل' : 'Brief Logged'}
              </p>
              <h2 className="font-display text-3xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                {t.bespoke.successTitle}
              </h2>
              <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
                {isAr ? 'كود المتابعة:' : 'Tracking Reference:'}{' '}
                <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                  {submittedCode}
                </span>
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button onClick={() => navigate('/account')}>
                  {isAr ? 'متابعة الطلب في حسابي' : 'Track in Client Portal'}
                </Button>
                <Button variant="secondary" onClick={() => setSubmittedCode('')}>
                  {isAr ? 'إرسال طلب آخر' : 'Submit Another Brief'}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6] border-b border-[#E4DDD0] dark:border-[#342D27] pb-4">
                {t.bespoke.formTitle}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  required
                  label={isAr ? 'الاسم الكامل *' : 'Full Name *'}
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                />
                <InputField
                  required
                  label={isAr ? 'رقم الهاتف / واتساب *' : 'Phone / WhatsApp *'}
                  value={requesterPhone}
                  onChange={(e) => setRequesterPhone(e.target.value)}
                  placeholder="+20 1..."
                  className="font-mono-tabular"
                />
              </div>

              <InputField
                required
                type="email"
                label={isAr ? 'البريد الإلكتروني *' : 'Email *'}
                value={requesterEmail}
                onChange={(e) => setRequesterEmail(e.target.value)}
                placeholder="you@example.com"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#57534E] dark:text-[#B8AFA4] mb-1.5">
                    {isAr ? 'نوع وحدة الإضاءة' : 'Lighting Type'}
                  </label>
                  <Dropdown
                    value={productType}
                    onChange={setProductType}
                    ariaLabel={isAr ? 'نوع وحدة الإضاءة' : 'Lighting Type'}
                    options={[
                      {
                        value: 'Tiered Blown-Glass Chandelier',
                        label: 'Tiered Blown-Glass Chandelier (Nagaf)',
                      },
                      { value: 'Coastal Pendant Cluster', label: 'Coastal Pendant Cluster' },
                      {
                        value: 'Hammered Brass Wall Sconces',
                        label: 'Hammered Brass Wall Sconces',
                      },
                      {
                        value: 'Double-Height Staircase Cascade',
                        label: 'Double-Height Staircase Cascade',
                      },
                      {
                        value: 'Custom Decorative Glassware',
                        label: 'Custom Decorative Glassware',
                      },
                      { value: 'Chandeliers', label: 'Chandeliers' },
                      { value: 'Pendant Lighting', label: 'Pendant Lighting' },
                      { value: 'Wall Lighting', label: 'Wall Lighting' },
                      { value: 'Bespoke Installations', label: 'Bespoke Installations' },
                    ]}
                  />
                </div>
                <InputField
                  label={isAr ? 'الأبعاد المطلوبة (سم)' : 'Desired Dimensions (cm)'}
                  value={desiredDimensions}
                  onChange={(e) => setDesiredDimensions(e.target.value)}
                  placeholder="e.g. Dia 110 x Drop 140 cm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label={isAr ? 'تفضيلات الخامات' : 'Material Preference'}
                  value={materialPreference}
                  onChange={(e) => setMaterialPreference(e.target.value)}
                />
                <InputField
                  label={isAr ? 'ألوان الزجاج وتشطيب النحاس' : 'Glass Tint & Brass Finish'}
                  value={colorFinish}
                  onChange={(e) => setColorFinish(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InputField
                  type="number"
                  min={1}
                  max={500}
                  label={isAr ? 'الكمية' : 'Quantity'}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="font-mono-tabular"
                />
                <InputField
                  label={isAr ? 'الميزانية التقديرية' : 'Indicative Budget'}
                  value={budgetBand}
                  onChange={(e) => setBudgetBand(e.target.value)}
                />
                <DatePicker
                  label={isAr ? 'تاريخ التسليم المطلوب' : 'Target Delivery'}
                  value={targetDeliveryDate}
                  onChange={setTargetDeliveryDate}
                  align="end"
                />
              </div>

              <div>
                <label className="block text-xs text-[#57534E] dark:text-[#B8AFA4] mb-1.5">
                  {isAr
                    ? 'ملف مرجعي أو رسم تخطيطي (اختياري)'
                    : 'Reference Sketch / Moodboard File (Optional)'}
                </label>
                <label className="flex items-center gap-3 rounded-xl border border-dashed border-[#E4DDD0] dark:border-[#342D27] bg-[#FAF7F2] dark:bg-[#1D1815] px-4 py-3 text-sm text-[#57534E] dark:text-[#B8AFA4] cursor-pointer hover:border-[#9A5B25] dark:hover:border-[#D48C46] transition-colors">
                  <Upload className="w-4 h-4 text-[#9A5B25] dark:text-[#D48C46] shrink-0" />
                  <span className="truncate">
                    {referenceFileName ||
                      (isAr
                        ? 'اختر صورة أو ملف PDF مرجعي'
                        : 'Attach room photo or CAD sketch name')}
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf,.dwg"
                    className="hidden"
                    onChange={(e) => setReferenceFileName(e.target.files?.[0]?.name || '')}
                  />
                </label>
              </div>

              <TextareaField
                required
                rows={4}
                label={isAr ? 'وصف المساحة والتفاصيل المطلوبة *' : 'Space & Lighting Brief *'}
                value={projectBrief}
                onChange={(e) => setProjectBrief(e.target.value)}
                placeholder={
                  isAr
                    ? 'اذكر ارتفاع السقف، طابع الغرفة، وأي تفاصيل إضافية...'
                    : 'Describe ceiling height, dining/stairwell context, and lighting warmth...'
                }
              />

              <Button type="submit" size="lg" disabled={submitting} className="w-full">
                {submitting ? '...' : t.bespoke.submitCta}
              </Button>
            </form>
          )}
        </motion.div>
      </div>

      {/* Atelier Chandelier Sizing & Drop Calculator */}
      <LightingSizingCalculator
        onApplyDimensions={({ dimensionsCm, productType: suggestedType, note }) => {
          setDesiredDimensions(dimensionsCm);
          setProductType(suggestedType);
          setProjectBrief((prev) => (prev.trim() ? `${prev.trim()}\n${note}` : note));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </main>
  );
}

export function TradePage() {
  const { locale, t, navigate, showToast } = useStore();
  const isAr = locale === 'ar';

  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [projectType, setProjectType] = useState<B2BProjectType>('hotel_resort');
  const [location, setLocation] = useState('');
  const [estimatedUnits, setEstimatedUnits] = useState(12);
  const [timeline, setTimeline] = useState('Q2 2027 Handover');
  const [scopeSummary, setScopeSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = b2bSchema.safeParse({
      companyName,
      contactName,
      contactPhone,
      projectType,
      location,
      estimatedUnits,
      timeline,
      scopeSummary,
    });

    if (!parsed.success) {
      showToast(
        isAr ? 'يرجى استكمال بيانات المشروع بشكل صحيح' : 'Please complete all project inquiry fields',
        'error',
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      showToast(isAr ? 'يرجى إدخال بريد إلكتروني صحيح' : 'Add a valid email address', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitTradeInquiry({
        companyName: parsed.data.companyName,
        name: parsed.data.contactName,
        email: contactEmail.trim(),
        phone: parsed.data.contactPhone,
        projectType: parsed.data.projectType,
        location: parsed.data.location,
        estimatedUnits: parsed.data.estimatedUnits,
        timeline: parsed.data.timeline,
        scopeSummary: parsed.data.scopeSummary,
      });
      setSubmittedCode(result.reference);
      showToast(
        isAr ? 'تم استلام طلب المشروع التجاري' : 'Trade inquiry registered with our Cairo studio',
        'success',
      );
    } catch (err) {
      showToast(
        err instanceof ApiError
          ? err.message
          : isAr
            ? 'تعذر إرسال الطلب، يرجى المحاولة مرة أخرى'
            : 'The inquiry could not be sent. Please try again.',
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[#2D5D5C] dark:text-[#4C918F] font-medium">
            {isAr ? 'الضيافة والمعماريون' : 'Trade & Hospitality Division'}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
            {t.trade.title}
          </h1>
          <p className="text-base text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
            {t.trade.subtitle}
          </p>
        </div>
        <div className="lg:col-span-6 aspect-[16/9] rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] overflow-hidden">
          <ResilientImage
            src={BRAND_IMAGES.hospitalityLounge}
            alt={t.trade.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {t.trade.sectors.map((sec, idx) => (
          <motion.div
            key={sec.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 space-y-2"
          >
            <h2 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
              {sec.title}
            </h2>
            <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
              {sec.detail}
            </p>
          </motion.div>
        ))}
      </div>

      <section className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 sm:p-10 max-w-4xl shadow-sm">
        {submittedCode ? (
          <div className="py-8 space-y-4">
            <h2 className="font-display text-3xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
              {isAr ? 'تم تسجيل طلب المشروع بنجاح' : 'Commercial Inquiry Logged'}
            </h2>
            <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
              {isAr ? 'رقم المرجع:' : 'Inquiry Code:'}{' '}
              <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                {submittedCode}
              </span>
            </p>
            <Button onClick={() => navigate('/account')}>
              {isAr ? 'متابعة حالة العرض' : 'Track Quotation Status'}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <h2 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6] border-b border-[#E4DDD0] dark:border-[#342D27] pb-4">
              {t.trade.formTitle}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                required
                label={isAr ? 'اسم الشركة / المكتب الهندسي *' : 'Firm / Hotel / Company Name *'}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
              <InputField
                required
                label={isAr ? 'اسم المسؤول *' : 'Primary Contact Name *'}
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <InputField
                required
                label={isAr ? 'الهاتف *' : 'Contact Phone *'}
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="font-mono-tabular"
              />
              <InputField
                required
                type="email"
                label={isAr ? 'البريد الإلكتروني *' : 'Contact Email *'}
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="you@company.com"
              />
              <div>
                <label className="block text-xs text-[#57534E] dark:text-[#B8AFA4] mb-1.5">
                  {isAr ? 'قطاع المشروع' : 'Project Sector'}
                </label>
                <Dropdown<B2BProjectType>
                  value={projectType}
                  onChange={setProjectType}
                  ariaLabel={isAr ? 'قطاع المشروع' : 'Project Sector'}
                  options={[
                    { value: 'hotel_resort', label: 'Hotel / Coastal Resort' },
                    { value: 'interior_design_firm', label: 'Interior Design / Architect Firm' },
                    { value: 'restaurant_cafe', label: 'Restaurant / Café' },
                    { value: 'residential_development', label: 'Residential Compound' },
                    { value: 'commercial_office', label: 'Commercial / Cultural Space' },
                  ]}
                />
              </div>
              <InputField
                type="number"
                min={1}
                max={5000}
                label={isAr ? 'عدد الوحدات التقديري' : 'Estimated Units'}
                value={estimatedUnits}
                onChange={(e) => setEstimatedUnits(Math.max(1, Number(e.target.value) || 1))}
                className="font-mono-tabular"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label={isAr ? 'موقع المشروع (القاهرة، الساحل، البحر الأحمر...)' : 'Project Location'}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="North Coast / Cairo / Red Sea / GCC"
              />
              <InputField
                label={isAr ? 'الجدول الزمني للتسليم' : 'Project Timeline'}
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
              />
            </div>

            <TextareaField
              required
              rows={4}
              label={isAr ? 'نطاق العمل والتفاصيل *' : 'Lighting Scope & Fixture Breakdown *'}
              value={scopeSummary}
              onChange={(e) => setScopeSummary(e.target.value)}
              placeholder={
                isAr
                  ? 'حدد الغرف أو المساحات المطلوب إضاءتها والكميات...'
                  : 'Outline lobby, guestrooms, F&B pendants, or custom cluster schedules...'
              }
            />

            <Button type="submit" size="lg" disabled={submitting}>
              {submitting ? '...' : t.trade.submitCta}
            </Button>
          </form>
        )}
      </section>
    </main>
  );
}

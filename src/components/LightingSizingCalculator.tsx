import { useMemo, useState } from 'react';
import { Ruler, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Button } from './ui/Button';
import { RangeSlider } from './ui/RangeSlider';

type SpaceContext = 'dining' | 'living' | 'stairwell' | 'bedroom';

export function LightingSizingCalculator({
  onApplyDimensions,
}: {
  onApplyDimensions?: (summary: {
    dimensionsCm: string;
    productType: string;
    note: string;
  }) => void;
}) {
  const { locale, navigate, setBespokePrefill, showToast } = useStore();
  const isAr = locale === 'ar';

  const [space, setSpace] = useState<SpaceContext>('dining');
  const [roomWidthM, setRoomWidthM] = useState(4.2);
  const [roomLengthM, setRoomLengthM] = useState(5.0);
  const [tableWidthCm, setTableWidthCm] = useState(110);
  const [ceilingHeightM, setCeilingHeightM] = useState(3.1);

  const calc = useMemo(() => {
    const baseDiamCm =
      space === 'dining'
        ? Math.round(Math.max(45, Math.min(180, tableWidthCm * 0.6)))
        : Math.round(Math.max(45, Math.min(200, (roomWidthM + roomLengthM) * 8.3)));

    const maxDiamCm = Math.round(baseDiamCm * 1.15);
    const minDiamCm = Math.round(baseDiamCm * 0.88);

    const clearanceCm = space === 'dining' ? 78 : space === 'stairwell' ? 235 : 215;
    const totalHeightCm = Math.round(ceilingHeightM * 100);
    const availableDropCm =
      space === 'dining'
        ? Math.max(45, Math.min(160, totalHeightCm - 75 - clearanceCm))
        : Math.max(40, totalHeightCm - clearanceCm);

    const dropFromCm = Math.max(35, Math.round(availableDropCm * 0.65));
    const dropToCm = Math.max(dropFromCm + 15, availableDropCm);

    const areaSqm = roomWidthM * roomLengthM;
    const lightPoints =
      space === 'stairwell'
        ? Math.max(7, Math.round(areaSqm * 0.6))
        : Math.max(3, Math.round(baseDiamCm / 18));

    return {
      minDiamCm,
      maxDiamCm,
      dropFromCm,
      dropToCm,
      lightPoints,
      suggestedType:
        space === 'stairwell'
          ? 'Double-Height Staircase Cascade'
          : space === 'dining'
            ? 'Coastal Pendant Cluster'
            : 'Tiered Blown-Glass Chandelier',
    };
  }, [space, roomWidthM, roomLengthM, tableWidthCm, ceilingHeightM]);

  const handleApply = () => {
    const dimensionsText = `Dia ${calc.minDiamCm}–${calc.maxDiamCm} cm × Drop ${calc.dropFromCm}–${calc.dropToCm} cm`;
    const noteText = isAr
      ? `حساب الأبعاد: مساحة ${roomWidthM}×${roomLengthM}م، ارتفاع السقف ${ceilingHeightM}م، مقترح ${calc.lightPoints} نقاط إضاءة دافئة 2700K.`
      : `Sizing guide output: ${roomWidthM}×${roomLengthM}m room, ${ceilingHeightM}m ceiling, suggested ${calc.lightPoints} warm 2700K light points.`;

    if (onApplyDimensions) {
      onApplyDimensions({
        dimensionsCm: dimensionsText,
        productType: calc.suggestedType,
        note: noteText,
      });
    } else {
      setBespokePrefill({
        desiredDimensions: dimensionsText,
        productType: calc.suggestedType,
        projectBrief: noteText,
      });
      navigate('/bespoke');
    }

    showToast(
      isAr ? 'تم تطبيق المقاسات المقترحة على طلبك' : 'Calculated dimensions applied to brief',
      'success',
    );
  };

  return (
    <section className="rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-5 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4DDD0] dark:border-[#342D27] pb-4">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.16em] text-[#9A5B25] dark:text-[#D48C46] inline-flex items-center gap-1.5">
            <Ruler className="w-3.5 h-3.5" />
            <span>{isAr ? 'حاسبة المقاسات والارتفاع' : 'Atelier Sizing & Drop Calculator'}</span>
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
            {isAr ? 'تحديد القطر وارتفاع التعليق المناسبين لمساحتك' : 'Find Your Ideal Chandelier Diameter & Drop'}
          </h2>
        </div>
      </div>

      {/* Space Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {(
          [
            ['dining', isAr ? 'طاولة طعام' : 'Dining Table'],
            ['living', isAr ? 'غرفة معيشة' : 'Living Room'],
            ['stairwell', isAr ? 'سلم مزدوج' : 'Double Stairwell'],
            ['bedroom', isAr ? 'غرفة نوم' : 'Bedroom'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSpace(id)}
            className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              space === id
                ? 'bg-[#1C1917] dark:bg-[#D48C46] text-[#FAF7F2] dark:text-[#14110F] border-[#1C1917] dark:border-[#D48C46]'
                : 'bg-white dark:bg-[#25201C] text-[#1C1917] dark:text-[#F5EFE6] border-[#E4DDD0] dark:border-[#342D27] hover:border-[#9A5B25] dark:hover:border-[#D48C46]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Inputs + Live Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {space === 'dining' ? (
            <div className="sm:col-span-2 rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-4">
              <RangeSlider
                min={75}
                max={160}
                step={5}
                value={tableWidthCm}
                onChange={setTableWidthCm}
                label={isAr ? 'عرض طاولة الطعام' : 'Dining Table Width'}
                valueDisplay={`${tableWidthCm} cm`}
              />
            </div>
          ) : (
            <>
              <div className="rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-4">
                <RangeSlider
                  min={2.5}
                  max={10}
                  step={0.1}
                  value={roomWidthM}
                  onChange={setRoomWidthM}
                  label={isAr ? 'عرض الغرفة' : 'Room Width'}
                  valueDisplay={`${roomWidthM.toFixed(1)} m`}
                />
              </div>

              <div className="rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-4">
                <RangeSlider
                  min={2.5}
                  max={12}
                  step={0.1}
                  value={roomLengthM}
                  onChange={setRoomLengthM}
                  label={isAr ? 'طول الغرفة' : 'Room Length'}
                  valueDisplay={`${roomLengthM.toFixed(1)} m`}
                />
              </div>
            </>
          )}

          <div className="sm:col-span-2 rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-4">
            <RangeSlider
              min={2.6}
              max={6.8}
              step={0.1}
              value={ceilingHeightM}
              onChange={setCeilingHeightM}
              label={isAr ? 'ارتفاع السقف' : 'Ceiling Height'}
              valueDisplay={`${ceilingHeightM.toFixed(1)} m`}
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-4">
          <p className="text-xs uppercase tracking-[0.14em] text-[#57534E] dark:text-[#B8AFA4]">
            {isAr ? 'التوصية المعمارية' : 'Recommended Atelier Proportions'}
          </p>
          <dl className="space-y-3 text-sm divide-y divide-[#E4DDD0] dark:divide-[#342D27]">
            <div className="flex justify-between gap-2 pt-1">
              <dt className="text-[#57534E] dark:text-[#B8AFA4]">
                {isAr ? 'القطر المقترح' : 'Ideal Diameter'}
              </dt>
              <dd className="font-mono-tabular font-semibold text-[#9A5B25] dark:text-[#D48C46]">
                {calc.minDiamCm} – {calc.maxDiamCm} cm
              </dd>
            </div>
            <div className="flex justify-between gap-2 pt-3">
              <dt className="text-[#57534E] dark:text-[#B8AFA4]">
                {isAr ? 'ارتفاع التعليق' : 'Hanging Drop'}
              </dt>
              <dd className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                {calc.dropFromCm} – {calc.dropToCm} cm
              </dd>
            </div>
            <div className="flex justify-between gap-2 pt-3">
              <dt className="text-[#57534E] dark:text-[#B8AFA4]">
                {isAr ? 'نقاط الإضاءة المقترحة' : 'Warm Light Points'}
              </dt>
              <dd className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                {calc.lightPoints} × 2700K LED
              </dd>
            </div>
          </dl>

          <Button variant="accent" size="md" onClick={handleApply} className="w-full">
            <Sparkles className="w-4 h-4" />
            <span>
              {isAr ? 'تطبيق المقاسات على طلب التفصيل' : 'Apply Dimensions to Bespoke Brief'}
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}

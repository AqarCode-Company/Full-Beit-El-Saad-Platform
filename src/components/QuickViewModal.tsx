import { useEffect, useState } from 'react';
import { ArrowRight, Box, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { supportsLuminaireAR } from './ar/arSupport';
import { ResilientImage } from './ResilientImage';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { QuantityStepper } from './ui/QuantityStepper';

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    setArViewerProduct,
    locale,
    formatMoney,
    addToCart,
    navigate,
    t,
  } = useStore();
  const [selectedFinish, setSelectedFinish] = useState('');
  const [quantity, setQuantity] = useState(1);
  const isAr = locale === 'ar';

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedFinish(quickViewProduct.finishes[0] || 'Standard Atelier Finish');
      setQuantity(1);
    }
  }, [quickViewProduct]);

  const title = quickViewProduct
    ? isAr
      ? quickViewProduct.nameAr
      : quickViewProduct.nameEn
    : '';
  const desc = quickViewProduct
    ? isAr
      ? quickViewProduct.descriptionAr
      : quickViewProduct.descriptionEn
    : '';

  return (
    <Modal
      open={Boolean(quickViewProduct)}
      onClose={() => setQuickViewProduct(null)}
      maxWidthClass="max-w-3xl"
    >
      {quickViewProduct && (
        <div className="relative p-5 sm:p-7">
          <button
            type="button"
            onClick={() => setQuickViewProduct(null)}
            aria-label={isAr ? 'إغلاق المعاينة' : 'Close quick view'}
            className="absolute top-4 end-4 p-2 rounded-xl bg-[#F2ECE1] dark:bg-[#25201C] text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] transition-colors cursor-pointer z-10"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-6 aspect-[4/3] rounded-xl bg-[#F2ECE1] dark:bg-[#14110F] overflow-hidden">
              <ResilientImage
                src={quickViewProduct.imageUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-6 space-y-4 pe-4">
              <div className="space-y-1.5">
                <p className="text-xs uppercase tracking-[0.14em] text-[#57534E] dark:text-[#B8AFA4]">
                  {quickViewProduct.category} · {quickViewProduct.sku}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                  {title}
                </h2>
                <p className="text-lg font-mono-tabular font-semibold text-[#9A5B25] dark:text-[#D48C46]">
                  {quickViewProduct.priceEgp > 0
                    ? formatMoney(quickViewProduct.priceEgp)
                    : t.product.quoteOnRequest}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed line-clamp-3">
                {desc}
              </p>

              <div className="space-y-2">
                <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                  {t.product.selectFinish}
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.finishes.map((fin) => (
                    <button
                      key={fin}
                      type="button"
                      onClick={() => setSelectedFinish(fin)}
                      className={`px-3 py-1.5 rounded-xl text-xs border transition-colors cursor-pointer ${
                        selectedFinish === fin
                          ? 'bg-[#1C1917] dark:bg-[#D48C46] text-[#FAF7F2] dark:text-[#14110F] border-[#1C1917] dark:border-[#D48C46]'
                          : 'bg-[#FAF7F2] dark:bg-[#1D1815] text-[#1C1917] dark:text-[#F5EFE6] border-[#E4DDD0] dark:border-[#342D27]'
                      }`}
                    >
                      {fin}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-xs text-[#57534E] dark:text-[#B8AFA4] pt-1 space-y-1">
                <p>
                  <span className="font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                    {t.product.dimensions}:
                  </span>{' '}
                  {quickViewProduct.dimensionsCm}
                </p>
                <p>
                  <span className="font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                    {t.product.leadTime}:
                  </span>{' '}
                  {quickViewProduct.leadTimeDays} {t.product.days}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {quickViewProduct.purchaseMode !== 'quote_only' && (
                  <>
                    <QuantityStepper
                      size="sm"
                      min={1}
                      max={25}
                      value={quantity}
                      onChange={setQuantity}
                    />
                    <Button
                      className="flex-1"
                      onClick={() => {
                        addToCart({
                          productId: quickViewProduct.id,
                          sku: quickViewProduct.sku,
                          slug: quickViewProduct.slug,
                          nameEn: quickViewProduct.nameEn,
                          nameAr: quickViewProduct.nameAr,
                          finish: selectedFinish || quickViewProduct.finishes[0] || 'Standard Finish',
                          priceEgp: quickViewProduct.priceEgp,
                          quantity,
                          imageUrl: quickViewProduct.imageUrl,
                          fragilePacking: quickViewProduct.fragilePacking,
                          leadTimeDays: quickViewProduct.leadTimeDays,
                        });
                        setQuickViewProduct(null);
                      }}
                    >
                      {t.shop.addToBag}
                    </Button>
                  </>
                )}

                <Button
                  variant="secondary"
                  onClick={() => {
                    const slug = quickViewProduct.slug;
                    setQuickViewProduct(null);
                    navigate(`/products/${slug}`);
                  }}
                >
                  <span>{t.shop.viewDetails}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Button>

                {supportsLuminaireAR(quickViewProduct) && (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      const target = quickViewProduct;
                      setQuickViewProduct(null);
                      setArViewerProduct(target);
                    }}
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>{isAr ? 'معاينة 3D / AR' : '3D / AR Room'}</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

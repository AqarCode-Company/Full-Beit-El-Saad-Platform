import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Box,
  Heart,
  Ruler,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
  ZoomIn,
} from 'lucide-react';
import { supportsLuminaireAR } from '../components/ar/arSupport';
import { LightingSizingCalculator } from '../components/LightingSizingCalculator';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { Accordion } from '../components/ui/Accordion';
import { Button } from '../components/ui/Button';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { ProductDetailSkeleton } from '../components/ui/Skeleton';
import { useStore } from '../context/StoreContext';

export function ProductDetailPage({ slug }: { slug: string }) {
  const {
    products,
    catalogLoading,
    locale,
    t,
    formatMoney,
    navigate,
    addToCart,
    wishlistIds,
    toggleWishlist,
    setBespokePrefill,
    setArViewerProduct,
    showToast,
  } = useStore();
  const isAr = locale === 'ar';

  const exactMatch = products.find((p) => p.slug === slug);
  const product = exactMatch || products[0];
  const [selectedFinish, setSelectedFinish] = useState(
    () => product?.finishes[0] || 'Standard Atelier Finish',
  );
  const [quantity, setQuantity] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [warmGlow, setWarmGlow] = useState(false);
  const [showSizingGuide, setShowSizingGuide] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedFinish(product.finishes[0] || 'Standard Atelier Finish');
      setQuantity(1);
      setZoomed(false);
    }
  }, [product]);

  if (catalogLoading && !exactMatch) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-20 text-center space-y-4">
        <p className="text-[#57534E] dark:text-[#B8AFA4]">Product not found.</p>
        <Button onClick={() => navigate('/shop')}>{t.product.backToShop}</Button>
      </main>
    );
  }

  const title = isAr ? product.nameAr : product.nameEn;
  const description = isAr ? product.descriptionAr : product.descriptionEn;
  const materials = isAr ? product.materialsAr : product.materialsEn;
  const saved = wishlistIds.includes(product.id);
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);

  const handleCustomizePiece = () => {
    setBespokePrefill({
      productType: product.category,
      materialPreference: materials,
      colorFinish: selectedFinish,
      desiredDimensions: product.dimensionsCm,
      projectBrief: isAr
        ? `طلب تخصيص مستوحى من القطعة "${product.nameAr}" (${product.sku}) بتشطيب ${selectedFinish}.`
        : `Custom commission based on "${product.nameEn}" (${product.sku}) in ${selectedFinish}.`,
    });
    navigate('/bespoke');
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast(isAr ? 'تم نسخ رابط القطعة' : 'Piece link copied to clipboard', 'success');
    } catch {
      showToast(isAr ? 'انسخ الرابط من شريط المتصفح' : 'Copy link from your address bar', 'neutral');
    }
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10 space-y-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-2 text-sm text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.product.backToShop}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {supportsLuminaireAR(product) && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setArViewerProduct(product)}
            >
              <Box className="w-3.5 h-3.5" />
              <span>{isAr ? 'معاينة 3D / AR في الغرفة' : '3D / AR Room Preview'}</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSizingGuide((s) => !s)}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>{isAr ? 'حاسبة المقاسات' : 'Sizing Guide'}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => void handleShare()}>
            <Share2 className="w-3.5 h-3.5" />
            <span>{isAr ? 'مشاركة' : 'Share'}</span>
          </Button>
        </div>
      </div>

      {/* Sticky Gallery + Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-3">
          <div
            onClick={() => setZoomed((z) => !z)}
            className="relative aspect-[4/3] rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] overflow-hidden cursor-zoom-in"
          >
            <ResilientImage
              src={product.imageUrl}
              alt={title}
              priority
              className={`w-full h-full object-cover transition-all duration-500 ${
                zoomed ? 'scale-125 cursor-zoom-out' : 'scale-100'
              } ${warmGlow ? 'brightness-95 contrast-110 saturate-125' : ''}`}
            />
            {warmGlow && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,184,92,0.34),rgba(20,17,15,0.45)_75%)] transition-opacity duration-300"
              />
            )}

            <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setWarmGlow((w) => !w);
                }}
                className={`pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                  warmGlow
                    ? 'bg-[#D48C46] border-[#D48C46] text-[#14110F] font-medium'
                    : 'bg-[#FAF7F2]/90 dark:bg-[#1D1815]/90 border-[#E4DDD0] dark:border-[#342D27] text-[#1C1917] dark:text-[#F5EFE6]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>
                  {warmGlow
                    ? isAr
                      ? 'إضاءة مسائية دافئة ٢٧٠٠ كلفن'
                      : '2700K Evening Glow'
                    : isAr
                      ? 'معاينة ضوء النهار'
                      : 'Daylight View'}
                </span>
              </button>

              <div className="pointer-events-auto flex items-center gap-2">
                {supportsLuminaireAR(product) && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setArViewerProduct(product);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1C1917]/90 dark:bg-[#D48C46] border border-[#1C1917] dark:border-[#D48C46] text-xs font-medium text-[#FAF7F2] dark:text-[#14110F] hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>{isAr ? 'معاينة في غرفتك (AR)' : 'View in Your Room (3D/AR)'}</span>
                  </button>
                )}

                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF7F2]/90 dark:bg-[#1D1815]/90 border border-[#E4DDD0] dark:border-[#342D27] text-xs text-[#1C1917] dark:text-[#F5EFE6]">
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>{zoomed ? '1.25×' : 'Zoom'}</span>
                </span>
              </div>
            </div>
          </div>
          <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">{product.imageStatusLabel}</p>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-[#E4DDD0] dark:border-[#342D27] pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#57534E] dark:text-[#B8AFA4]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{product.sku}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
              {title}
            </h1>
            <p className="text-xl font-mono-tabular font-medium text-[#9A5B25] dark:text-[#D48C46] pt-1">
              {product.priceEgp > 0 ? formatMoney(product.priceEgp) : t.product.quoteOnRequest}
            </p>
          </div>

          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">{description}</p>

          {product.isIndicativePrice && (
            <p className="text-xs text-[#57534E] dark:text-[#B8AFA4] rounded-xl bg-[#F2ECE1] dark:bg-[#1D1815] p-3.5 border border-[#E4DDD0] dark:border-[#342D27]">
              {t.product.indicativeDisclaimer}
            </p>
          )}

          {/* Finish selector */}
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-[0.12em] text-[#57534E] dark:text-[#B8AFA4]">
              {t.product.selectFinish}
            </label>
            <div className="flex flex-wrap gap-2">
              {product.finishes.map((fin) => (
                <button
                  key={fin}
                  type="button"
                  onClick={() => setSelectedFinish(fin)}
                  className={`px-3.5 py-2 rounded-xl text-xs border transition-colors cursor-pointer ${
                    selectedFinish === fin
                      ? 'bg-[#1C1917] dark:bg-[#D48C46] text-[#FAF7F2] dark:text-[#14110F] border-[#1C1917] dark:border-[#D48C46]'
                      : 'bg-[#FAF7F2] dark:bg-[#1D1815] text-[#1C1917] dark:text-[#F5EFE6] border-[#E4DDD0] dark:border-[#342D27] hover:border-[#9A5B25] dark:hover:border-[#D48C46]'
                  }`}
                >
                  {fin}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity Stepper & Actions */}
          <div className="space-y-3 pt-2">
            {product.purchaseMode !== 'quote_only' && (
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-[0.12em] text-[#57534E] dark:text-[#B8AFA4]">
                  {t.product.quantity}
                </span>
                <QuantityStepper value={quantity} onChange={setQuantity} min={1} max={25} />
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              {product.purchaseMode !== 'quote_only' && (
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={() =>
                    addToCart({
                      productId: product.id,
                      sku: product.sku,
                      slug: product.slug,
                      nameEn: product.nameEn,
                      nameAr: product.nameAr,
                      finish: selectedFinish,
                      priceEgp: product.priceEgp,
                      quantity,
                      imageUrl: product.imageUrl,
                      fragilePacking: product.fragilePacking,
                      leadTimeDays: product.leadTimeDays,
                    })
                  }
                >
                  {t.shop.addToBag}
                </Button>
              )}

              <Button
                variant="secondary"
                size="lg"
                className="flex-1"
                onClick={handleCustomizePiece}
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAr ? 'تخصيص المقاس واللون' : 'Customize Piece'}</span>
              </Button>

              <Button
                variant="icon"
                aria-label={saved ? t.product.savedFavorite : t.product.saveFavorite}
                onClick={() => void toggleWishlist(product.id)}
              >
                <Heart
                  className={`w-4 h-4 ${
                    saved ? 'fill-[#9A5B25] dark:fill-[#D48C46] text-[#9A5B25] dark:text-[#D48C46]' : ''
                  }`}
                />
              </Button>
            </div>
          </div>

          {/* Technical Specifications Table */}
          <dl className="divide-y divide-[#E4DDD0] dark:divide-[#342D27] border-t border-[#E4DDD0] dark:border-[#342D27] text-sm pt-2">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E] dark:text-[#B8AFA4]">{t.product.materials}</dt>
              <dd className="text-[#1C1917] dark:text-[#F5EFE6] text-end">{materials}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E] dark:text-[#B8AFA4]">{t.product.dimensions}</dt>
              <dd className="text-[#1C1917] dark:text-[#F5EFE6] font-mono-tabular text-end">
                {product.dimensionsCm}
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E] dark:text-[#B8AFA4]">{t.product.lightSources}</dt>
              <dd className="text-[#1C1917] dark:text-[#F5EFE6] text-end">
                {product.lightSources}
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E] dark:text-[#B8AFA4]">{t.product.bulbType}</dt>
              <dd className="text-[#1C1917] dark:text-[#F5EFE6] text-end">{product.bulbType}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E] dark:text-[#B8AFA4]">{t.product.leadTime}</dt>
              <dd className="text-[#1C1917] dark:text-[#F5EFE6] font-mono-tabular text-end">
                {product.leadTimeDays} {t.product.days}
              </dd>
            </div>
          </dl>

          {product.fragilePacking && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FAF7F2] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] text-xs text-[#57534E] dark:text-[#B8AFA4]">
              <ShieldCheck className="w-4 h-4 text-[#2D5D5C] dark:text-[#4C918F] shrink-0 mt-0.5" />
              <span>{t.product.fragileNote}</span>
            </div>
          )}

          {/* Care & Delivery Accordion */}
          <Accordion
            variant="divided"
            defaultOpenId="care"
            items={[
              { id: 'care', title: t.product.careTitle, content: t.product.careBody },
              { id: 'delivery', title: t.product.deliveryTitle, content: t.product.deliveryBody },
            ]}
          />
        </div>
      </div>

      {/* Expandable Sizing Guide */}
      <AnimatePresence>
        {showSizingGuide && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <LightingSizingCalculator />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Related Pieces */}
      <section className="pt-12 border-t border-[#E4DDD0] dark:border-[#342D27] space-y-8">
        <h2 className="font-display text-3xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
          {t.product.relatedTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {related.map((item, idx) => (
            <ProductCard key={item.id} product={item} index={idx} />
          ))}
        </div>
      </section>
    </main>
  );
}

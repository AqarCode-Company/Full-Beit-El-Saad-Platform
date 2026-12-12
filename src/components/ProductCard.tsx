import { motion } from 'motion/react';
import { Box, Eye, Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/commerce';
import { isSuspendedLuminaire } from './ar/arSupport';
import { ResilientImage } from './ResilientImage';
import { Button } from './ui/Button';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const {
    locale,
    formatMoney,
    navigate,
    addToCart,
    wishlistIds,
    toggleWishlist,
    setQuickViewProduct,
    setArViewerProduct,
    t,
  } = useStore();
  const title = locale === 'ar' ? product.nameAr : product.nameEn;
  const saved = wishlistIds.includes(product.id);

  const availabilityText =
    product.availabilityStatus === 'in_stock'
      ? locale === 'ar'
        ? 'متوفر'
        : 'In Studio'
      : product.availabilityStatus === 'limited_edition'
        ? locale === 'ar'
          ? 'إصدار محدود'
          : 'Limited Run'
        : product.availabilityStatus === 'made_to_order'
          ? locale === 'ar'
            ? 'يصنع حسب الطلب'
            : 'Made to Order'
          : locale === 'ar'
            ? 'تفصيل مخصص'
            : 'Bespoke Only';

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
      className="group rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-3 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:hover:border-[#D48C46]/50"
    >
      <div
        onClick={() => navigate(`/products/${product.slug}`)}
        className="relative aspect-[4/3] rounded-xl bg-[#F2ECE1] dark:bg-[#14110F] overflow-hidden cursor-pointer"
      >
        <ResilientImage
          src={product.imageUrl}
          alt={title}
          fallbackTitle={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 end-3 flex items-center gap-1.5">
          {isSuspendedLuminaire(product) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setArViewerProduct(product);
              }}
              aria-label={locale === 'ar' ? 'معاينة 3D / AR في الغرفة' : '3D / AR Room Preview'}
              title={locale === 'ar' ? 'معاينة الحجم والإضاءة 3D / AR' : '3D / AR Room Scale & Light Preview'}
              className="h-9 px-2.5 rounded-xl bg-[#FAF7F2]/90 dark:bg-[#1D1815]/90 border border-[#E4DDD0] dark:border-[#342D27] inline-flex items-center gap-1 text-[11px] font-medium text-[#1C1917] dark:text-[#F5EFE6] hover:text-[#9A5B25] dark:hover:text-[#D48C46] transition-colors cursor-pointer"
            >
              <Box className="w-3.5 h-3.5" />
              <span>AR</span>
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            aria-label={locale === 'ar' ? 'معاينة سريعة' : 'Quick view'}
            className="w-9 h-9 rounded-xl bg-[#FAF7F2]/90 dark:bg-[#1D1815]/90 border border-[#E4DDD0] dark:border-[#342D27] flex items-center justify-center text-[#1C1917] dark:text-[#F5EFE6] hover:text-[#9A5B25] dark:hover:text-[#D48C46] transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              void toggleWishlist(product.id);
            }}
            aria-label={saved ? t.product.savedFavorite : t.product.saveFavorite}
            className="w-9 h-9 rounded-xl bg-[#FAF7F2]/90 dark:bg-[#1D1815]/90 border border-[#E4DDD0] dark:border-[#342D27] flex items-center justify-center text-[#1C1917] dark:text-[#F5EFE6] hover:text-[#9A5B25] dark:hover:text-[#D48C46] transition-colors cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 ${
                saved ? 'fill-[#9A5B25] dark:fill-[#D48C46] text-[#9A5B25] dark:text-[#D48C46]' : ''
              }`}
            />
          </button>
        </div>
      </div>

      <div className="px-2 pt-4 pb-2 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[#57534E] dark:text-[#B8AFA4]">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{availabilityText}</span>
            {product.isIndicativePrice && (
              <>
                <span aria-hidden="true">·</span>
                <span>{t.shop.indicativeBadge}</span>
              </>
            )}
          </div>

          <h3
            onClick={() => navigate(`/products/${product.slug}`)}
            className="text-base font-semibold text-[#1C1917] dark:text-[#F5EFE6] leading-snug cursor-pointer hover:text-[#9A5B25] dark:hover:text-[#D48C46] transition-colors"
          >
            {title}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E4DDD0]/70 dark:border-[#342D27]">
          <span className="text-[15px] font-mono-tabular font-medium text-[#1C1917] dark:text-[#F5EFE6]">
            {formatMoney(product.priceEgp)}
          </span>

          {product.purchaseMode === 'quote_only' ? (
            <Button variant="secondary" size="sm" onClick={() => navigate('/bespoke')}>
              {t.shop.requestQuote}
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() =>
                addToCart({
                  productId: product.id,
                  sku: product.sku,
                  slug: product.slug,
                  nameEn: product.nameEn,
                  nameAr: product.nameAr,
                  finish: product.finishes[0] || 'Standard Atelier Finish',
                  priceEgp: product.priceEgp,
                  quantity: 1,
                  imageUrl: product.imageUrl,
                  fragilePacking: product.fragilePacking,
                  leadTimeDays: product.leadTimeDays,
                })
              }
            >
              {t.shop.addToBag}
            </Button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

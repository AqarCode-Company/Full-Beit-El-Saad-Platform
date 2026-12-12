import { motion } from 'motion/react';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { CollectionCardSkeleton, ProductCardSkeleton } from '../components/ui/Skeleton';
import { useStore } from '../context/StoreContext';

export function CollectionsPage({ activeSlug }: { activeSlug?: string }) {
  const { collections, products, catalogLoading, locale, navigate } = useStore();
  const activeCollection = activeSlug
    ? collections.find((c) => c.slug === activeSlug)
    : undefined;

  const filteredProducts = activeCollection
    ? products.filter((p) => p.collectionSlug === activeCollection.slug)
    : [];

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-12">
      <div className="space-y-3 border-b border-[#E4DDD0] dark:border-[#342D27] pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[#9A5B25] dark:text-[#D48C46]">
          {locale === 'ar' ? 'المجموعات الحرفية' : 'Atelier Collections'}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
          {activeCollection
            ? locale === 'ar'
              ? activeCollection.titleAr
              : activeCollection.titleEn
            : locale === 'ar'
              ? 'مجموعات بيت السعد'
              : 'Beit El Saad Collections'}
        </h1>
        <p className="text-base text-[#57534E] dark:text-[#B8AFA4] max-w-2xl">
          {activeCollection
            ? locale === 'ar'
              ? activeCollection.subtitleAr
              : activeCollection.subtitleEn
            : locale === 'ar'
              ? 'مجموعات مستلهمة من زجاج القاهرة القديمة وألوان الساحل والنحاس المصري المطروق.'
              : 'Curated lighting and glass families rooted in Old Cairo furnace craft, Mediterranean light, and patinated Egyptian brass.'}
        </p>
      </div>

      {activeCollection ? (
        <div className="space-y-10">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="text-sm text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] underline underline-offset-4 cursor-pointer"
            >
              {locale === 'ar' ? '← عرض كل المجموعات' : '← All Collections'}
            </button>
          </div>
          {catalogLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" aria-busy="true">
              {[1, 2, 3].map((n) => (
                <ProductCardSkeleton key={n} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>
          )}
        </div>
      ) : catalogLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <CollectionCardSkeleton key={n} wide />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {collections.map((col, idx) => {
            const title = locale === 'ar' ? col.titleAr : col.titleEn;
            const subtitle = locale === 'ar' ? col.subtitleAr : col.subtitleEn;
            const count = products.filter((p) => p.collectionSlug === col.slug).length;
            return (
              <motion.article
                key={col.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                onClick={() => navigate(`/collections/${col.slug}`)}
                className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-3.5 overflow-hidden cursor-pointer group hover:border-[#9A5B25] dark:hover:border-[#D48C46] transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="aspect-[16/9] rounded-xl bg-[#F2ECE1] dark:bg-[#14110F] overflow-hidden">
                  <ResilientImage
                    src={col.imageUrl}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="px-2 pt-5 pb-2 space-y-2">
                  <p className="text-xs font-mono-tabular text-[#57534E] dark:text-[#B8AFA4]">
                    {count} {locale === 'ar' ? 'تصاميم' : 'pieces'}
                  </p>
                  <h2 className="font-display text-3xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                    {title}
                  </h2>
                  <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
                    {subtitle}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </main>
  );
}

import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { Button } from '../components/ui/Button';
import { CollectionCardSkeleton, ProductCardSkeleton } from '../components/ui/Skeleton';
import { useStore } from '../context/StoreContext';
import { BRAND_IMAGES } from '../data/seedCatalog';

export function HomePage() {
  const { products, collections, catalogLoading, locale, t, navigate } = useStore();
  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 3);

  return (
    <main>
      {/* 1. Editorial Hero Split */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-8 sm:p-12 flex flex-col justify-between gap-10"
          >
            <div className="space-y-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A5B25] dark:text-[#D48C46] font-medium">
                {t.hero.eyebrow}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-medium text-[#1C1917] dark:text-[#F5EFE6] leading-[1.08]">
                {t.hero.title}
              </h1>
              <p className="text-base text-[#57534E] dark:text-[#B8AFA4] leading-relaxed max-w-md">
                {t.hero.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Button size="lg" onClick={() => navigate('/shop')}>
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Button>
              <Button variant="secondary" size="lg" onClick={() => navigate('/bespoke')}>
                {t.hero.secondaryCta}
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 relative min-h-[380px] lg:min-h-[540px] rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] overflow-hidden"
          >
            <ResilientImage
              src={BRAND_IMAGES.heroAtelier}
              alt={t.hero.title}
              priority
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/80 via-black/35 to-transparent">
              <p className="text-xs text-[#FAF7F2]/90 tracking-wide">{t.hero.caption}</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Featured Lighting Grid + Material Collections */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-14 border-t border-[#E4DDD0] dark:border-[#342D27]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
              {t.sections.featuredTitle}
            </h2>
            <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
              {t.sections.featuredSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6] hover:text-[#9A5B25] dark:hover:text-[#D48C46] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.sections.viewAllShop}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {catalogLoading
            ? [1, 2, 3].map((n) => <ProductCardSkeleton key={n} />)
            : displayProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
        </div>

        {/* Curated Collections Strip */}
        <div className="mt-16 pt-12 border-t border-[#E4DDD0] dark:border-[#342D27]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                {t.sections.collectionsTitle}
              </h3>
              <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] mt-1">
                {t.sections.collectionsSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="text-sm font-medium text-[#9A5B25] dark:text-[#D48C46] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] transition-colors cursor-pointer"
            >
              {t.nav.collections} →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {catalogLoading
              ? [1, 2, 3, 4].map((n) => <CollectionCardSkeleton key={n} />)
              : collections.map((col, idx) => {
                  const title = locale === 'ar' ? col.titleAr : col.titleEn;
                  const subtitle = locale === 'ar' ? col.subtitleAr : col.subtitleEn;
                  return (
                    <motion.button
                      key={col.id}
                      type="button"
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.35, delay: idx * 0.05 }}
                      onClick={() => navigate(`/collections/${col.slug}`)}
                      className="text-start rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-3.5 hover:border-[#9A5B25] dark:hover:border-[#D48C46] transition-all hover:-translate-y-0.5 hover:shadow-md group cursor-pointer"
                    >
                      <div className="aspect-[4/3] rounded-xl bg-[#F2ECE1] dark:bg-[#14110F] overflow-hidden mb-4">
                        <ResilientImage
                          src={col.imageUrl}
                          alt={title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        />
                      </div>
                      <div className="px-1 pb-1">
                        <h4 className="font-display text-xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                          {title}
                        </h4>
                        <p className="text-xs text-[#57534E] dark:text-[#B8AFA4] mt-1 line-clamp-2">
                          {subtitle}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
          </div>
        </div>
      </section>

      {/* 3. Craftsmanship & Founder Story */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-14 border-t border-[#E4DDD0] dark:border-[#342D27]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] overflow-hidden">
            <ResilientImage
              src={BRAND_IMAGES.craftGlassblower}
              alt={t.sections.craftTitle}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
            <div className="space-y-5">
              <p className="text-xs uppercase tracking-[0.2em] text-[#2D5D5C] dark:text-[#4C918F] font-medium">
                {locale === 'ar' ? 'الحرفة المصرية · القاهرة القديمة' : 'Egyptian Craft · Old Cairo'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917] dark:text-[#F5EFE6] leading-tight">
                {t.sections.craftTitle}
              </h2>
              <p className="text-base text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
                {t.sections.craftBody}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 py-6 border-y border-[#E4DDD0] dark:border-[#342D27]">
              {t.sections.craftStats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#57534E] dark:text-[#B8AFA4]">
                    {stat.label}
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-[#1C1917] dark:text-[#F5EFE6] mt-1">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <Button variant="secondary" size="lg" onClick={() => navigate('/about')}>
                <span>{t.sections.craftCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Hospitality & Commercial B2B Showcase */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-14 border-t border-[#E4DDD0] dark:border-[#342D27]">
        <div className="relative rounded-2xl bg-[#1C1917] dark:bg-[#1D1815] text-[#FAF7F2] overflow-hidden border border-[#2E2925] dark:border-[#342D27]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#E7C29E] dark:text-[#D48C46]">
                  {locale === 'ar' ? 'مشاريع الفنادق والعمارة' : 'Hospitality & Trade'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-medium leading-tight">
                  {t.sections.hospitalityTitle}
                </h2>
                <p className="text-sm text-[#D6D3D1] leading-relaxed">
                  {t.sections.hospitalityBody}
                </p>
              </div>
              <div>
                <Button variant="accent" size="lg" onClick={() => navigate('/trade')}>
                  <span>{t.sections.hospitalityCta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Button>
              </div>
            </div>
            <div className="lg:col-span-7 min-h-[300px] lg:min-h-[420px]">
              <ResilientImage
                src={BRAND_IMAGES.hospitalityLounge}
                alt={t.sections.hospitalityTitle}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

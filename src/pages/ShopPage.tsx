import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/ui/Button';
import { Dropdown } from '../components/ui/Dropdown';
import { RangeSlider } from '../components/ui/RangeSlider';
import { useStore } from '../context/StoreContext';

export function ShopPage() {
  const { products, collections, catalogLoading, locale, t } = useStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [collectionSlug, setCollectionSlug] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [maxPrice, setMaxPrice] = useState(25000);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))),
    [products],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (collectionSlug !== 'all' && p.collectionSlug !== collectionSlug) return false;
      if (availability !== 'all' && p.availabilityStatus !== availability) return false;
      if (p.priceEgp > 0 && p.priceEgp > maxPrice) return false;
      if (q) {
        const hay = `${p.nameEn} ${p.nameAr} ${p.sku} ${p.materialsEn} ${p.materialsAr} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => (a.priceEgp || 999999) - (b.priceEgp || 999999));
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.priceEgp - a.priceEgp);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, search, category, collectionSlug, availability, maxPrice, sortBy]);

  const resetAll = () => {
    setSearch('');
    setCategory('all');
    setCollectionSlug('all');
    setAvailability('all');
    setMaxPrice(25000);
    setSortBy('featured');
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-10">
      <div className="space-y-3 border-b border-[#E4DDD0] dark:border-[#342D27] pb-8">
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
          {t.shop.title}
        </h1>
        <p className="text-base text-[#57534E] dark:text-[#B8AFA4] max-w-2xl">{t.shop.subtitle}</p>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-center">
          <div className="sm:col-span-2 lg:col-span-4 relative">
            <Search className="w-4 h-4 text-[#57534E] dark:text-[#B8AFA4] absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.shop.searchPlaceholder}
              className="w-full rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] ps-10 pe-4 py-2.5 text-sm text-[#1C1917] dark:text-[#F5EFE6] placeholder-[#57534E]/70 dark:placeholder-[#B8AFA4]/70 focus:outline-none focus:border-[#9A5B25] dark:focus:border-[#D48C46]"
            />
          </div>

          <div className="lg:col-span-2">
            <Dropdown
              value={category}
              onChange={setCategory}
              ariaLabel="Category Filter"
              options={[
                { value: 'all', label: t.shop.allCategories },
                ...categories.map((cat) => ({ value: cat, label: cat })),
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <Dropdown
              value={collectionSlug}
              onChange={setCollectionSlug}
              ariaLabel="Collection Filter"
              options={[
                { value: 'all', label: t.shop.allCollections },
                ...collections.map((col) => ({
                  value: col.slug,
                  label: locale === 'ar' ? col.titleAr : col.titleEn,
                })),
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <Dropdown
              value={availability}
              onChange={setAvailability}
              ariaLabel="Availability Filter"
              options={[
                { value: 'all', label: t.shop.allAvailability },
                { value: 'in_stock', label: locale === 'ar' ? 'متوفر' : 'In Studio' },
                { value: 'made_to_order', label: locale === 'ar' ? 'حسب الطلب' : 'Made to Order' },
                { value: 'limited_edition', label: locale === 'ar' ? 'إصدار محدود' : 'Limited Run' },
                { value: 'bespoke_only', label: locale === 'ar' ? 'تفصيل مخصص' : 'Bespoke Only' },
              ]}
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
            <Dropdown
              value={sortBy}
              onChange={(v) => setSortBy(v as 'featured' | 'price_asc' | 'price_desc')}
              ariaLabel="Sort Order"
              align="end"
              options={[
                { value: 'featured', label: t.shop.sortFeatured },
                { value: 'price_asc', label: t.shop.sortPriceAsc },
                { value: 'price_desc', label: t.shop.sortPriceDesc },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#E4DDD0] dark:border-[#342D27]">
          <div className="w-full sm:w-72">
            <RangeSlider
              id="price-range"
              min={1500}
              max={25000}
              step={500}
              value={maxPrice}
              onChange={setMaxPrice}
              label={t.shop.maxPriceLabel}
              valueDisplay={`EGP ${maxPrice.toLocaleString('en-US')}`}
            />
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="font-mono-tabular text-[#57534E] dark:text-[#B8AFA4]">
              {filtered.length} {locale === 'ar' ? 'قطعة' : 'pieces'}
            </span>
            <button
              type="button"
              onClick={resetAll}
              className="underline underline-offset-4 text-[#1C1917] dark:text-[#F5EFE6] hover:text-[#9A5B25] dark:hover:text-[#D48C46] cursor-pointer"
            >
              {t.shop.resetFilters}
            </button>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {catalogLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] h-[420px] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-14 text-center space-y-4">
          <p className="text-[#57534E] dark:text-[#B8AFA4]">{t.shop.noResults}</p>
          <Button onClick={resetAll}>{t.shop.resetFilters}</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      )}
    </main>
  );
}

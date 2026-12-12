import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './ResilientImage';
import { Modal } from './ui/Modal';

export function SearchModal() {
  const { searchOpen, setSearchOpen, products, collections, locale, formatMoney, navigate } =
    useStore();
  const [queryText, setQueryText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const isAr = locale === 'ar';

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [setSearchOpen]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQueryText('');
    }
  }, [searchOpen]);

  const matchingProducts = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products.filter((p) => {
      const hay = `${p.nameEn} ${p.nameAr} ${p.sku} ${p.category} ${p.materialsEn} ${p.materialsAr}`.toLowerCase();
      return hay.includes(q);
    });
  }, [products, queryText]);

  const matchingCollections = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return collections;
    return collections.filter((c) => {
      const hay = `${c.titleEn} ${c.titleAr} ${c.subtitleEn} ${c.subtitleAr}`.toLowerCase();
      return hay.includes(q);
    });
  }, [collections, queryText]);

  const quickQueries = isAr
    ? ['ثريا', 'الساحل', 'نحاس', 'زجاج معاد تدويره']
    : ['Chandelier', 'Coastal', 'Brass', 'Recycled Glass'];

  return (
    <Modal
      open={searchOpen}
      onClose={() => setSearchOpen(false)}
      maxWidthClass="max-w-3xl"
    >
      <div className="p-5 sm:p-6 space-y-6">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-[#E4DDD0] dark:border-[#342D27]">
          <Search className="w-5 h-5 text-[#9A5B25] dark:text-[#D48C46] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={
              isAr
                ? 'ابحث عن ثريات، معلقات، خامات أو كود القطعة...'
                : 'Search chandeliers, coastal pendants, materials, or SKU...'
            }
            className="flex-1 bg-transparent text-base sm:text-lg text-[#1C1917] dark:text-[#F5EFE6] placeholder-[#57534E] dark:placeholder-[#B8AFA4] focus:outline-none"
          />
          {queryText && (
            <button
              type="button"
              onClick={() => setQueryText('')}
              className="text-xs text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] px-2 py-1 cursor-pointer"
            >
              {isAr ? 'مسح' : 'Clear'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label={isAr ? 'إغلاق البحث' : 'Close search'}
            className="p-2 rounded-xl bg-[#F2ECE1] dark:bg-[#25201C] text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Query Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#57534E] dark:text-[#B8AFA4] me-1">
            {isAr ? 'بحث سريع:' : 'Quick queries:'}
          </span>
          {quickQueries.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQueryText(term)}
              className="px-3 py-1.5 rounded-xl bg-[#F2ECE1] dark:bg-[#25201C] text-xs font-medium text-[#1C1917] dark:text-[#F5EFE6] hover:bg-[#9A5B25] hover:text-[#FAF7F2] dark:hover:bg-[#D48C46] dark:hover:text-[#14110F] transition-colors cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Results Grid */}
        <div className="inner-scroll max-h-[55vh] overflow-y-auto space-y-6 pe-1">
          {matchingProducts.length === 0 && matchingCollections.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
                {isAr
                  ? 'لم نجد نتائج مطابقة. جرب البحث بكلمة أخرى أو اطلب تصميماً مخصصاً.'
                  : 'No matching lighting pieces found. Try another term or commission a bespoke piece.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate('/bespoke');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#1C1917] dark:bg-[#D48C46] text-[#FAF7F2] dark:text-[#14110F] text-xs font-medium cursor-pointer"
              >
                {isAr ? 'طلب تصميم خاص' : 'Request Bespoke Piece'}
              </button>
            </div>
          ) : (
            <>
              {matchingProducts.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#57534E] dark:text-[#B8AFA4]">
                      {isAr ? 'القطع والإضاءة' : 'Lighting & Glass Pieces'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('/shop');
                      }}
                      className="text-xs text-[#9A5B25] dark:text-[#D48C46] hover:underline cursor-pointer"
                    >
                      {isAr ? 'عرض المتجر بالكامل' : 'Browse full catalog'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {matchingProducts.slice(0, 6).map((prod) => {
                      const title = isAr ? prod.nameAr : prod.nameEn;
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            navigate(`/products/${prod.slug}`);
                          }}
                          className="flex items-center gap-3.5 p-2.5 rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] hover:border-[#9A5B25] dark:hover:border-[#D48C46] text-start transition-colors group cursor-pointer"
                        >
                          <div className="w-16 h-16 rounded-lg bg-[#F2ECE1] dark:bg-[#14110F] overflow-hidden shrink-0">
                            <ResilientImage src={prod.imageUrl} alt={title} />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-xs text-[#57534E] dark:text-[#B8AFA4] truncate">
                              {prod.category} · {prod.sku}
                            </p>
                            <p className="text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6] truncate group-hover:text-[#9A5B25] dark:group-hover:text-[#D48C46]">
                              {title}
                            </p>
                            <p className="text-xs font-mono-tabular text-[#9A5B25] dark:text-[#D48C46]">
                              {formatMoney(prod.priceEgp)}
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#57534E] dark:text-[#B8AFA4] shrink-0 rtl:rotate-180 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {matchingCollections.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-[#E4DDD0] dark:border-[#342D27]">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#57534E] dark:text-[#B8AFA4]">
                    {isAr ? 'المجموعات' : 'Collections'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {matchingCollections.map((col) => (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(`/collections/${col.slug}`);
                        }}
                        className="p-3 rounded-xl bg-[#F2ECE1] dark:bg-[#25201C] text-start hover:bg-[#E4DDD0] dark:hover:bg-[#342D27] transition-colors cursor-pointer"
                      >
                        <p className="text-xs font-medium text-[#1C1917] dark:text-[#F5EFE6] truncate">
                          {isAr ? col.titleAr : col.titleEn}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

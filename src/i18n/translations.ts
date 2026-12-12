import type { Locale } from '../types/commerce';

export const TRANSLATIONS: Record<
  Locale,
  {
    brandName: string;
    nav: {
      shop: string;
      collections: string;
      bespoke: string;
      trade: string;
      story: string;
      bag: string;
      account: string;
      admin: string;
      signIn: string;
      signOut: string;
    };
    hero: {
      eyebrow: string;
      title: string;
      subtitle: string;
      primaryCta: string;
      secondaryCta: string;
      caption: string;
    };
    sections: {
      featuredTitle: string;
      featuredSubtitle: string;
      viewAllShop: string;
      collectionsTitle: string;
      collectionsSubtitle: string;
      craftTitle: string;
      craftBody: string;
      craftStats: { label: string; value: string }[];
      craftCta: string;
      hospitalityTitle: string;
      hospitalityBody: string;
      hospitalityCta: string;
      newsletterTitle: string;
      newsletterBody: string;
      newsletterPlaceholder: string;
      newsletterCta: string;
    };
    shop: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      allCategories: string;
      allCollections: string;
      allAvailability: string;
      sortFeatured: string;
      sortPriceAsc: string;
      sortPriceDesc: string;
      maxPriceLabel: string;
      resetFilters: string;
      noResults: string;
      addToBag: string;
      requestQuote: string;
      viewDetails: string;
      indicativeBadge: string;
    };
    product: {
      backToShop: string;
      selectFinish: string;
      quantity: string;
      materials: string;
      dimensions: string;
      lightSources: string;
      bulbType: string;
      leadTime: string;
      days: string;
      fragileNote: string;
      careTitle: string;
      careBody: string;
      deliveryTitle: string;
      deliveryBody: string;
      saveFavorite: string;
      savedFavorite: string;
      relatedTitle: string;
      quoteOnRequest: string;
      indicativeDisclaimer: string;
    };
    bespoke: {
      title: string;
      subtitle: string;
      formTitle: string;
      submitCta: string;
      signInHint: string;
      successTitle: string;
    };
    trade: {
      title: string;
      subtitle: string;
      formTitle: string;
      submitCta: string;
      sectors: { title: string; detail: string }[];
    };
    cart: {
      title: string;
      empty: string;
      browseCta: string;
      subtotal: string;
      fragileNotice: string;
      checkoutCta: string;
      remove: string;
    };
    checkout: {
      title: string;
      subtitle: string;
      shippingZone: string;
      paymentMethod: string;
      codLabel: string;
      bankLabel: string;
      paymobLabel: string;
      fragileCrateLabel: string;
      freeShippingUnlocked: string;
      placeOrder: string;
      orderConfirmedTitle: string;
    };
    account: {
      title: string;
      signInPrompt: string;
      signInCta: string;
      ordersTab: string;
      bespokeTab: string;
      tradeTab: string;
      wishlistTab: string;
      profileTab: string;
      approveQuote: string;
      cancelOrder: string;
    };
    footer: {
      tagline: string;
      showroomTitle: string;
      exploreTitle: string;
      policiesTitle: string;
      connectTitle: string;
      copyright: string;
    };
  }
> = {
  en: {
    brandName: 'Beit El Saad',
    nav: {
      shop: 'Shop',
      collections: 'Collections',
      bespoke: 'Bespoke',
      trade: 'Trade',
      story: 'Story',
      bag: 'Bag',
      account: 'Account',
      admin: 'Dashboard',
      signIn: 'Sign In',
      signOut: 'Sign Out',
    },
    hero: {
      eyebrow: 'Founded in Cairo · 2015',
      title: 'Hand-Blown Egyptian Light, Crafted for Living Spaces',
      subtitle:
        'Beit El Saad pairs Old Cairo glassblowing, recycled materials, and hand-worked brass to create contemporary chandeliers and sculptural luminaires.',
      primaryCta: 'Explore Lighting',
      secondaryCta: 'Commission Bespoke',
      caption: 'Atelier visual concept · Hand-blown amber & seafoam glass',
    },
    sections: {
      featuredTitle: 'Curated Studio Pieces & Archetypes',
      featuredSubtitle:
        'Indicative lighting archetypes aligned with Beit El Saad craftsmanship. Exact bespoke pricing and dimensions are configured per piece or via Studio Admin.',
      viewAllShop: 'View Full Catalog',
      collectionsTitle: 'Material Collections',
      collectionsSubtitle: 'Four distinct expressions of Egyptian glass, brass, and coastal atmosphere.',
      craftTitle: 'A Love Story With Light, Colour & Old Cairo Glass',
      craftBody:
        'Founded by May El-Ghandour after more than two decades in hospitality supply, Beit El Saad works alongside Old Cairo glassblowers, local youth, and home-based women artisans—giving new form to up to 50% recycled glass and locally sourced materials.',
      craftStats: [
        { label: 'Craft Origin', value: '100% Egyptian Handmade' },
        { label: 'Local & Eco Materials', value: 'Up to 90% Local / 50% Recycled' },
        { label: 'Indicative Price Band', value: 'EGP 1,500 – 25,000+' },
        { label: 'Cairo Showroom', value: 'Heliopolis, Sheraton' },
      ],
      craftCta: 'Read Our Story',
      hospitalityTitle: 'Hospitality, Architects & Trade Projects',
      hospitalityBody:
        'From North Coast boutique resorts to signature Cairo dining rooms, our studio engineers custom lighting clusters, multi-drop stair installations, and bulk trade editions.',
      hospitalityCta: 'Open Trade Inquiry',
      newsletterTitle: 'Atelier Notes & Exhibition Previews',
      newsletterBody:
        'Receive Cairo showroom openings, seasonal blown-glass editions, and hospitality lookbooks.',
      newsletterPlaceholder: 'Enter your email address',
      newsletterCta: 'Subscribe',
    },
    shop: {
      title: 'Lighting & Décor Catalog',
      subtitle:
        'Filter handmade chandeliers, coastal pendants, brass sconces, and custom hospitality editions.',
      searchPlaceholder: 'Search pieces, materials, or SKU...',
      allCategories: 'All Categories',
      allCollections: 'All Collections',
      allAvailability: 'All Availability',
      sortFeatured: 'Featured Order',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      maxPriceLabel: 'Max Indicative Price',
      resetFilters: 'Reset Filters',
      noResults: 'No pieces match your current filters.',
      addToBag: 'Add to Bag',
      requestQuote: 'Request Quote',
      viewDetails: 'Details',
      indicativeBadge: 'Indicative Archetype',
    },
    product: {
      backToShop: 'Back to Catalog',
      selectFinish: 'Select Glass / Metal Finish',
      quantity: 'Quantity',
      materials: 'Materials',
      dimensions: 'Dimensions',
      lightSources: 'Light Sources',
      bulbType: 'Bulb Compatibility',
      leadTime: 'Production Lead Time',
      days: 'days',
      fragileNote:
        'Hand-blown glass piece: ships in reinforced foam & wooden crating with fragile handling protocol.',
      careTitle: 'Care & Glass Maintenance',
      careBody:
        'Dust blown glass gently with a dry microfiber cloth. Avoid ammonia or abrasive cleaners on patinated Egyptian brass.',
      deliveryTitle: 'Delivery & Custom Lead Times',
      deliveryBody:
        'Cairo & Giza courier dispatch within 3–7 days for in-stock items; made-to-order and custom dimensions require 2–5 weeks in our Cairo & El Obour workshops.',
      saveFavorite: 'Save to Wishlist',
      savedFavorite: 'Saved in Wishlist',
      relatedTitle: 'Companion Pieces',
      quoteOnRequest: 'Custom Quote on Request',
      indicativeDisclaimer:
        'Catalog notice: Specifications and prices shown for archetype items are indicative starting references until confirmed by the Beit El Saad studio team.',
    },
    bespoke: {
      title: 'Bespoke Lighting Studio',
      subtitle:
        'Tailor chandelier diameters, drop lengths, glass color palettes, and brass patinas to your exact architectural space.',
      formTitle: 'Submit a Custom Piece Brief',
      submitCta: 'Submit Bespoke Request',
      signInHint: 'Sign in with Google to save, track, and approve your studio quotation online.',
      successTitle: 'Bespoke brief received by our Cairo atelier.',
    },
    trade: {
      title: 'Trade, Architects & Hospitality',
      subtitle:
        'Dedicated commercial procurement, custom CAD-aligned multi-drop clusters, and volume production for hotels, resorts, and interior studios.',
      formTitle: 'Request Commercial & Hospitality Quotation',
      submitCta: 'Send Trade Inquiry',
      sectors: [
        {
          title: 'Hotels & Coastal Resorts',
          detail: 'Weather-considered coastal fixtures and statement lobby cascades across Sahel & Red Sea.',
        },
        {
          title: 'Interior Designers & Architects',
          detail: 'Custom glass tints, canopy diameters, and trade volume scheduling from our El Obour & Old Cairo workshops.',
        },
        {
          title: 'Restaurants & Cultural Venues',
          detail: 'Warm ambient sconce packages and hand-blown table lanterns tailored to hospitality interiors.',
        },
      ],
    },
    cart: {
      title: 'Your Atelier Bag',
      empty: 'Your bag is currently empty.',
      browseCta: 'Explore Lighting',
      subtotal: 'Subtotal',
      fragileNotice: 'Includes fragile blown-glass crating protection at checkout.',
      checkoutCta: 'Proceed to Checkout',
      remove: 'Remove',
    },
    checkout: {
      title: 'Checkout & Fragile Dispatch',
      subtitle: 'Configure Egyptian governorate delivery, fragile glass crating, and payment method.',
      shippingZone: 'Delivery Zone',
      paymentMethod: 'Payment Method',
      codLabel: 'Cash on Delivery (COD — Egypt)',
      bankLabel: 'Direct Bank Transfer / InstaPay Confirmation',
      paymobLabel: 'Online Card / Fawry (Paymob Merchant Config)',
      fragileCrateLabel: 'Reinforced Fragile Glass Crating',
      freeShippingUnlocked: 'Complimentary standard shipping unlocked',
      placeOrder: 'Confirm Order',
      orderConfirmedTitle: 'Order Confirmed & Logged',
    },
    account: {
      title: 'Client Portal & Order Tracking',
      signInPrompt: 'Sign in with Google to view orders, saved pieces, and custom studio quotations.',
      signInCta: 'Continue with Google',
      ordersTab: 'Orders',
      bespokeTab: 'Bespoke Quotes',
      tradeTab: 'Trade Inquiries',
      wishlistTab: 'Wishlist',
      profileTab: 'Delivery Details',
      approveQuote: 'Approve Studio Quote',
      cancelOrder: 'Cancel Pending Order',
    },
    footer: {
      tagline: '100% Egyptian handmade blown-glass lighting & contemporary home décor.',
      showroomTitle: 'Cairo Showroom',
      exploreTitle: 'Explore',
      policiesTitle: 'Client Care & Policies',
      connectTitle: 'Official Channels',
      copyright: '© 2026 Beit El Saad (بيت السعد). All rights reserved.',
    },
  },
  ar: {
    brandName: 'بيت السعد',
    nav: {
      shop: 'المتجر',
      collections: 'المجموعات',
      bespoke: 'التفصيل الخاص',
      trade: 'مشاريع الضيافة',
      story: 'قصتنا',
      bag: 'الحقيبة',
      account: 'حسابي',
      admin: 'لوحة التحكم',
      signIn: 'تسجيل الدخول',
      signOut: 'خروج',
    },
    hero: {
      eyebrow: 'تأسست في القاهرة · ٢٠١٥',
      title: 'إضاءة مصرية منفوخة يدوياً تنسج الدفء في كل مساحة',
      subtitle:
        'تجمع علامة بيت السعد بين فن نفخ الزجاج في القاهرة القديمة والخامات المعاد تدويرها والنحاس المطروق يدوياً لصناعة ثريات ووحدات إضاءة معاصرة.',
      primaryCta: 'استكشف الإضاءة',
      secondaryCta: 'اطلب تصميماً خاصاً',
      caption: 'صورة استوديو استرشادية · زجاج عنبري وفيروزي منفوخ يدوياً',
    },
    sections: {
      featuredTitle: 'مختارات الاستوديو والنماذج الاسترشادية',
      featuredSubtitle:
        'نماذج إضاءة استرشادية تعكس حرفة بيت السعد. يتم تأكيد الأسعار النهائية والأبعاد الدقيقة عبر فريق الاستوديو أو لوحة الإدارة.',
      viewAllShop: 'عرض المتجر بالكامل',
      collectionsTitle: 'مجموعات الخامات',
      collectionsSubtitle: 'أربعة تعبيرات فنية عن الزجاج المصري والنحاس وأجواء الساحل.',
      craftTitle: 'قصة شغف مع الضوء واللون وزجاج القاهرة القديمة',
      craftBody:
        'أسستها مي الغندور بعد أكثر من عشرين عاماً في توريدات الضيافة الفاخرة، لتعمل بيت السعد جنباً إلى جنب مع حرفيي الزجاج في القاهرة القديمة والشباب والسيدات المنتجات من منازلهن باستخدام خامات محلية ومعاد تدويرها.',
      craftStats: [
        { label: 'أصل الصناعة', value: 'صنع يدوي مصري ١٠٠٪' },
        { label: 'الخامات المحلية', value: 'حتى ٩٠٪ محلي / ٥٠٪ معاد تدويره' },
        { label: 'النطاق السعري العام', value: '١,٥٠٠ – ٢٥,٠٠٠+ ج.م' },
        { label: 'معرض القاهرة', value: 'شيراتون، مصر الجديدة' },
      ],
      craftCta: 'اقرأ قصتنا',
      hospitalityTitle: 'مشاريع الفنادق والمصممين والضيافة',
      hospitalityBody:
        'من منتجعات الساحل الشمالي إلى مطاعم وفنادق القاهرة، نصمم وننفذ تركيبات إضاءة معمارية مخصصة وتوريدات مشاريع متكاملة.',
      hospitalityCta: 'إرسال طلب مشروع',
      newsletterTitle: 'أخبار الأتيليه والمعارض',
      newsletterBody:
        'تابع افتتاحات المعرض في القاهرة، الإصدارات الموسمية من الزجاج المنفوخ، ومشاريع الضيافة.',
      newsletterPlaceholder: 'أدخل بريدك الإلكتروني',
      newsletterCta: 'اشترك',
    },
    shop: {
      title: 'كتالوج الإضاءة والديكور',
      subtitle: 'تصفح الثريات اليدوية والمعلقات الساحلية والأباليك النحاسية والتركيبات المخصصة.',
      searchPlaceholder: 'ابحث بالاسم أو الخامة أو الكود...',
      allCategories: 'كل التصنيفات',
      allCollections: 'كل المجموعات',
      allAvailability: 'كل حالات التوفر',
      sortFeatured: 'الترتيب المختار',
      sortPriceAsc: 'السعر: من الأقل للأعلى',
      sortPriceDesc: 'السعر: من الأعلى للأقل',
      maxPriceLabel: 'الحد الأقصى للسعر الاسترشادي',
      resetFilters: 'إعادة تعيين',
      noResults: 'لا توجد قطع مطابقة لخيارات البحث الحالية.',
      addToBag: 'أضف إلى الحقيبة',
      requestQuote: 'اطلب عرض سعر',
      viewDetails: 'التفاصيل',
      indicativeBadge: 'نموذج استرشادي',
    },
    product: {
      backToShop: 'العودة إلى المتجر',
      selectFinish: 'اختر لون الزجاج أو التشطيب',
      quantity: 'الكمية',
      materials: 'الخامات',
      dimensions: 'الأبعاد',
      lightSources: 'نقاط الإضاءة',
      bulbType: 'نوع اللمبات المتوافق',
      leadTime: 'مدة التنفيذ',
      days: 'أيام',
      fragileNote:
        'قطعة زجاجية منفوخة يدوياً: تشحن داخل تغليف خشبي ورغوي مقوى وفق بروتوكول التعامل مع الزجاج الحساس.',
      careTitle: 'العناية بالزجاج والنحاس',
      careBody:
        'ينظف الزجاج المنفوخ بقطعة قماش ناعمة وجافة، مع تجنب المنظفات الكيميائية القوية على النحاس المعتق.',
      deliveryTitle: 'التوصيل ومواعيد التصنيع',
      deliveryBody:
        'التوصيل داخل القاهرة والجيزة خلال ٣–٧ أيام للقطع الجاهزة، بينما تستغرق القطع المصممة حسب الطلب ٢–٥ أسابيع في ورشنا بالقاهرة والعبور.',
      saveFavorite: 'حفظ في المفضلة',
      savedFavorite: 'محفوظة في المفضلة',
      relatedTitle: 'قطع مكملة',
      quoteOnRequest: 'تسعير خاص حسب الطلب',
      indicativeDisclaimer:
        'تنويه الكتالوج: المواصفات والأسعار الموضحة للنماذج الاسترشادية قابلة للتأكيد والتخصيص عبر فريق استوديو بيت السعد.',
    },
    bespoke: {
      title: 'استوديو التصميم الخاص',
      subtitle:
        'خصّص أقطار الثريات وأطوال التعليق وتدرجات ألوان الزجاج وتشطيبات النحاس بما يلائم مساحتك المعمارية.',
      formTitle: 'أرسل مواصفات القطعة المخصصة',
      submitCta: 'إرسال طلب التفصيل',
      signInHint: 'سجل الدخول بحساب جوجل لحفظ طلبك ومتابعة عرض السعر والموافقة عليه إلكترونياً.',
      successTitle: 'تم استلام طلب التفصيل بنجاح في أتيليه القاهرة.',
    },
    trade: {
      title: 'التوريدات التجارية ومشاريع الضيافة',
      subtitle:
        'حلول متكاملة لمصممي الديكور والمعماريين والفنادق والمنتجعات مع إمكانية التصنيع الكمي والتنسيق الهندسي.',
      formTitle: 'طلب عرض سعر للمشاريع التجارية',
      submitCta: 'إرسال استفسار المشروع',
      sectors: [
        {
          title: 'الفنادق والمنتجعات الساحلية',
          detail: 'تركيبات مخصصة للردهات والممرات في الساحل الشمالي والبحر الأحمر.',
        },
        {
          title: 'المعماريون ومصممو الديكور',
          detail: 'مرونة كاملة في ألوان الزجاج وأقطار التعليق وجدولة التسليم من ورش العبور والقاهرة القديمة.',
        },
        {
          title: 'المطاعم والمساحات الثقافية',
          detail: 'باقات أباليك وإضاءة دافئة ومصابيح طاولة منفوخة يدوياً.',
        },
      ],
    },
    cart: {
      title: 'حقيبة المشتريات',
      empty: 'حقيبة المشتريات فارغة حالياً.',
      browseCta: 'تصفح الإضاءة',
      subtotal: 'المجموع الفرعي',
      fragileNotice: 'يشمل إتمام الطلب تجهيز تغليف آمن للزجاج اليدوي.',
      checkoutCta: 'إتمام الطلب',
      remove: 'حذف',
    },
    checkout: {
      title: 'إتمام الطلب والشحن الآمن',
      subtitle: 'اختر محافظة التوصيل داخل مصر وتكلفة التغليف الحساس وطريقة الدفع المناسبة.',
      shippingZone: 'نطاق التوصيل',
      paymentMethod: 'طريقة الدفع',
      codLabel: 'الدفع عند الاستلام (داخل مصر)',
      bankLabel: 'تحويل بنكي مباشر / تأكيد إنستاباي',
      paymobLabel: 'بطاقة بنكية / فوري (بوابة باي موب القابلة للتهيئة)',
      fragileCrateLabel: 'تغليف خشبي ورغوي مقوى للزجاج',
      freeShippingUnlocked: 'تم تفعيل الشحن الأساسي المجاني',
      placeOrder: 'تأكيد الطلب',
      orderConfirmedTitle: 'تم تأكيد وتسجيل طلبك',
    },
    account: {
      title: 'بوابة العميل ومتابعة الطلبات',
      signInPrompt: 'سجل الدخول بحساب جوجل لمتابعة طلباتك والمفضلة وعروض الأسعار المخصصة.',
      signInCta: 'المتابعة عبر جوجل',
      ordersTab: 'الطلبات',
      bespokeTab: 'طلبات التفصيل',
      tradeTab: 'استفسارات المشاريع',
      wishlistTab: 'المفضلة',
      profileTab: 'بيانات التوصيل',
      approveQuote: 'الموافقة على عرض السعر',
      cancelOrder: 'إلغاء الطلب المعلق',
    },
    footer: {
      tagline: 'إضاءة مصرية منفوخة يدوياً وديكورات منزلية معاصرة ١٠٠٪.',
      showroomTitle: 'معرض القاهرة',
      exploreTitle: 'تصفح',
      policiesTitle: 'خدمة العملاء والسياسات',
      connectTitle: 'القنوات الرسمية',
      copyright: '© ٢٠٢٦ بيت السعد (Beit El Saad). جميع الحقوق محفوظة.',
    },
  },
};

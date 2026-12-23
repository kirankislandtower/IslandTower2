export type Locale = 'en' | 'ar';

interface LocalizedText {
  en: string;
  ar: string;
}

export interface Industry {
  slug: string;
  title: LocalizedText;
  headline: LocalizedText;
  image: string;
  overview: LocalizedText;
  capabilities: LocalizedText[];
  relatedProjectSlugs: string[];
}

export interface LocalizedIndustry {
  slug: string;
  title: string;
  headline: string;
  image: string;
  overview: string;
  capabilities: string[];
  relatedProjectSlugs: string[];
}

export function localizeIndustry(industry: Industry, locale: Locale): LocalizedIndustry {
  return {
    slug: industry.slug,
    title: industry.title[locale],
    headline: industry.headline[locale],
    image: industry.image,
    overview: industry.overview[locale],
    capabilities: industry.capabilities.map((c) => c[locale]),
    relatedProjectSlugs: industry.relatedProjectSlugs,
  };
}

export const industries: Industry[] = [
  {
    slug: 'infrastructure',
    title: { en: 'Infrastructure', ar: 'البنية التحتية' },
    headline: { en: 'Chilled water networks under UAE roads', ar: 'شبكات المياه المبردة تحت طرق الإمارات' },
    image: '/images/project-illustrations/shindagha-pipe-trench-shoring.webp',
    overview: {
      en: "In Dubai, Island Tower builds valve chambers, lays chilled water mains and reinstates roads under its RTA approval for district cooling works.",
      ar: "تنفذ جزيرة البرج في دبي غرف الصمامات وخطوط المياه المبردة وتعيد تأهيل الطرق ضمن اعتماد هيئة الطرق والمواصلات لأعمال تبريد المناطق.",
    },
    capabilities: [
      { en: 'RTA-approved excavation, trench shoring and road reinstatement', ar: 'الحفر ودعم الخنادق وإعادة تأهيل الطرق باعتماد هيئة الطرق' },
      { en: 'Valve chamber construction for district cooling networks', ar: 'إنشاء غرف الصمامات لشبكات التبريد المركزي' },
      { en: 'Chilled water mains up to 1,400 mm in diameter', ar: 'خطوط مياه مبردة بأقطار تصل إلى 1400 مم' },
      { en: 'Trial pits and utility detection before digging', ar: 'الحفر الاستكشافية وتحديد المرافق قبل الحفر' },
      { en: 'Work around live networks, traffic and other utilities', ar: 'العمل بجوار الشبكات العاملة وحركة المرور والمرافق الأخرى' },
    ],
    relatedProjectSlugs: ['al-shindagha-corridor-chilled-water', 'jumeirah-village-south-district-cooling', 'dubai-multi-district-chilled-water-network', 'dubai-beachfront-chilled-water-network'],
  },
  {
    slug: 'energy-power',
    title: { en: 'Energy & Power', ar: 'الطاقة والكهرباء' },
    headline: { en: 'Electromechanical works for power facilities', ar: 'أعمال كهروميكانيكية لمنشآت الطاقة' },
    image: '/images/projects/dragonmart-electrical-panel.jpg',
    overview: {
      en: "Island Tower installs switchgear and high-voltage cables for power generation and distribution facilities and tests the systems before handover.",
      ar: "تركّب جزيرة البرج لوحات المفاتيح وكابلات الجهد العالي في منشآت توليد الكهرباء وتوزيعها وتختبر الأنظمة قبل التسليم.",
    },
    capabilities: [
      { en: 'Switchgear installation and high-voltage cabling', ar: 'تركيب لوحات التحكم والكابلات عالية الجهد' },
      { en: 'Substation and power distribution build-out', ar: 'إنشاء المحطات الفرعية وشبكات توزيع الطاقة' },
      { en: 'Renewable-integration and variable-load commissioning', ar: 'تشغيل تجريبي لسيناريوهات الحمل المتغير وتكامل الطاقة المتجددة' },
      { en: 'Documented energization and test procedures', ar: 'إجراءات تغذية كهربائية واختبار موثقة' },
    ],
    relatedProjectSlugs: [],
  },
  {
    slug: 'water-treatment',
    title: { en: 'Water Treatment', ar: 'معالجة المياه' },
    headline: { en: 'Water treatment works at live facilities', ar: 'أعمال معالجة المياه في المنشآت العاملة' },
    image: '/images/site/pump-filtration-room.jpg',
    overview: {
      en: "We build and test new water treatment capacity separately before connecting it to an operating plant in stages.",
      ar: "ننشئ وحدات معالجة المياه الجديدة ونختبرها بشكل مستقل قبل ربطها بالمحطة العاملة على مراحل.",
    },
    capabilities: [
      { en: 'Clarifier basin and filtration line construction', ar: 'إنشاء أحواض الترسيب وخطوط الترشيح' },
      { en: 'Staged tie-ins to live process streams', ar: 'ربط مرحلي بالمسارات التشغيلية النشطة' },
      { en: 'Staged connections to operating treatment plants', ar: 'ربط الوحدات الجديدة بمحطات المعالجة العاملة على مراحل' },
      { en: 'Full process and commissioning documentation', ar: 'توثيق تشغيلي كامل لعمليات التشغيل التجريبي' },
    ],
    relatedProjectSlugs: [],
  },
  {
    slug: 'commercial',
    title: { en: 'Commercial', ar: 'القطاع التجاري' },
    headline: { en: 'District cooling for the UAE\'s commercial landmarks', ar: 'التبريد المركزي لأبرز المعالم التجارية في الإمارات' },
    image: '/images/project-illustrations/mep-corridor-interior.webp',
    overview: {
      en: "For office campuses and mixed-use towers, we coordinate civil works and MEP fit-out with the building structure and the handover schedule.",
      ar: "ننسّق الأعمال المدنية وتجهيز الأنظمة الكهروميكانيكية في مجمعات المكاتب والأبراج متعددة الاستخدامات مع الهيكل الإنشائي وجدول التسليم.",
    },
    capabilities: [
      { en: 'Chilled water network works for Dragon Mart and the Dubai Beachfront Development', ar: 'أعمال شبكة المياه المبردة لدراغون مارت ومشروع دبي بيتش فرونت' },
      { en: 'Structural and civil works to tight finish tolerances', ar: 'أعمال إنشائية ومدنية وفق معايير تشطيب دقيقة' },
      { en: 'Full MEP fit-out for office and retail floors', ar: 'تجهيز كهروميكانيكي كامل للطوابق المكتبية والتجارية' },
      { en: 'Independent quality inspection at every milestone', ar: 'فحص جودة مستقل عند كل مرحلة إنشائية' },
      { en: 'Delivery on compressed handover schedules', ar: 'التسليم ضمن جداول زمنية مضغوطة' },
    ],
    relatedProjectSlugs: ['dubai-beachfront-chilled-water-network', 'dragon-mart-district-cooling'],
  },
  {
    slug: 'residential',
    title: { en: 'Residential', ar: 'القطاع السكني' },
    headline: { en: 'Chilled water networks for whole communities', ar: 'شبكات المياه المبردة لمجتمعات سكنية كاملة' },
    image: '/images/project-illustrations/rebar-formwork-crew.webp',
    overview: {
      en: "We use building information modelling (BIM) to coordinate mechanical and electrical systems floor by floor in residential towers.",
      ar: "نستخدم نمذجة معلومات البناء لتنسيق الأنظمة الميكانيكية والكهربائية في الأبراج السكنية طابقاً بطابق.",
    },
    capabilities: [
      { en: 'MEP works delivered for Vantage Tower, DAMAC', ar: 'أعمال كهروميكانيكية منفذة لبرج فانتاج، داماك' },
      { en: 'Full MEP fit-out for residential towers', ar: 'تجهيز كهروميكانيكي كامل للأبراج السكنية' },
      { en: 'Floor-by-floor BIM coordination', ar: 'تنسيق طابق بطابق عبر نمذجة معلومات البناء' },
      { en: 'Phased handover by zone', ar: 'تسليم على مراحل حسب المنطقة' },
      { en: 'Load profiling for mixed residential-retail use', ar: 'تحديد أحمال التشغيل للاستخدام السكني والتجاري المختلط' },
    ],
    relatedProjectSlugs: ['jumeirah-village-triangle-district-cooling-phase-3', 'jumeirah-village-south-district-cooling', 'vantage-tower-damac-mep-works'],
  },
  {
    slug: 'industrial',
    title: { en: 'Industrial', ar: 'القطاع الصناعي' },
    headline: { en: 'Process piping and MEP for industrial facilities', ar: 'أنابيب العمليات والأعمال الكهروميكانيكية للمنشآت الصناعية' },
    image: '/images/project-illustrations/steel-structure-piping.webp',
    overview: {
      en: "We coordinate process piping and MEP installations at industrial facilities using the site’s hazardous area classifications to plan routes.",
      ar: "ننسّق أعمال أنابيب العمليات والأنظمة الكهروميكانيكية في المنشآت الصناعية ونحدّد المسارات وفق تصنيف المناطق الخطرة في الموقع.",
    },
    capabilities: [
      { en: 'MEP integration for process and hazardous-area facilities', ar: 'تكامل كهروميكانيكي للمنشآت التشغيلية والمناطق الخطرة' },
      { en: 'High-voltage switchgear installation with dedicated HSE oversight', ar: 'تركيب لوحات تحكم عالية الجهد بإشراف سلامة مخصص' },
      { en: 'Design coordination from process-safety documentation', ar: 'تنسيق تصميم استناداً إلى توثيق السلامة التشغيلية' },
      { en: 'Installation planning and site safety documentation', ar: 'تخطيط أعمال التركيب وتوثيق إجراءات السلامة في الموقع' },
    ],
    relatedProjectSlugs: ['green-field-dubai-process-piping'],
  },
  {
    slug: 'aviation',
    title: { en: 'Aviation', ar: 'القطاع الجوي' },
    headline: { en: 'Chilled water for the UAE\'s airports', ar: 'المياه المبردة لمطارات الإمارات' },
    image: '/images/project-illustrations/rooftop-cooling-equipment.webp',
    overview: {
      en: "At operating airports, we schedule civil and MEP work with aviation safety teams. Projects include chilled water networks and fresh air plant rooms.",
      ar: "ننسّق مواعيد الأعمال المدنية والكهروميكانيكية في المطارات العاملة مع فرق سلامة الطيران. وتشمل مشاريعنا شبكات المياه المبردة وغرف محطات الهواء النقي.",
    },
    capabilities: [
      { en: 'Fresh air plant room works delivered for Dubai International Airport Terminal C3', ar: 'أعمال غرفة محطة الهواء النقي لمبنى C3 في مطار دبي الدولي' },
      { en: 'Civil and MEP works near active airside operations', ar: 'أعمال مدنية وكهروميكانيكية بجوار عمليات جوية نشطة' },
      { en: 'Site logistics planned with aviation safety teams', ar: 'تخطيط لوجستيات الموقع بالتعاون مع فرق السلامة الجوية' },
      { en: 'Access and lift scheduling within approved windows', ar: 'جدولة الدخول والرفع ضمن نوافذ زمنية معتمدة' },
      { en: 'Chilled water installation and flushing at Abu Dhabi Airport', ar: 'تركيب وغسل شبكات المياه المبردة في مطار أبوظبي' },
    ],
    relatedProjectSlugs: ['abu-dhabi-airport-chilled-water-network', 'midfield-terminal-abu-dhabi-chilled-water-flushing', 'dubai-airport-terminal-c3-fresh-air-plant'],
  },
  {
    slug: 'oil-gas',
    title: { en: 'Oil & Gas', ar: 'النفط والغاز' },
    headline: { en: 'MEP systems for oil and gas facilities', ar: 'الأنظمة الكهروميكانيكية لمنشآت النفط والغاز' },
    image: '/images/site/scaffolding-piping-install.jpg',
    overview: {
      en: "We plan cable and pipe routes for oil, gas and process facilities using hazardous area drawings before installing and integrating MEP systems.",
      ar: "نخطط لمسارات الكابلات والأنابيب في منشآت النفط والغاز والمعالجة وفق مخططات المناطق الخطرة قبل تركيب الأنظمة الكهروميكانيكية وربطها.",
    },
    capabilities: [
      { en: 'MEP integration for process-safety-classified facilities', ar: 'تكامل كهروميكانيكي للمنشآت المصنّفة وفق السلامة التشغيلية' },
      { en: 'Hazardous-area-led routing and design', ar: 'توجيه وتصميم قائم على تصنيف المناطق الخطرة' },
      { en: 'Compliance verified by third-party inspection', ar: 'التحقق من الامتثال عبر فحص طرف ثالث' },
      { en: 'On-schedule commissioning and operational handover', ar: 'تشغيل وتسليم تشغيلي في الموعد المحدد' },
    ],
    relatedProjectSlugs: [],
  },
];

export function getIndustryBySlug(slug: string): Industry | undefined {
  return industries.find((i) => i.slug === slug);
}

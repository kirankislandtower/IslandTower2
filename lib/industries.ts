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
    headline: { en: 'The networks under the UAE\'s roads', ar: 'الشبكات تحت طرق الإمارات' },
    image: '/images/project-illustrations/shindagha-pipe-trench-shoring.webp',
    overview: {
      en: 'Infrastructure is where our work starts. We excavate, shore and build valve chambers inside Dubai\'s right of way, lay and commission large diameter chilled water mains, and reinstate the road behind us, approved by the RTA and working alongside traffic, other utilities and live networks.',
      ar: 'البنية التحتية هي نقطة انطلاق عملنا. نحفر وندعّم الخنادق ونبني غرف الصمامات ضمن حرم الطرق في دبي، ونمدّد خطوط المياه المبردة كبيرة القطر ونشغّلها، ثم نعيد تأهيل الطريق خلفنا، باعتماد هيئة الطرق والمواصلات وبالتنسيق مع حركة المرور والمرافق الأخرى والشبكات العاملة.',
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
      en: "We deliver electro-mechanical works for power generation and distribution facilities, from switchgear installation and high-voltage cabling through to commissioning — built to the safety and testing standards that energized infrastructure demands.",
      ar: 'ننفذ الأعمال الكهروميكانيكية لمنشآت توليد وتوزيع الطاقة، من تركيب لوحات التحكم والكابلات عالية الجهد وحتى التشغيل التجريبي — وفق معايير السلامة والاختبار التي تتطلبها البنية التحتية المكهربة.',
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
      en: "We expand and upgrade water treatment infrastructure at live facilities that can't go offline — building and testing new capacity in isolation before staged tie-ins to the active process stream.",
      ar: 'نوسّع ونطور البنية التحتية لمعالجة المياه في منشآت تعمل باستمرار ولا يمكن إيقافها — ببناء واختبار السعة الجديدة بشكل منفصل قبل ربطها على مراحل بالمسار التشغيلي النشط.',
    },
    capabilities: [
      { en: 'Clarifier basin and filtration line construction', ar: 'إنشاء أحواض الترسيب وخطوط الترشيح' },
      { en: 'Staged tie-ins to live process streams', ar: 'ربط مرحلي بالمسارات التشغيلية النشطة' },
      { en: 'Capacity expansion with zero unplanned downtime', ar: 'توسعة السعة دون أي توقف غير مخطط له' },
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
      en: 'From corporate campuses to mixed-use towers, we deliver structural, civil, and MEP fit-out work to the tighter finish tolerances and compressed schedules that commercial developments demand.',
      ar: 'من المجمعات المؤسسية إلى الأبراج متعددة الاستخدامات، ننفذ الأعمال الإنشائية والمدنية وأعمال التجهيز الكهروميكانيكي وفق معايير تشطيب دقيقة وجداول زمنية مضغوطة تتطلبها المشاريع التجارية.',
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
      en: 'We handle the full mechanical and electrical scope for residential towers and communities, coordinating floor-by-floor through BIM so occupied floors can hand over while upper levels are still in fit-out.',
      ar: 'نتولى النطاق الكامل للأعمال الميكانيكية والكهربائية للأبراج والمجمعات السكنية، بتنسيق طابق بطابق عبر نمذجة معلومات البناء (BIM) بما يتيح تسليم الطوابق المشغولة بينما لا تزال الطوابق العليا قيد التجهيز.',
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
      en: 'We deliver construction and MEP integration for industrial and process facilities, where hazardous-area classification and safety documentation shape every routing and installation decision from day one.',
      ar: 'ننفذ أعمال الإنشاء والتكامل الكهروميكانيكي للمنشآت الصناعية والتشغيلية، حيث يشكّل تصنيف المناطق الخطرة وتوثيق السلامة كل قرار توجيه وتركيب منذ اليوم الأول.',
    },
    capabilities: [
      { en: 'MEP integration for process and hazardous-area facilities', ar: 'تكامل كهروميكانيكي للمنشآت التشغيلية والمناطق الخطرة' },
      { en: 'High-voltage switchgear installation with dedicated HSE oversight', ar: 'تركيب لوحات تحكم عالية الجهد بإشراف سلامة مخصص' },
      { en: 'Design coordination from process-safety documentation', ar: 'تنسيق تصميم استناداً إلى توثيق السلامة التشغيلية' },
      { en: 'Zero lost-time incident installation programs', ar: 'برامج تركيب دون أي حوادث تعطيل عمل' },
    ],
    relatedProjectSlugs: ['green-field-dubai-process-piping'],
  },
  {
    slug: 'aviation',
    title: { en: 'Aviation', ar: 'القطاع الجوي' },
    headline: { en: 'Chilled water for the UAE\'s airports', ar: 'المياه المبردة لمطارات الإمارات' },
    image: '/images/project-illustrations/rooftop-cooling-equipment.webp',
    overview: {
      en: 'We deliver civil and MEP works adjacent to live airside operations, planning every site access and lift jointly with aviation safety teams so construction moves around approved windows, not the other way around.',
      ar: 'ننفذ الأعمال المدنية والكهروميكانيكية المجاورة للعمليات الجوية النشطة، بتخطيط كل عملية دخول ورفع بالتعاون مع فرق السلامة الجوية بحيث يتكيف الإنشاء مع النوافذ الزمنية المعتمدة وليس العكس.',
    },
    capabilities: [
      { en: 'Fresh air plant room works delivered for Dubai International Airport Terminal C3', ar: 'أعمال غرفة محطة الهواء النقي لمبنى C3 في مطار دبي الدولي' },
      { en: 'Civil and MEP works near active airside operations', ar: 'أعمال مدنية وكهروميكانيكية بجوار عمليات جوية نشطة' },
      { en: 'Site logistics planned with aviation safety teams', ar: 'تخطيط لوجستيات الموقع بالتعاون مع فرق السلامة الجوية' },
      { en: 'Access and lift scheduling within approved windows', ar: 'جدولة الدخول والرفع ضمن نوافذ زمنية معتمدة' },
      { en: 'Zero airside safety incidents across delivery', ar: 'صفر حوادث سلامة جوية طوال فترة التنفيذ' },
    ],
    relatedProjectSlugs: ['abu-dhabi-airport-chilled-water-network', 'midfield-terminal-abu-dhabi-chilled-water-flushing', 'dubai-airport-terminal-c3-fresh-air-plant'],
  },
  {
    slug: 'oil-gas',
    title: { en: 'Oil & Gas', ar: 'النفط والغاز' },
    headline: { en: 'MEP for process-safety facilities', ar: 'أعمال كهروميكانيكية لمنشآت السلامة الصناعية' },
    image: '/images/site/scaffolding-piping-install.jpg',
    overview: {
      en: 'We construct and integrate MEP systems for chemical and process facilities built to strict process-safety requirements, working from hazardous-area documentation from day one rather than retrofitting compliance later.',
      ar: 'ننفذ ونكامل الأنظمة الكهروميكانيكية للمنشآت الكيميائية والتشغيلية المبنية وفق متطلبات سلامة تشغيلية صارمة، بالعمل استناداً إلى توثيق المناطق الخطرة منذ اليوم الأول بدلاً من معالجة الامتثال لاحقاً.',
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

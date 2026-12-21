export type Locale = 'en' | 'ar';

interface LocalizedText {
  en: string;
  ar: string;
}

export interface ProjectIllustration {
  src: string;
  helmet: 'profile' | 'front' | 'tilted';
}

export interface Project {
  slug: string;
  title: LocalizedText;
  location: LocalizedText;
  category: LocalizedText;
  description: LocalizedText;
  image: string;
  illustration?: ProjectIllustration;
  gallery: string[];
  /** core = the major network and infrastructure contracts; other = smaller works */
  tier: 'core' | 'other';
  client?: string;
  consultant?: string;
  contractValue?: LocalizedText;
  scope: LocalizedText;
}

export interface LocalizedProject {
  slug: string;
  title: string;
  location: string;
  category: string;
  categoryKey: string;
  description: string;
  image: string;
  illustration?: ProjectIllustration;
  gallery: string[];
  tier: 'core' | 'other';
  client?: string;
  consultant?: string;
  contractValue?: string;
  scope: string;
}

export function localizeProject(project: Project, locale: Locale): LocalizedProject {
  return {
    slug: project.slug,
    title: project.title[locale],
    location: project.location[locale],
    category: project.category[locale],
    categoryKey: project.category.en,
    description: project.description[locale],
    image: project.image,
    illustration: project.illustration,
    gallery: project.gallery,
    tier: project.tier,
    client: project.client,
    consultant: project.consultant,
    contractValue: project.contractValue?.[locale],
    scope: project.scope[locale],
  };
}

// Sourced from Island Tower's official pre-qualification document
// (major projects executed, with real clients, consultants and contract values).
export const projects: Project[] = [
  {
    slug: 'jumeirah-village-south-district-cooling',
    illustration: { src: '/images/scenes/jumeirah-village-south-district-cooling.webp', helmet: 'front' },
    title: {
      en: 'Jumeirah Village South District Cooling Network',
      ar: 'شبكة التبريد المركزي لقرية جميرا الجنوبية',
    },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'District Cooling', ar: 'التبريد المركزي' },
    description: {
      en: 'Valve chamber construction and large-diameter GRP chilled water pipe installation for one of the largest district cooling contracts in our portfolio.',
      ar: 'إنشاء غرف الصمامات وتركيب أنابيب المياه المبردة من الألياف الزجاجية كبيرة القطر، ضمن أحد أكبر عقود التبريد المركزي في أعمالنا.',
    },
    image: '/images/project-illustrations/underground-pipe-trench.webp',
    gallery: [
      '/images/project-illustrations/rebar-formwork-crew.webp',
    ],
    tier: 'core',
    client: 'Empower',
    consultant: 'DAR Al-Handasah Consultants',
    contractValue: { en: 'AED 45 Million', ar: '45 مليون درهم إماراتي' },
    scope: {
      en: 'Construction of valve chambers, and installation and commissioning of GRP chilled water pipe up to 1,400mm in diameter, for the Jumeirah Village South district cooling network.',
      ar: 'إنشاء غرف الصمامات، وتركيب وتشغيل أنابيب المياه المبردة من الألياف الزجاجية بأقطار تصل إلى 1400 مم، لشبكة التبريد المركزي في قرية جميرا الجنوبية.',
    },
  },
  {
    slug: 'jumeirah-village-triangle-district-cooling-phase-3',
    title: {
      en: 'Jumeirah Village Triangle District Cooling — Phase 3',
      ar: 'التبريد المركزي لقرية جميرا المثلث — المرحلة 3',
    },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'District Cooling', ar: 'التبريد المركزي' },
    description: {
      en: 'Valve chamber construction and 1,200mm chilled water pipe installation for the third phase of the Jumeirah Village Triangle district cooling network.',
      ar: 'إنشاء غرف الصمامات وتركيب أنابيب مياه مبردة بقطر 1200 مم للمرحلة الثالثة من شبكة التبريد المركزي لقرية جميرا المثلث.',
    },
    image: '/images/project-illustrations/jvt-tank-installation.webp',
    gallery: [],
    tier: 'core',
    client: 'Empower',
    consultant: 'Jouzy Consultant Engineers',
    contractValue: { en: 'AED 20 Million', ar: '20 مليون درهم إماراتي' },
    scope: {
      en: 'Construction of valve chambers, and installation and commissioning of 1,200mm chilled water pipe, for phase three of the Jumeirah Village Triangle district cooling project.',
      ar: 'إنشاء غرف الصمامات، وتركيب وتشغيل أنابيب مياه مبردة بقطر 1200 مم، للمرحلة الثالثة من مشروع التبريد المركزي لقرية جميرا المثلث.',
    },
  },
  {
    slug: 'dubai-beachfront-chilled-water-network',
    title: { en: 'Dubai Beachfront Chilled Water Network', ar: 'شبكة المياه المبردة لدبي بيتش فرونت' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'District Cooling', ar: 'التبريد المركزي' },
    description: {
      en: 'Supply, laying, testing, and commissioning of the chilled water network for Emaar\'s Dubai Beachfront development.',
      ar: 'توريد وتمديد واختبار وتشغيل شبكة المياه المبردة لمشروع دبي بيتش فرونت التابع لإعمار.',
    },
    image: '/images/project-illustrations/utility-tunnel-corridor.webp',
    gallery: [],
    tier: 'core',
    client: 'Emaar',
    consultant: 'Allied Consultant Ltd',
    contractValue: { en: 'AED 18.39 Million', ar: '18.39 مليون درهم إماراتي' },
    scope: {
      en: 'Supply, laying, testing, and commissioning of the chilled water network serving the Dubai Beachfront development.',
      ar: 'توريد وتمديد واختبار وتشغيل شبكة المياه المبردة الخاصة بمشروع دبي بيتش فرونت.',
    },
  },
  {
    slug: 'dubai-multi-district-chilled-water-network',
    illustration: { src: '/images/scenes/tecom-a-and-b-tablet-and-site.webp', helmet: 'profile' },
    title: { en: 'DIAC, DLRC, DIFC & Tecom-A Chilled Water Network', ar: 'شبكة المياه المبردة لمدينة دبي الأكاديمية ومجمع دبي للاستثمار السكني ومركز دبي المالي العالمي وتيكوم-A' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'District Cooling', ar: 'التبريد المركزي' },
    description: {
      en: 'Chilled water network installation spanning five major Dubai developments — Dubai International Academic City, Dubai Land Residence Complex, DIFC, Dubai Science Park, and Tecom-A.',
      ar: 'تركيب شبكة مياه مبردة تمتد عبر خمس مناطق تطوير رئيسية في دبي — مدينة دبي الأكاديمية الدولية، ومجمع دبي للاستثمار السكني، ومركز دبي المالي العالمي، وحديقة دبي للعلوم، وتيكوم-A.',
    },
    image: '/images/project-illustrations/difc-trial-pit-excavation.webp',
    gallery: [
      '/images/project-illustrations/weld-inspection-tecom.webp',
      '/images/projects/tecom-mechanical-room.jpg',
      '/images/project-illustrations/hse-safety-briefing-difc.webp',
    ],
    tier: 'core',
    client: 'Empower',
    consultant: 'Khatib & Alami',
    contractValue: { en: 'AED 15 Million', ar: '15 مليون درهم إماراتي' },
    scope: {
      en: 'Supplying, laying, testing, and commissioning chilled water networks across Dubai International Academic City (DIAC), Dubai Land Residence Complex (DLRC), Dubai International Financial Centre (DIFC), Dubai Science Park (DSP), and Tecom-A.',
      ar: 'توريد وتمديد واختبار وتشغيل شبكات المياه المبردة في مدينة دبي الأكاديمية الدولية، ومجمع دبي للاستثمار السكني، ومركز دبي المالي العالمي، وحديقة دبي للعلوم، وتيكوم-A.',
    },
  },
  {
    slug: 'dragon-mart-district-cooling',
    title: { en: 'Dragon Mart District Cooling Project', ar: 'مشروع التبريد المركزي لدراغون مارت' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'District Cooling', ar: 'التبريد المركزي' },
    description: {
      en: 'Construction and upgrade of chilled water piping networks and the semi-permanent cooling plant serving Dragon Mart.',
      ar: 'إنشاء وتطوير شبكات أنابيب المياه المبردة ومحطة التبريد شبه الدائمة الخاصة بدراغون مارت.',
    },
    image: '/images/project-illustrations/large-diameter-pipe-install.webp',
    gallery: [
      '/images/projects/dragonmart-electrical-panel.jpg',
      '/images/projects/dragonmart-corridor-cabling.jpg',
    ],
    tier: 'core',
    client: 'Empower',
    consultant: 'Empower',
    contractValue: { en: 'AED 14.6 Million', ar: '14.6 مليون درهم إماراتي' },
    scope: {
      en: 'Construction, completion, and defects-liability-period maintenance of the chilled water piping networks and upgrade of the existing semi-permanent cooling plant, including dismantling of the legacy air-cooled chiller and primary pumps.',
      ar: 'إنشاء وإتمام وصيانة شبكات أنابيب المياه المبردة خلال فترة ضمان العيوب، وتطوير محطة التبريد شبه الدائمة القائمة، بما في ذلك تفكيك المبرد الهوائي والمضخات الأساسية القديمة.',
    },
  },
  {
    slug: 'cleveland-clinic-abu-dhabi-steam-piping',
    illustration: { src: '/images/scenes/cleveland-clinic-abu-dhabi-steam-piping.webp', helmet: 'profile' },
    title: { en: 'Cleveland Clinic Abu Dhabi — Steam Piping', ar: 'مستشفى كليفلاند كلينك أبوظبي — أعمال أنابيب البخار' },
    location: { en: 'Abu Dhabi, UAE', ar: 'أبوظبي، الإمارات العربية المتحدة' },
    category: { en: 'MEP Engineering', ar: 'الهندسة الكهروميكانيكية' },
    description: {
      en: 'Steam piping installation and commissioning, up to 900mm in diameter, for Cleveland Clinic Abu Dhabi.',
      ar: 'تركيب وتشغيل أنابيب البخار بأقطار تصل إلى 900 مم لمستشفى كليفلاند كلينك أبوظبي.',
    },
    image: '/images/project-illustrations/mep-corridor-interior.webp',
    gallery: [],
    tier: 'core',
    client: 'Mubadala',
    consultant: 'AECOM / JACOBS',
    contractValue: { en: 'AED 5.2 Million', ar: '5.2 مليون درهم إماراتي' },
    scope: {
      en: 'Steam piping installation and commissioning works, up to 900mm in diameter, at Cleveland Clinic Abu Dhabi.',
      ar: 'أعمال تركيب وتشغيل أنابيب البخار بأقطار تصل إلى 900 مم في مستشفى كليفلاند كلينك أبوظبي.',
    },
  },
  {
    slug: 'al-shindagha-corridor-chilled-water',
    illustration: { src: '/images/scenes/al-shindagha-corridor-chilled-water-network.webp', helmet: 'tilted' },
    title: { en: 'Al Shindagha Corridor Chilled Water Network', ar: 'شبكة المياه المبردة لممر الشندغة' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'Infrastructure', ar: 'البنية التحتية' },
    description: {
      en: 'Chilled water network works for the Al Shindagha Corridor double-deck road improvement on Corniche Street, for the RTA.',
      ar: 'أعمال شبكة المياه المبردة لتحسين طريق شارع الكورنيش المزدوج الطوابق ضمن ممر الشندغة، لصالح هيئة الطرق والمواصلات.',
    },
    image: '/images/project-illustrations/rta-shindagha-valve-chamber.webp',
    gallery: [
      '/images/project-illustrations/shindagha-pipe-trench-shoring.webp',
      '/images/projects/shindagha-valve-chamber-formwork.jpg',
    ],
    tier: 'core',
    client: 'RTA',
    consultant: 'Parsons',
    contractValue: { en: 'AED 4 Million', ar: '4 ملايين درهم إماراتي' },
    scope: {
      en: 'Supplying, laying, testing, and commissioning of chilled water network for the R1013/2D improvement of Al Shindagha Corridor Phase 2D, a double-deck road project on Corniche Street.',
      ar: 'توريد وتمديد واختبار وتشغيل شبكة المياه المبردة لمشروع تحسين ممر الشندغة المرحلة 2D، وهو مشروع طريق مزدوج الطوابق على شارع الكورنيش.',
    },
  },
  {
    slug: 'dubai-airport-terminal-c3-fresh-air-plant',
    title: { en: 'Dubai Airport Terminal C3 — Fresh Air Plant Room', ar: 'محطة هواء نقي بمطار دبي — المبنى C3' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'MEP Engineering', ar: 'الهندسة الكهروميكانيكية' },
    description: {
      en: 'Fresh air plant room installation works for Dubai Airport Terminal C3.',
      ar: 'أعمال تركيب غرفة محطة الهواء النقي لمبنى المطار C3 في دبي.',
    },
    image: '/images/project-illustrations/tunnel-piping-run.webp',
    gallery: [],
    tier: 'other',
    client: 'DAAC',
    consultant: 'DAR / ADPi',
    contractValue: { en: 'AED 800,000', ar: '800,000 درهم إماراتي' },
    scope: {
      en: 'Fresh air plant room installation works at Dubai Airport Terminal C3.',
      ar: 'أعمال تركيب غرفة محطة الهواء النقي في مبنى المطار C3 بدبي.',
    },
  },
  {
    slug: 'vantage-tower-damac-mep-works',
    title: { en: 'Vantage Tower — ETS Room & MEP Works', ar: 'برج فانتاج — أعمال غرفة ETS والكهروميكانيك' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'MEP Engineering', ar: 'الهندسة الكهروميكانيكية' },
    description: {
      en: 'ETS room installation and associated chilled water piping works for DAMAC\'s Vantage Tower.',
      ar: 'تركيب غرفة ETS وأعمال أنابيب المياه المبردة المرتبطة بها لبرج فانتاج التابع لداماك.',
    },
    image: '/images/project-illustrations/rooftop-piping-install.webp',
    gallery: [],
    tier: 'other',
    client: 'DAMAC',
    consultant: 'Engineering Consortium',
    contractValue: { en: 'AED 150,000', ar: '150,000 درهم إماراتي' },
    scope: {
      en: 'ETS room installation and related chilled water piping works at Vantage Tower.',
      ar: 'تركيب غرفة ETS وأعمال أنابيب المياه المبردة ذات الصلة في برج فانتاج.',
    },
  },
  {
    slug: 'green-field-dubai-process-piping',
    title: { en: 'Process Piping — Green Field, Dubai', ar: 'أعمال أنابيب العمليات — جرين فيلد، دبي' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'MEP Engineering', ar: 'الهندسة الكهروميكانيكية' },
    description: {
      en: 'Fabrication and installation of industrial process piping, including insulated pipe runs, valve assemblies, and pressure vessels, at the Green Field facility in Dubai.',
      ar: 'تصنيع وتركيب أنابيب العمليات الصناعية، بما يشمل خطوط الأنابيب المعزولة، ومجموعات الصمامات، وأوعية الضغط، في منشأة جرين فيلد بدبي.',
    },
    image: '/images/project-illustrations/green-field-plant-piping.webp',
    gallery: [
      '/images/projects/green-field-piping-insulation.jpg',
      '/images/projects/green-field-storage-tank.jpg',
      '/images/projects/fabrication-piping-skid.jpg',
    ],
    tier: 'other',
    scope: {
      en: 'Fabrication, installation, and testing of industrial process piping systems — including insulated pipework, valve assemblies, and pressure vessels — for the Green Field facility.',
      ar: 'تصنيع وتركيب واختبار أنظمة أنابيب العمليات الصناعية — بما يشمل الأنابيب المعزولة، ومجموعات الصمامات، وأوعية الضغط — لمنشأة جرين فيلد.',
    },
  },
  {
    slug: 'saadiyat-chilled-water-flushing',
    title: { en: 'Chilled Water Flushing — Saadiyat Island', ar: 'غسيل المياه المبردة — جزيرة السعديات' },
    location: { en: 'Abu Dhabi, UAE', ar: 'أبوظبي، الإمارات العربية المتحدة' },
    category: { en: 'Flushing', ar: 'غسيل المياه المبردة' },
    description: {
      en: 'Rooftop chilled water flushing works for a development on Saadiyat Island, Abu Dhabi.',
      ar: 'أعمال غسيل المياه المبردة على سطح مبنى ضمن مشروع تطوير في جزيرة السعديات، أبوظبي.',
    },
    image: '/images/project-illustrations/saadiyat-flushing-equipment.webp',
    gallery: [
      '/images/project-illustrations/saadiyat-pump-skid.webp',
      '/images/projects/saadiyat-chiller-units.jpg',
      '/images/projects/chilled-water-flushing-works.jpg',
    ],
    tier: 'other',
    scope: {
      en: 'Chilled water flushing and treatment works for rooftop plant equipment at a Saadiyat Island development.',
      ar: 'أعمال غسيل ومعالجة المياه المبردة لمعدات المحطة على سطح المبنى في مشروع بجزيرة السعديات.',
    },
  },
  {
    slug: 'chilled-water-pump-replacement-works',
    title: { en: 'Chilled Water Pump Replacement Works', ar: 'أعمال استبدال مضخات المياه المبردة' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'MEP Engineering', ar: 'الهندسة الكهروميكانيكية' },
    description: {
      en: 'Replacement of chilled water pumps and associated insulated piping within an existing plant room.',
      ar: 'استبدال مضخات المياه المبردة وأعمال الأنابيب المعزولة المرتبطة بها داخل غرفة محطة قائمة.',
    },
    image: '/images/project-illustrations/chilled-water-pump-replacement.webp',
    gallery: [],
    tier: 'other',
    scope: {
      en: 'Removal and replacement of chilled water pumps, motors, and associated insulated piping within an operational plant room, minimizing disruption to ongoing building operations.',
      ar: 'إزالة واستبدال مضخات المياه المبردة والمحركات وأعمال الأنابيب المعزولة المرتبطة بها داخل غرفة محطة تشغيلية، مع تقليل التأثير على عمليات المبنى الجارية.',
    },
  },
  {
    slug: 'abu-dhabi-airport-chilled-water-network',
    title: {
      en: 'Abu Dhabi Airport — Chilled Water Network Installation',
      ar: 'مطار أبوظبي — تركيب شبكة المياه المبردة',
    },
    location: { en: 'Abu Dhabi, UAE', ar: 'أبوظبي، الإمارات العربية المتحدة' },
    category: { en: 'District Cooling', ar: 'التبريد المركزي' },
    description: {
      en: 'Chilled water network installation delivered directly for Abu Dhabi Airport over a two-year contract.',
      ar: 'تركيب شبكة المياه المبردة بشكل مباشر لمطار أبوظبي على مدى عقد استمر عامين.',
    },
    image: '/images/project-illustrations/excavation-team-trench.webp',
    gallery: [],
    tier: 'core',
    client: 'Abu Dhabi Airport',
    scope: {
      en: 'Installation and commissioning of the chilled water network (CHWN) serving the airport building, from October 2010 to October 2012.',
      ar: 'تركيب وتشغيل شبكة المياه المبردة الخاصة بمبنى المطار، من أكتوبر 2010 حتى أكتوبر 2012.',
    },
  },
  {
    slug: 'presidential-palace-abu-dhabi-chilled-water',
    title: {
      en: 'Presidential Palace, Abu Dhabi — Chilled Water Network',
      ar: 'القصر الرئاسي، أبوظبي — شبكة المياه المبردة',
    },
    location: { en: 'Abu Dhabi, UAE', ar: 'أبوظبي، الإمارات العربية المتحدة' },
    category: { en: 'District Cooling', ar: 'التبريد المركزي' },
    description: {
      en: 'Chilled water network installation, pipe fabrication, welding, and flushing works delivered for the Presidential Palace in Abu Dhabi across multiple contract phases.',
      ar: 'أعمال تركيب شبكة المياه المبردة وتصنيع الأنابيب واللحام والتنظيف المنفذة للقصر الرئاسي في أبوظبي على مراحل تعاقدية متعددة.',
    },
    image: '/images/project-illustrations/steel-structure-piping.webp',
    gallery: [],
    tier: 'core',
    client: 'Presidential Palace',
    consultant: 'Drake & Scull International',
    scope: {
      en: 'Chilled water network installation (2013), followed by pipe fabrication, welding, and flushing works carried out under the main contractor across later phases.',
      ar: 'تركيب شبكة المياه المبردة (2013)، تلتها أعمال تصنيع الأنابيب واللحام والتنظيف المنفذة تحت إشراف المقاول الرئيسي في مراحل لاحقة.',
    },
  },
  {
    slug: 'midfield-terminal-abu-dhabi-chilled-water-flushing',
    illustration: { src: '/images/scenes/midfield-terminal-chilled-water-flushing.webp', helmet: 'profile' },
    title: {
      en: 'Midfield Terminal, Abu Dhabi — Chilled Water Flushing',
      ar: 'مبنى ميدفيلد الطرفي (مطار زايد الدولي)، أبوظبي — تنظيف مياه التبريد',
    },
    location: { en: 'Abu Dhabi, UAE', ar: 'أبوظبي، الإمارات العربية المتحدة' },
    category: { en: 'Flushing', ar: 'غسيل المياه المبردة' },
    description: {
      en: "Chilled water piping system flushing for the Midfield Terminal Building, now Zayed International Airport, delivered as part of the main contractor's construction team.",
      ar: 'تنظيف شبكة أنابيب المياه المبردة لمبنى ميدفيلد الطرفي، المعروف حالياً بمطار زايد الدولي، ضمن فريق المقاول الرئيسي للمشروع.',
    },
    image: '/images/project-illustrations/rooftop-cooling-equipment.webp',
    gallery: [],
    tier: 'core',
    client: 'TCA JV (Arabtec / CCC / TAV)',
    scope: {
      en: 'Flushing of the chilled water piping system for the Midfield Terminal Building general contract, approved for full compliance with project specifications.',
      ar: 'تنظيف شبكة أنابيب المياه المبردة ضمن عقد مبنى ميدفيلد الطرفي العام، بعد اعتماد المطابقة الكاملة لمواصفات المشروع.',
    },
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

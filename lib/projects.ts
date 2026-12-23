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
      en: "Island Tower built valve chambers for Empower’s district cooling network in Jumeirah Village South, Dubai.",
      ar: "أنشأت جزيرة البرج غرف الصمامات لشبكة تبريد المناطق التابعة لإمباور في جنوب قرية جميرا بدبي.",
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
      en: "We installed and commissioned glass-reinforced plastic (GRP) chilled water pipes up to 1,400 mm in diameter.",
      ar: "ركّبنا وشغّلنا أنابيب مياه مبردة من البلاستيك المقوّى بالألياف الزجاجية بأقطار تصل إلى 1,400 مم.",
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
      en: "Island Tower delivered phase three of Empower’s district cooling pipework in Jumeirah Village Triangle, Dubai.",
      ar: "نفذت جزيرة البرج أعمال الأنابيب للمرحلة الثالثة من مشروع إمباور لتبريد المناطق في مثلث قرية جميرا بدبي.",
    },
    image: '/images/project-illustrations/jvt-tank-installation.webp',
    gallery: [],
    tier: 'core',
    client: 'Empower',
    consultant: 'Jouzy Consultant Engineers',
    contractValue: { en: 'AED 20 Million', ar: '20 مليون درهم إماراتي' },
    scope: {
      en: "Our crews built the valve chambers and installed and commissioned the 1,200 mm chilled water main.",
      ar: "أنشأت فرقنا غرف الصمامات وركّبت وشغّلت خط المياه المبردة بقطر 1,200 مم.",
    },
  },
  {
    slug: 'dubai-beachfront-chilled-water-network',
    title: { en: 'Dubai Beachfront Chilled Water Network', ar: 'شبكة المياه المبردة لدبي بيتش فرونت' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'District Cooling', ar: 'التبريد المركزي' },
    description: {
      en: "Island Tower supplied and laid the chilled water network for Emaar’s Dubai Beachfront development.",
      ar: "ورّدت جزيرة البرج ومدّت شبكة المياه المبردة لمشروع دبي بيتشفرونت التابع لإعمار.",
    },
    image: '/images/project-illustrations/utility-tunnel-corridor.webp',
    gallery: [],
    tier: 'core',
    client: 'Emaar',
    consultant: 'Allied Consultant Ltd',
    contractValue: { en: 'AED 18.39 Million', ar: '18.39 مليون درهم إماراتي' },
    scope: {
      en: "The contract also covered network testing and commissioning, with Allied Consultant Ltd as project consultant.",
      ar: "شمل العقد أيضاً اختبار الشبكة وتشغيلها، وتولت شركة Allied Consultant Ltd الاستشارات للمشروع.",
    },
  },
  {
    slug: 'dubai-multi-district-chilled-water-network',
    illustration: { src: '/images/scenes/tecom-a-and-b-tablet-and-site.webp', helmet: 'profile' },
    title: { en: 'DIAC, DLRC, DIFC & Tecom-A Chilled Water Network', ar: 'شبكة المياه المبردة لمدينة دبي الأكاديمية ومجمع دبي للاستثمار السكني ومركز دبي المالي العالمي وتيكوم-A' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'District Cooling', ar: 'التبريد المركزي' },
    description: {
      en: "Island Tower supplied, installed and commissioned chilled water networks for Empower across five districts in Dubai.",
      ar: "ورّدت جزيرة البرج وركّبت وشغّلت شبكات المياه المبردة لإمباور في خمس مناطق بدبي.",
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
      en: "The work included network testing at Dubai International Academic City, Dubai Land Residence Complex, Dubai International Financial Centre, Dubai Science Park and Tecom-A.",
      ar: "شملت الأعمال اختبار الشبكات في مدينة دبي الأكاديمية العالمية ومجمع دبي لاند السكني ومركز دبي المالي العالمي ومجمع دبي للعلوم وتيكوم أ.",
    },
  },
  {
    slug: 'dragon-mart-district-cooling',
    title: { en: 'Dragon Mart District Cooling Project', ar: 'مشروع التبريد المركزي لدراغون مارت' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'District Cooling', ar: 'التبريد المركزي' },
    description: {
      en: "Island Tower built chilled water pipelines and upgraded the semi-permanent cooling plant serving Dragon Mart in Dubai.",
      ar: "أنشأت جزيرة البرج خطوط المياه المبردة وطوّرت محطة التبريد شبه الدائمة التي تخدم سوق التنين في دبي.",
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
      en: "The team dismantled the existing air-cooled chiller and primary pumps. The contract included network maintenance during the defects liability period.",
      ar: "فكّك الفريق المبرّد الهوائي والمضخات الأولية القائمة. وشمل العقد صيانة الشبكة خلال فترة ضمان العيوب.",
    },
  },
  {
    slug: 'cleveland-clinic-abu-dhabi-steam-piping',
    illustration: { src: '/images/scenes/cleveland-clinic-abu-dhabi-steam-piping.webp', helmet: 'profile' },
    title: { en: 'Cleveland Clinic Abu Dhabi — Steam Piping', ar: 'مستشفى كليفلاند كلينك أبوظبي — أعمال أنابيب البخار' },
    location: { en: 'Abu Dhabi, UAE', ar: 'أبوظبي، الإمارات العربية المتحدة' },
    category: { en: 'MEP Engineering', ar: 'الهندسة الكهروميكانيكية' },
    description: {
      en: "Island Tower installed and commissioned steam piping at Cleveland Clinic Abu Dhabi for Mubadala.",
      ar: "ركّبت جزيرة البرج وشغّلت أنابيب البخار في كليفلاند كلينك أبوظبي لصالح مبادلة.",
    },
    image: '/images/project-illustrations/mep-corridor-interior.webp',
    gallery: [],
    tier: 'core',
    client: 'Mubadala',
    consultant: 'AECOM / JACOBS',
    contractValue: { en: 'AED 5.2 Million', ar: '5.2 مليون درهم إماراتي' },
    scope: {
      en: "The installation included pipes up to 900 mm in diameter. AECOM and Jacobs were the project consultants.",
      ar: "وصل قطر الأنابيب إلى 900 مم، وتولت شركتا إيكوم وجاكوبس الاستشارات للمشروع.",
    },
  },
  {
    slug: 'al-shindagha-corridor-chilled-water',
    illustration: { src: '/images/scenes/al-shindagha-corridor-chilled-water-network.webp', helmet: 'tilted' },
    title: { en: 'Al Shindagha Corridor Chilled Water Network', ar: 'شبكة المياه المبردة لممر الشندغة' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'Infrastructure', ar: 'البنية التحتية' },
    description: {
      en: "Island Tower delivered the chilled water network for the RTA’s Al Shindagha Corridor Phase 2D road improvements in Dubai.",
      ar: "نفذت جزيرة البرج شبكة المياه المبردة لهيئة الطرق والمواصلات ضمن المرحلة الثانية «د» من تطوير محور الشندغة بدبي.",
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
      en: "The R1013/2D package covered supply, pipe laying, testing and commissioning along the double-deck road on Corniche Street.",
      ar: "شملت الحزمة R1013/2D توريد الأنابيب ومدّها واختبار الشبكة وتشغيلها على امتداد الطريق ذي المستويين في شارع الكورنيش.",
    },
  },
  {
    slug: 'dubai-airport-terminal-c3-fresh-air-plant',
    title: { en: 'Dubai Airport Terminal C3 — Fresh Air Plant Room', ar: 'محطة هواء نقي بمطار دبي — المبنى C3' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'MEP Engineering', ar: 'الهندسة الكهروميكانيكية' },
    description: {
      en: "Island Tower carried out the fresh air plant room installation at Dubai Airport Terminal C3.",
      ar: "نفذت جزيرة البرج أعمال تركيب غرفة محطة الهواء النقي في مبنى C3 بمطار دبي.",
    },
    image: '/images/project-illustrations/tunnel-piping-run.webp',
    gallery: [],
    tier: 'other',
    client: 'DAAC',
    consultant: 'DAR / ADPi',
    contractValue: { en: 'AED 800,000', ar: '800,000 درهم إماراتي' },
    scope: {
      en: "DAAC was the client for the AED 800,000 package, with DAR and ADPi as consultants.",
      ar: "بلغت قيمة العقد مع DAAC نحو 800 ألف درهم، وتولت DAR وADPi الاستشارات للمشروع.",
    },
  },
  {
    slug: 'vantage-tower-damac-mep-works',
    title: { en: 'Vantage Tower — ETS Room & MEP Works', ar: 'برج فانتاج — أعمال غرفة ETS والكهروميكانيك' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'MEP Engineering', ar: 'الهندسة الكهروميكانيكية' },
    description: {
      en: "Island Tower installed the energy transfer station (ETS) room for DAMAC’s Vantage Tower in Dubai.",
      ar: "ركّبت جزيرة البرج غرفة محطة نقل الطاقة في برج فانتاج التابع لداماك في دبي.",
    },
    image: '/images/project-illustrations/rooftop-piping-install.webp',
    gallery: [],
    tier: 'other',
    client: 'DAMAC',
    consultant: 'Engineering Consortium',
    contractValue: { en: 'AED 150,000', ar: '150,000 درهم إماراتي' },
    scope: {
      en: "Our scope included the chilled water pipes connecting the station to the building’s cooling system.",
      ar: "شملت الأعمال أنابيب المياه المبردة التي تصل المحطة بنظام تبريد المبنى.",
    },
  },
  {
    slug: 'green-field-dubai-process-piping',
    title: { en: 'Process Piping — Green Field, Dubai', ar: 'أعمال أنابيب العمليات — جرين فيلد، دبي' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'MEP Engineering', ar: 'الهندسة الكهروميكانيكية' },
    description: {
      en: "Island Tower fabricated, installed and tested industrial process piping at the Green Field facility in Dubai.",
      ar: "صنعت جزيرة البرج وركّبت واختبرت أنابيب العمليات الصناعية في منشأة غرين فيلد بدبي.",
    },
    image: '/images/project-illustrations/green-field-plant-piping.webp',
    gallery: [
      '/images/projects/green-field-piping-insulation.jpg',
      '/images/projects/green-field-storage-tank.jpg',
      '/images/projects/fabrication-piping-skid.jpg',
    ],
    tier: 'other',
    scope: {
      en: "The system included insulated pipe runs, valve assemblies and pressure vessels.",
      ar: "شمل النظام خطوط أنابيب معزولة ومجموعات صمامات وأوعية ضغط.",
    },
  },
  {
    slug: 'saadiyat-chilled-water-flushing',
    title: { en: 'Chilled Water Flushing — Saadiyat Island', ar: 'غسيل المياه المبردة — جزيرة السعديات' },
    location: { en: 'Abu Dhabi, UAE', ar: 'أبوظبي، الإمارات العربية المتحدة' },
    category: { en: 'Flushing', ar: 'غسيل المياه المبردة' },
    description: {
      en: "Island Tower flushed the chilled water system for a development on Saadiyat Island in Abu Dhabi.",
      ar: "غسلت جزيرة البرج نظام المياه المبردة في مشروع بجزيرة السعديات في أبوظبي.",
    },
    image: '/images/project-illustrations/saadiyat-flushing-equipment.webp',
    gallery: [
      '/images/project-illustrations/saadiyat-pump-skid.webp',
      '/images/projects/saadiyat-chiller-units.jpg',
      '/images/projects/chilled-water-flushing-works.jpg',
    ],
    tier: 'other',
    scope: {
      en: "The work focused on the rooftop plant equipment and included water treatment.",
      ar: "تركزت الأعمال على معدات المحطة فوق سطح المبنى وشملت معالجة المياه.",
    },
  },
  {
    slug: 'chilled-water-pump-replacement-works',
    title: { en: 'Chilled Water Pump Replacement Works', ar: 'أعمال استبدال مضخات المياه المبردة' },
    location: { en: 'Dubai, UAE', ar: 'دبي، الإمارات العربية المتحدة' },
    category: { en: 'MEP Engineering', ar: 'الهندسة الكهروميكانيكية' },
    description: {
      en: "Island Tower replaced chilled water pumps in an operating plant room in Dubai.",
      ar: "استبدلت جزيرة البرج مضخات المياه المبردة في غرفة محطة عاملة بدبي.",
    },
    image: '/images/project-illustrations/chilled-water-pump-replacement.webp',
    gallery: [],
    tier: 'other',
    scope: {
      en: "The team also removed and replaced the motors and insulated pipework while the building remained in use.",
      ar: "أزال الفريق أيضاً المحركات والأنابيب المعزولة واستبدلها مع استمرار استخدام المبنى.",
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
      en: "Abu Dhabi Airport contracted Island Tower directly to install the chilled water network serving the airport building.",
      ar: "تعاقد مطار أبوظبي مباشرة مع جزيرة البرج لتركيب شبكة المياه المبردة التي تخدم مبنى المطار.",
    },
    image: '/images/project-illustrations/excavation-team-trench.webp',
    gallery: [],
    tier: 'core',
    client: 'Abu Dhabi Airport',
    scope: {
      en: "The two-year package ran from October 2010 to October 2012 and included commissioning the network.",
      ar: "امتد العقد عامين من أكتوبر 2010 إلى أكتوبر 2012 وشمل تشغيل الشبكة.",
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
      en: "Island Tower installed the chilled water network at the Presidential Palace in Abu Dhabi in 2013.",
      ar: "ركّبت جزيرة البرج شبكة المياه المبردة في قصر الرئاسة بأبوظبي عام 2013.",
    },
    image: '/images/project-illustrations/steel-structure-piping.webp',
    gallery: [],
    tier: 'core',
    client: 'Presidential Palace',
    consultant: 'Drake & Scull International',
    scope: {
      en: "In later phases, our crews fabricated and welded pipework and flushed the system under the main contractor.",
      ar: "في المراحل اللاحقة، صنعت فرقنا الأنابيب ولحمتها وغسلت النظام تحت إشراف المقاول الرئيسي.",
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
      en: "Island Tower flushed the chilled water piping at Abu Dhabi’s Midfield Terminal, now part of Zayed International Airport.",
      ar: "غسلت جزيرة البرج أنابيب المياه المبردة في مبنى المطار الأوسط بأبوظبي، وهو اليوم جزء من مطار زايد الدولي.",
    },
    image: '/images/project-illustrations/rooftop-cooling-equipment.webp',
    gallery: [],
    tier: 'core',
    client: 'TCA JV (Arabtec / CCC / TAV)',
    scope: {
      en: "The work formed part of the main construction contract with TCA JV, a joint venture of Arabtec, CCC and TAV.",
      ar: "نُفذت الأعمال ضمن عقد الإنشاء الرئيسي مع ائتلاف TCA JV الذي يضم أرابتك وCCC وTAV.",
    },
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

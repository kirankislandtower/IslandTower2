// AI illustrations based on Island Tower site photography, plus the Projects hero film.

export interface SitePhoto {
  src: string;
  caption: { en: string; ar: string };
  /** Shape of the tile in the gallery */
  shape?: 'wide' | 'tall' | 'square';
}

export interface SiteVideo {
  src: string;
  poster: string;
  title: { en: string; ar: string };
}

export const sitePhotos: SitePhoto[] = [
  { src: '/images/project-illustrations/shindagha-pipe-trench-shoring.webp', caption: { en: 'Shored pipe trench, Al Shindagha corridor', ar: 'خندق أنابيب مدعّم، ممر الشندغة' }, shape: 'wide' },
  { src: '/images/project-illustrations/jvt-tank-installation.webp', caption: { en: 'Tank lift, Jumeirah Village Triangle', ar: 'رفع خزان، قرية جميرا الثلاثية' }, shape: 'tall' },
  { src: '/images/project-illustrations/rta-shindagha-valve-chamber.webp', caption: { en: 'Valve chamber for the RTA, Al Shindagha', ar: 'غرفة صمامات لهيئة الطرق، الشندغة' }, shape: 'square' },
  { src: '/images/project-illustrations/large-diameter-pipe-install.webp', caption: { en: 'Laying large diameter chilled water mains', ar: 'تمديد خطوط مياه مبردة كبيرة القطر' }, shape: 'wide' },
  { src: '/images/project-illustrations/difc-trial-pit-excavation.webp', caption: { en: 'Trial pit excavation, DIFC', ar: 'حفر الحفر الاستكشافية، مركز دبي المالي العالمي' }, shape: 'square' },
  { src: '/images/project-illustrations/underground-pipe-trench.webp', caption: { en: 'Twin chilled water pipes in an open trench', ar: 'خطا مياه مبردة في خندق مفتوح' }, shape: 'wide' },
  { src: '/images/project-illustrations/saadiyat-flushing-equipment.webp', caption: { en: 'Flushing equipment, Saadiyat', ar: 'معدات الغسيل، السعديات' }, shape: 'square' },
  { src: '/images/project-illustrations/weld-inspection-tecom.webp', caption: { en: 'Weld inspection, Tecom', ar: 'فحص اللحامات، تيكوم' }, shape: 'tall' },
  { src: '/images/project-illustrations/utility-tunnel-corridor.webp', caption: { en: 'Pipe gallery in a utility tunnel', ar: 'ممر أنابيب داخل نفق خدمات' }, shape: 'wide' },
  { src: '/images/project-illustrations/hse-safety-briefing-difc.webp', caption: { en: 'Morning safety briefing, DIFC', ar: 'إحاطة السلامة الصباحية، مركز دبي المالي العالمي' }, shape: 'square' },
  { src: '/images/project-illustrations/steel-structure-piping.webp', caption: { en: 'Chilled water headers on a pipe rack', ar: 'مجمعات المياه المبردة على حامل الأنابيب' }, shape: 'wide' },
  { src: '/images/project-illustrations/saadiyat-pump-skid.webp', caption: { en: 'Temporary pump set, Saadiyat', ar: 'مجموعة مضخات مؤقتة، السعديات' }, shape: 'square' },
];

// Add company films here (MP4 in /public/videos, poster in /public/images).
// The first film plays in the Projects hero.
export const siteVideos: SiteVideo[] = [
  {
    src: '/videos/island-tower-through-his-eyes.mp4',
    poster: '/images/projects/island-tower-through-his-eyes.webp',
    title: { en: 'Island Tower | District cooling projects', ar: 'آيلاند تاور | مشاريع تبريد المناطق' },
  },
];

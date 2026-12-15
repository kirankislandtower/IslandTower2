// Company photographs and videos shown in the Photos and Videos sections of
// the Projects page. Only add pictures and films taken on Island Tower's own
// sites here, never stock.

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
  { src: '/images/projects/shindagha-pipe-trench-shoring.jpg', caption: { en: 'Shored pipe trench, Al Shindagha corridor', ar: 'خندق أنابيب مدعّم، ممر الشندغة' }, shape: 'wide' },
  { src: '/images/projects/jvt-tank-installation.jpg', caption: { en: 'Tank lift, Jumeirah Village Triangle', ar: 'رفع خزان، قرية جميرا الثلاثية' }, shape: 'tall' },
  { src: '/images/projects/rta-shindagha-valve-chamber.jpg', caption: { en: 'Valve chamber for the RTA, Al Shindagha', ar: 'غرفة صمامات لهيئة الطرق، الشندغة' }, shape: 'square' },
  { src: '/images/site/large-diameter-pipe-install.jpg', caption: { en: 'Laying large diameter chilled water mains', ar: 'تمديد خطوط مياه مبردة كبيرة القطر' }, shape: 'wide' },
  { src: '/images/projects/difc-trial-pit-excavation.jpg', caption: { en: 'Trial pit excavation, DIFC', ar: 'حفر الحفر الاستكشافية، مركز دبي المالي العالمي' }, shape: 'square' },
  { src: '/images/site/underground-pipe-trench.jpg', caption: { en: 'Twin chilled water pipes in an open trench', ar: 'خطا مياه مبردة في خندق مفتوح' }, shape: 'wide' },
  { src: '/images/projects/saadiyat-flushing-equipment.jpg', caption: { en: 'Flushing equipment, Saadiyat', ar: 'معدات الغسيل، السعديات' }, shape: 'square' },
  { src: '/images/projects/weld-inspection-tecom.jpg', caption: { en: 'Weld inspection, Tecom', ar: 'فحص اللحامات، تيكوم' }, shape: 'tall' },
  { src: '/images/site/utility-tunnel-corridor.jpg', caption: { en: 'Pipe gallery in a utility tunnel', ar: 'ممر أنابيب داخل نفق خدمات' }, shape: 'wide' },
  { src: '/images/projects/hse-safety-briefing-difc.jpg', caption: { en: 'Morning safety briefing, DIFC', ar: 'إحاطة السلامة الصباحية، مركز دبي المالي العالمي' }, shape: 'square' },
  { src: '/images/site/steel-structure-piping.jpg', caption: { en: 'Chilled water headers on a pipe rack', ar: 'مجمعات المياه المبردة على حامل الأنابيب' }, shape: 'wide' },
  { src: '/images/projects/saadiyat-pump-skid.jpg', caption: { en: 'Temporary pump set, Saadiyat', ar: 'مجموعة مضخات مؤقتة، السعديات' }, shape: 'square' },
];

// Add company films here (MP4 in /public/videos, poster in /public/images).
// The Videos section only shows when this list has something in it.
export const siteVideos: SiteVideo[] = [];

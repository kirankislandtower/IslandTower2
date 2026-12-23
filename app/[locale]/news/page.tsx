import { pageMetadata } from '@/lib/seo';
import NewsContent from './NewsContent';

export function generateMetadata({ params }: { params: { locale: string } }) {
  const copy = params.locale === 'ar'
    ? {
      title: "مقالات الهندسة الكهروميكانيكية والإنشاءات",
      description: "اقرأ مقالات فريق جزيرة البرج عن تنسيق الأنظمة الكهروميكانيكية والتشغيل المرحلي للأبراج وتخطيط سعة معالجة المياه واختيار مقاول الهندسة والتوريد والإنشاء.",
      keywords: ["تنسيق الأعمال الكهروميكانيكية", "التشغيل المرحلي", "سعة معالجة المياه", "اختيار مقاول في الإمارات"],
    }
    : {
      title: "MEP engineering and construction insights",
      description: "Read practical guidance from Island Tower on MEP coordination, commissioning mixed-use towers, water treatment capacity and selecting an EPC contractor.",
      keywords: ["MEP coordination", "phased commissioning", "water treatment capacity planning", "EPC contractor selection UAE"],
    };
  return pageMetadata('/news', params.locale, { ...copy, image: '/images/insights/mep-coordination-branded.webp?v=2' });
}

export default function NewsPage() {
  return <NewsContent />;
}

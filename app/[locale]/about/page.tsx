import { pageMetadata } from '@/lib/seo';
import AboutContent from './AboutContent';

export function generateMetadata({ params }: { params: { locale: string } }) {
  const copy = params.locale === 'ar'
    ? {
      title: "فريق تبريد المناطق في الإمارات",
      description: "بدأت جزيرة البرج بغسل أنابيب المياه المبردة في دبي عام 2003. تعرّف على مراحل تطور الشركة واعتماد هيئة الطرق والمواصلات وشهادات الأيزو.",
      keywords: ["جزيرة البرج دبي", "غسل أنابيب المياه المبردة", "اعتماد هيئة الطرق والمواصلات", "شهادات الأيزو"],
    }
    : {
      title: "About our UAE district cooling team",
      description: "Island Tower began flushing chilled water pipes in Dubai in 2003. Explore our project milestones, RTA approval and ISO certifications.",
      keywords: ["Island Tower Dubai", "chilled water flushing contractor", "RTA-approved district cooling works", "ISO certifications"],
    };
  return pageMetadata('/about', params.locale, { ...copy, image: '/images/project-illustrations/rooftop-piping-install.webp' });
}

export default function AboutPage() {
  return <AboutContent />;
}

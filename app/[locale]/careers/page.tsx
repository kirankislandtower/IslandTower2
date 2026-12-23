import { pageMetadata } from '@/lib/seo';
import CareersContent from './CareersContent';

export function generateMetadata({ params }: { params: { locale: string } }) {
  const copy = params.locale === 'ar'
    ? {
      title: "الوظائف الهندسية والميدانية في الإمارات",
      description: "تعرّف على مجالات العمل في تبريد المناطق والأعمال الكهروميكانيكية في جزيرة البرج وخطوات التقديم والتدريب ومراحل التوظيف.",
      keywords: ["وظائف هندسية في الإمارات", "وظائف تبريد المناطق", "وظائف كهروميكانيكية", "التوظيف في جزيرة البرج"],
    }
    : {
      title: "Engineering and site careers in the UAE",
      description: "Learn how to apply for engineering and site roles at Island Tower. Explore our district cooling and MEP work, training and recruitment process.",
      keywords: ["engineering careers UAE", "district cooling jobs Dubai", "MEP site roles", "Island Tower careers"],
    };
  return pageMetadata('/careers', params.locale, { ...copy, image: '/images/site/scaffolding-piping-install.jpg' });
}

export default function CareersPage() {
  return <CareersContent />;
}

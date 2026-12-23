import { pageMetadata } from '@/lib/seo';
import ProjectsContent from './ProjectsContent';

export function generateMetadata({ params }: { params: { locale: string } }) {
  const copy = params.locale === 'ar'
    ? {
      title: "مشاريع تبريد المناطق والأعمال الكهروميكانيكية في الإمارات",
      description: "استعرض مشاريع جزيرة البرج في دبي وأبوظبي، من شبكات تبريد المناطق في قرية جميرا إلى أنابيب المياه المبردة في مطار أبوظبي.",
      keywords: ["مشاريع تبريد المناطق في دبي", "شبكة المياه المبردة في مطار أبوظبي", "تبريد قرية جميرا", "مشاريع كهروميكانيكية في الإمارات"],
    }
    : {
      title: "District cooling and MEP projects in the UAE",
      description: "Explore Island Tower projects in Dubai and Abu Dhabi, from Jumeirah Village district cooling networks to chilled water piping at Abu Dhabi Airport.",
      keywords: ["district cooling projects Dubai", "Abu Dhabi Airport chilled water network", "Jumeirah Village district cooling", "MEP projects UAE"],
    };
  return pageMetadata('/projects', params.locale, { ...copy, image: '/images/project-illustrations/tunnel-piping-run.webp' });
}

export default function ProjectsPage() {
  return <ProjectsContent />;
}

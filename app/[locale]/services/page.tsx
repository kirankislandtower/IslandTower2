import { industries } from '@/lib/industries';
import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import ServicesContent from './ServicesContent';

export function generateMetadata({ params }: { params: { locale: string } }) {
  const copy = params.locale === 'ar'
    ? {
      title: "خدمات تبريد المناطق والأعمال الكهروميكانيكية في دبي",
      description: "تشمل خدماتنا تركيب أنابيب المياه المبردة والتنظيف الكيميائي ومحطات نقل الطاقة والأنظمة الكهروميكانيكية وأعمال حرم الطريق المعتمدة في دبي.",
      keywords: ["غسل شبكات المياه المبردة في دبي", "تبريد المناطق", "محطات نقل الطاقة", "الأعمال الكهروميكانيكية", "أعمال حرم الطريق"],
    }
    : {
      title: "District cooling, MEP and utility services in Dubai",
      description: "Explore chilled water pipe installation, chemical cleaning, energy transfer stations, MEP systems and RTA-approved utility works in Dubai.",
      keywords: ["chilled water flushing Dubai", "district cooling installation", "energy transfer stations", "MEP services UAE", "RTA right-of-way works"],
    };
  return pageMetadata('/services', params.locale, { ...copy, image: '/images/project-illustrations/steel-structure-piping.webp' });
}

export default function ServicesPage({ params }: { params: { locale: string } }) {
  const locale = params.locale === 'ar' ? 'ar' : 'en';
  return (
    <ServicesContent>
      <section id="sectors" className="scroll-mt-28 border-t border-foreground/15 pt-8 mt-16">
        <h2 className="font-serif text-3xl md:text-4xl">
          {locale === 'ar' ? 'القطاعات التي نخدمها' : 'Industries we serve'}
        </h2>
        <ul className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8">
          {industries.map(({ slug, title }) => (
            <li key={slug} className="border-b border-foreground/15">
              <Link href={`${locale === 'ar' ? '/ar' : ''}/industries/${slug}`} prefetch={false}
                className="flex items-center justify-between gap-2 py-4 focus-ring hover:underline">
                {title[locale]}<span aria-hidden="true" className="rtl:-scale-x-100">↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </ServicesContent>
  );
}

import { pageMetadata } from '@/lib/seo';
import PageSchema from '@/components/PageSchema';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getIndustryBySlug, localizeIndustry, industries, type Locale } from '@/lib/industries';
import IndustryDetailContent from './IndustryDetailContent';

const topics: Record<string, Record<Locale, string[]>> = {
  "infrastructure": {
    "en": [
      "district cooling infrastructure Dubai",
      "RTA road works",
      "valve chambers"
    ],
    "ar": [
      "البنية التحتية لتبريد المناطق في دبي",
      "أعمال حرم الطريق",
      "غرف الصمامات"
    ]
  },
  "energy-power": {
    "en": [
      "power distribution UAE",
      "switchgear installation",
      "high-voltage cabling"
    ],
    "ar": [
      "توزيع الكهرباء في الإمارات",
      "تركيب لوحات المفاتيح",
      "كابلات الجهد العالي"
    ]
  },
  "water-treatment": {
    "en": [
      "water treatment plant upgrades",
      "capacity expansion",
      "staged connections"
    ],
    "ar": [
      "تطوير محطات معالجة المياه",
      "توسعة سعة المعالجة",
      "الربط المرحلي"
    ]
  },
  "commercial": {
    "en": [
      "commercial MEP contractor",
      "district cooling for offices",
      "mixed-use towers"
    ],
    "ar": [
      "الأعمال الكهروميكانيكية التجارية",
      "تبريد المكاتب",
      "الأبراج متعددة الاستخدامات"
    ]
  },
  "residential": {
    "en": [
      "residential chilled water networks",
      "tower MEP systems",
      "BIM coordination"
    ],
    "ar": [
      "شبكات المياه المبردة السكنية",
      "أنظمة الأبراج",
      "نمذجة معلومات البناء"
    ]
  },
  "industrial": {
    "en": [
      "industrial process piping",
      "industrial MEP systems",
      "hazardous area routing"
    ],
    "ar": [
      "أنابيب العمليات الصناعية",
      "الأنظمة الكهروميكانيكية الصناعية",
      "المناطق الخطرة"
    ]
  },
  "aviation": {
    "en": [
      "airport chilled water networks",
      "Dubai airport plant rooms",
      "Abu Dhabi airport flushing"
    ],
    "ar": [
      "شبكات المياه المبردة للمطارات",
      "غرف محطات مطار دبي",
      "غسل أنابيب مطار أبوظبي"
    ]
  },
  "oil-gas": {
    "en": [
      "oil and gas MEP systems",
      "process facilities",
      "hazardous area documentation"
    ],
    "ar": [
      "كهروميكانيك النفط والغاز",
      "منشآت المعالجة",
      "توثيق المناطق الخطرة"
    ]
  }
};

export function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const raw = getIndustryBySlug(slug);
  if (!raw) return {};
  const industry = localizeIndustry(raw, locale as Locale);

  const title = industry.headline;
  const description = industry.overview;
  const keywords = topics[slug]?.[locale as Locale] ?? [title];

  return pageMetadata(`/industries/${slug}`, locale, {
    title, description, keywords, image: industry.image,
  });
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const raw = getIndustryBySlug(slug);
  if (!raw) notFound();
  const industry = localizeIndustry(raw, locale as Locale);
  return (
    <>
      <PageSchema path={`/industries/${slug}`} locale={locale} image={industry.image}
        title={industry.headline} description={industry.overview} />
      <IndustryDetailContent industry={industry} />
    </>
  );
}

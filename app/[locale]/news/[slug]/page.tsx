import { pageMetadata } from '@/lib/seo';
import PageSchema from '@/components/PageSchema';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticleBySlug, localizeArticle, articles, type Locale } from '@/lib/news';
import ArticleContent from './ArticleContent';

const topics: Record<string, Record<Locale, string[]>> = {
  "mep-coordination-before-structural-freeze": {
    "en": [
      "MEP coordination",
      "structural openings",
      "tower design clashes"
    ],
    "ar": [
      "التنسيق الكهروميكانيكي",
      "الفتحات الإنشائية",
      "تعارضات التصميم"
    ]
  },
  "hse-protocols-that-reduce-incidents": {
    "en": [
      "construction site safety",
      "near miss reporting",
      "lost-time incidents"
    ],
    "ar": [
      "السلامة في مواقع البناء",
      "الإبلاغ عن الحوادث الوشيكة",
      "إصابات العمل"
    ]
  },
  "selecting-an-epc-contractor-in-the-uae": {
    "en": [
      "EPC contractor selection UAE",
      "construction tender evaluation"
    ],
    "ar": [
      "اختيار مقاول في الإمارات",
      "تقييم عروض المقاولات"
    ]
  },
  "water-treatment-capacity-planning": {
    "en": [
      "water treatment capacity planning",
      "operating plant expansion"
    ],
    "ar": [
      "تخطيط سعة معالجة المياه",
      "توسعة المحطات العاملة"
    ]
  },
  "phased-commissioning-mixed-use-towers": {
    "en": [
      "phased commissioning",
      "MEP testing",
      "mixed-use tower handover"
    ],
    "ar": [
      "التشغيل المرحلي",
      "اختبار الأنظمة الكهروميكانيكية",
      "تسليم الأبراج متعددة الاستخدامات"
    ]
  }
};

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const raw = getArticleBySlug(slug);
  if (!raw) return {};
  const article = localizeArticle(raw, locale as Locale);

  const title = article.title;
  const description = article.excerpt;
  const keywords = topics[slug]?.[locale as Locale] ?? [title];

  return pageMetadata(`/news/${slug}`, locale, {
    title, description, keywords, image: article.image, published: article.date,
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const raw = getArticleBySlug(slug);
  if (!raw) notFound();
  const article = localizeArticle(raw, locale as Locale);
  return (
    <>
      <PageSchema path={`/news/${slug}`} locale={locale} image={article.image}
        title={article.title} description={article.excerpt} published={article.date} category={article.category} />
      <ArticleContent article={article} />
    </>
  );
}

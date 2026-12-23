import { organizationId, pageLinks, siteUrl } from '@/lib/seo';

type Props = {
  path: string;
  locale: string;
  title: string;
  description: string;
  image: string;
  published?: string;
  category?: string;
};

export default function PageSchema({ path, locale, title, description, image, published, category }: Props) {
  const { canonical } = pageLinks(path, locale);
  const section = path.split('/')[1];
  const ar = locale === 'ar';
  const parent = section === 'industries' ? 'services' : section;
  const label = parent === 'services' ? (ar ? 'الخدمات' : 'Services')
    : parent === 'projects' ? (ar ? 'المشاريع' : 'Projects') : (ar ? 'المقالات' : 'Insights');
  const org = { '@id': organizationId };
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': published ? 'Article' : 'WebPage',
        '@id': canonical + (published ? '#article' : '#page'),
        url: canonical, name: title, description, image: new URL(image, siteUrl).href,
        inLanguage: locale, publisher: org,
        ...(published ? {
          headline: title, datePublished: published, articleSection: category,
          author: org, mainEntityOfPage: canonical,
        } : { breadcrumb: { '@id': canonical + '#breadcrumb' } }),
      },
      {
        '@type': 'BreadcrumbList', '@id': canonical + '#breadcrumb',
        itemListElement: [
          { name: ar ? 'الرئيسية' : 'Home', item: pageLinks('/', locale).canonical },
          { name: label, item: pageLinks('/' + parent, locale).canonical },
          { name: title, item: canonical },
        ].map((item, i) => ({ '@type': 'ListItem', position: i + 1, ...item })),
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

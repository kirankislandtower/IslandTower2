import type { MetadataRoute } from 'next';
import { projects } from '@/lib/projects';
import { articles } from '@/lib/news';
import { industries } from '@/lib/industries';
import { routing } from '@/i18n/routing';
import { pageLinks } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/', '/about', '/services', '/projects', '/news', '/contact', '/careers',
    ...projects.map(({ slug }) => `/projects/${slug}`),
    ...industries.map(({ slug }) => `/industries/${slug}`),
    ...articles.map(({ slug }) => `/news/${slug}`),
  ];
  return paths.flatMap(path => routing.locales.map(locale => {
    const { canonical, languages } = pageLinks(path, locale);
    return { url: canonical, alternates: { languages } };
  }));
}

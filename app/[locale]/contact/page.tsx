import { pageMetadata } from '@/lib/seo';
import ContactContent from './ContactContent';

export function generateMetadata({ params }: { params: { locale: string } }) {
  const copy = params.locale === 'ar'
    ? {
      title: "تواصل مع مكتبينا في دبي والرياض",
      description: "تواصل مع جزيرة البرج بشأن مناقصات تبريد المناطق والأعمال الكهروميكانيكية وطلبات عروض الأسعار. تجد هنا عنوان مكتب دبي ورقم الهاتف والبريد الإلكتروني.",
      keywords: ["مكتب جزيرة البرج دبي", "جزيرة البرج الرياض", "عرض سعر أعمال كهروميكانيكية", "استفسارات تبريد المناطق"],
    }
    : {
      title: "Contact our Dubai and Riyadh offices",
      description: "Contact Island Tower in Dubai or Riyadh about district cooling, MEP tenders and project quotations. Find the Dubai office address, phone number and email.",
      keywords: ["Island Tower Dubai office", "Island Tower Riyadh", "MEP quotation Dubai", "district cooling enquiries"],
    };
  return pageMetadata('/contact', params.locale, { ...copy, image: '/images/site/dubai-office-view.webp' });
}

export default function ContactPage() {
  return <ContactContent />;
}

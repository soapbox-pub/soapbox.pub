import { useParams } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Band, Pill, TextLink } from '@/components/site';
import { useSEO } from '@/hooks/useSEO';
import { getReportBySlug, transparencyReports } from '@/lib/transparencyReports';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import NotFound from '../NotFound';

export default function TransparencyReport() {
  const { slug } = useParams<{ slug: string }>();
  const report = slug ? getReportBySlug(slug) : undefined;

  const currentIndex = report ? transparencyReports.findIndex((r) => r.slug === report.slug) : -1;
  const prevReport = currentIndex < transparencyReports.length - 1 ? transparencyReports[currentIndex + 1] : undefined;
  const nextReport = currentIndex > 0 ? transparencyReports[currentIndex - 1] : undefined;

  useSEO(report ? {
    title: `${report.title} - Soapbox Transparency`,
    description: report.summary,
    type: 'article' as const,
    image: '/assets/og/transparency.jpg',
    keywords: 'soapbox grant report, transparency, opensats, open source funding',
  } : {
    title: 'Report Not Found - Soapbox',
    description: 'This transparency report could not be found.',
  });

  if (!report) {
    return <NotFound />;
  }

  return (
    <Layout>
      <Band tone="blue" className="py-14 sm:py-20">
        <TextLink to="/transparency" className="text-xl">All reports</TextLink>
        <h1 className="mt-6 max-w-4xl text-balance font-display text-5xl font-extrabold leading-[1] tracking-tight sm:text-7xl">{report.dateRange}</h1>
        <p className="mt-6 max-w-3xl text-2xl font-semibold leading-snug">{report.summary}</p>
      </Band>

      <Band className="py-14 sm:py-20">
        <div className="prose prose-lg max-w-3xl" dangerouslySetInnerHTML={{ __html: report.content }} />

        <div className="mt-16 flex flex-wrap gap-3 border-t-[6px] border-soap-mist pt-10">
          {prevReport && (
            <Pill to={`/transparency/${prevReport.slug}`} look="line"><ArrowLeft className="h-5 w-5" aria-hidden="true" /> {prevReport.dateRange}</Pill>
          )}
          {nextReport && (
            <Pill to={`/transparency/${nextReport.slug}`} look="line">{nextReport.dateRange} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Pill>
          )}
        </div>
      </Band>
    </Layout>
  );
}

import type { Metadata } from 'next';
import PortfolioPage from '@/app/(website)/portfolio/page';
import { buildPageMetadata } from '@/lib/seo/page-metadata';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/portfolio',
    title: 'Projects & Portfolio',
    description:
      'Explore client software projects, enterprise portals, POS platforms, and digital transformation systems delivered by Unbroken Technologies.',
    keywords: ['Software Projects', 'Enterprise Implementations', 'Unbroken Technologies Portfolio'],
  });
}

export default PortfolioPage;

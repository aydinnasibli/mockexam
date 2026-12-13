import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { BTN_PRIMARY, BTN_SECONDARY, H1, LEDE } from '@/components/ui/type-styles';

export const metadata = {
  title: 'Səhifə tapılmadı',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      {/*
        Navbar and Footer are rendered here so a 404 is not a dead end: it was
        previously a bare card whose only outbound link was the homepage, which
        wastes the crawl and strands the visitor.
      */}
      <Navbar />
      <main id="content" tabIndex={-1} className="border-b border-rule bg-bg">
        <div className="hero-enter shell flex min-h-[60svh] flex-col items-start justify-center gap-5 py-20">
          <span className="font-mono text-[15px] font-semibold text-accent-deep">404</span>
          <h1 className={H1}>Səhifə tapılmadı</h1>
          <p className={LEDE}>Axtardığınız səhifə mövcud deyil və ya köçürülüb.</p>
          <div className="flex flex-wrap gap-4 pt-1">
            <Link href="/exams" className={BTN_PRIMARY}>Sınaqlara baxın</Link>
            <Link href="/" className={BTN_SECONDARY}>Ana səhifə</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

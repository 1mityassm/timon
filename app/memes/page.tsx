import Nav from '@/components/Nav';
import MemesGrid from '@/components/MemesGrid';
import Footer from '@/components/Footer';
import { getConfig } from '@/lib/kv';

export const revalidate = 30;

export default async function MemesPage() {
  const config = await getConfig();

  return (
    <>
      <Nav config={config} />
      <main
        className="pt-32 pb-24 px-6 max-w-7xl mx-auto"
        style={{ position: 'relative', zIndex: 5 }}
      >
        <div className="text-center mb-16">
          <span
            className="material-symbols-rounded"
            style={{ fontSize: 48, color: 'var(--accent-sun)' }}
          >
            collections
          </span>
          <h1
            className="mt-4"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(48px, 8vw, 96px)',
              letterSpacing: '-0.04em',
              lineHeight: 1,
            }}
          >
            all memes
          </h1>
          <p
            className="mt-5 mx-auto"
            style={{ color: 'var(--text-secondary)', maxWidth: 480 }}
          >
            the full archive. every timon the community has made.
          </p>
        </div>
        <MemesGrid memes={config.memes} hideHeading />
      </main>
      <Footer />
    </>
  );
}

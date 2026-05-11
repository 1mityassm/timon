import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import ExploreCards from '@/components/ExploreCards';
import MemesGrid from '@/components/MemesGrid';
import AboutTimon from '@/components/AboutTimon';
import Community from '@/components/Community';
import Footer from '@/components/Footer';
import RevealOnScroll from '@/components/RevealOnScroll';
import { getConfig } from '@/lib/kv';

export const revalidate = 30;

export default async function HomePage() {
  const config = await getConfig();

  return (
    <>
      <Nav config={config} />
      <main>
        <Hero config={config} />
        <RevealOnScroll>
          <ExploreCards />
        </RevealOnScroll>
        <RevealOnScroll>
          <AboutTimon text={config.aboutText} />
        </RevealOnScroll>
        <RevealOnScroll>
          <MemesGrid memes={config.memes.slice(0, 12)} viewAll />
        </RevealOnScroll>
        <RevealOnScroll>
          <Community config={config} />
        </RevealOnScroll>
      </main>
      <Footer />
    </>
  );
}

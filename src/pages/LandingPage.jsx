import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import Benefits from '@/components/landing/Benefits';
import Pricing from '@/components/landing/Pricing';
import RegistroSection from '@/components/landing/RegistroSection';
import Footer from '@/components/landing/Footer';

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Benefits />
        <Pricing />
        <RegistroSection />
      </main>
      <Footer />
    </>
  );
}

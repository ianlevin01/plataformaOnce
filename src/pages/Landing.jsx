import { useEffect } from "react";
import Nav from "../components/landing/Nav";
import Hero from "../components/landing/Hero";
import { HowItWorks, Features, Faq, FinalCta } from "../components/landing/Sections";
import Footer from "../components/landing/Footer";
import { BRAND } from "../config/brand";

export default function Landing() {
  useEffect(() => { document.title = `${BRAND.name} — ${BRAND.tagline}`; }, []);
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <HowItWorks />
        <Features />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}

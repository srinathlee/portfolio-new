import Hero from "@/components/Hero";
import FeaturedWork from "@/components/FeaturedWork";
import WhatIDo from "@/components/WhatIDo";
import Experience from "@/components/Experience";
import Process from "@/components/Process";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import RevealOnScroll from "@/components/RevealOnScroll";

export default function Home() {
  return (
    <main>
      <Hero />
      <FeaturedWork />
      <WhatIDo />
      <Experience />
      <Process />
      <Contact />
      <Footer />
      <RevealOnScroll />
    </main>
  );
}

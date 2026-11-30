'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { TranscribePanel } from '../../app/transcribe-panel';
import Header from './header';
import Hero from './hero';
import Ticker from './ticker';
import Intro from './intro';
import SystemSection from './system-section';
import ControlsSection from './controls-section';
import Simulator from './simulator';
import Closing from './closing';
import Footer from './footer';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const shell = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const lenis = new Lenis({
      duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.01 : 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.85,
    });
    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      ScrollTrigger.update();
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    gsap.to('.scroll-progress', {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });
    const onClick = (event: Event) => {
      const target = event.target as HTMLElement;
      const link = target.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (link) {
        const id = link.getAttribute('href');
        if (id && id.length > 1) {
          const section = document.querySelector(id);
          if (section) {
            event.preventDefault();
            lenis.scrollTo(section, { offset: -86, duration: 1.25 });
          }
        }
      }
    };
    document.addEventListener('click', onClick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('click', onClick);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);
  return (
    <div ref={shell} className="site-shell">
      <Header />
      <main>
        <Hero />
        <Ticker />
        <Intro />
        <SystemSection />
        <ControlsSection />
        <TranscribePanel />
        <Simulator />
        <Closing />
      </main>
      <Footer />
      <div className="scroll-progress" />
    </div>
  );
}

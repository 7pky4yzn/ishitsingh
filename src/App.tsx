/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  LazyMotion,
  MotionConfig,
  domMax,
  m,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { NavBar, type NavPageId, type NavSectionId } from './components/NavBar';

const AcademicsPage = lazy(() => import('./components/AcademicsPage'));
const GalleryPage = lazy(() => import('./components/GalleryPage'));
const LifePage = lazy(() => import('./components/LifePage'));

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const text1Ref = useRef<HTMLHeadingElement>(null);
  const text3Ref = useRef<HTMLHeadingElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const showNavRef = useRef(false);
  const prevPageRef = useRef<NavPageId>('home');

  const [activePage, setActivePage] = useState<NavPageId>('home');
  const [showNav, setShowNav] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSectionId>('intro');

  useEffect(() => {
    const preloadPages = () => {
      void import('./components/AcademicsPage');
      void import('./components/LifePage');
      void import('./components/GalleryPage');
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const idleId = w.requestIdleCallback(preloadPages, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(preloadPages, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const prevPage = prevPageRef.current;
    prevPageRef.current = activePage;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      lerp: prefersReducedMotion ? 1 : 0.15,
      wheelMultiplier: 1,
    });
    lenisRef.current = lenis;

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const handleLightboxToggle = (event: Event) => {
      const customEvent = event as CustomEvent<{ open: boolean }>;
      if (customEvent.detail?.open) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };
    window.addEventListener('card-lightbox-toggle', handleLightboxToggle);

    const pageScrollSectionIds: Record<NavPageId, NavSectionId[]> = {
      home: ['intro', 'contact'],
      academics: ['subjects', 'teacher', 'certificates'],
      life: ['life-top', 'about', 'info', 'likes'],
      gallery: [],
    };

    const defaultSectionForPage: Record<NavPageId, NavSectionId> = {
      home: 'intro',
      academics: 'subjects',
      life: 'life-top',
      gallery: 'intro',
    };

    const returningFromOtherPage = activePage === 'home' && prevPage !== 'home';
    if (activePage !== 'home') {
      window.scrollTo(0, 0);
      lenis.scrollTo(0, { immediate: true });
      showNavRef.current = true;
      setShowNav(true);
      setActiveSection(defaultSectionForPage[activePage]);
    } else if (!returningFromOtherPage) {
      window.scrollTo(0, 0);
      lenis.scrollTo(0, { immediate: true });
      showNavRef.current = false;
      setShowNav(false);
      setActiveSection('intro');
    } else {
      showNavRef.current = true;
      setShowNav(true);
      setActiveSection('intro');
    }

    const trackedIds = pageScrollSectionIds[activePage];
    let cachedOffsets: { id: NavSectionId; top: number }[] = [];
    let cachedMaxBottom = 0;
    let cachedViewportH = window.innerHeight;

    const measureSectionOffsets = () => {
      cachedViewportH = window.innerHeight;
      cachedMaxBottom = document.documentElement.scrollHeight - 24;
      cachedOffsets = trackedIds.map((id, index) => {
        if (index === 0 && activePage !== 'home') {
          return { id, top: 0 };
        }
        const el = document.getElementById(id);
        return {
          id,
          top: el ? el.getBoundingClientRect().top + window.scrollY : Infinity,
        };
      });
    };

    let rafMeasureId: number | null = null;
    const scheduleMeasure = () => {
      if (rafMeasureId !== null) return;
      rafMeasureId = window.requestAnimationFrame(() => {
        rafMeasureId = null;
        measureSectionOffsets();
      });
    };

    measureSectionOffsets();
    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(document.documentElement);

    const updateNavState = () => {
      if (activePage === 'home') {
        ScrollTrigger.update();
      }
      if (cachedOffsets.length === 0) return;

      const scrollMid = window.scrollY + cachedViewportH * 0.45;
      let current: NavSectionId = trackedIds[0];

      if (cachedViewportH + window.scrollY >= cachedMaxBottom) {
        current = trackedIds[trackedIds.length - 1];
      } else {
        for (const entry of cachedOffsets) {
          if (entry.top <= scrollMid) {
            current = entry.id;
          }
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    lenis.on('scroll', updateNavState);

    let isRestoringScroll = returningFromOtherPage;
    let ctx: gsap.Context | null = null;

    if (activePage === 'home') {
      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: '+=150%',
            pin: true,
            scrub: 1,
            onUpdate: (self) => {
              if (isRestoringScroll) return;
              const nextVisible = self.progress >= 0.96;
              if (showNavRef.current !== nextVisible) {
                showNavRef.current = nextVisible;
                setShowNav(nextVisible);
              }
            },
          },
        });

        gsap.set(text3Ref.current, { opacity: 0, filter: 'blur(14px)', scale: 0.85 });

        tl.to(text1Ref.current, { opacity: 0, filter: 'blur(14px)', scale: 1.15, duration: 1 })
          .to(text3Ref.current, { opacity: 1, filter: 'blur(0px)', scale: 1, duration: 1 }, '-=0.5');
      }, containerRef);

      if (returningFromOtherPage) {
        ScrollTrigger.refresh();
        const introEl = document.getElementById('intro');
        if (introEl) {
          const introTop = introEl.getBoundingClientRect().top + window.scrollY;
          window.scrollTo(0, introTop);
          lenis.scrollTo(introEl, { immediate: true });
        }
        isRestoringScroll = false;
        ScrollTrigger.update();
      }
    }

    return () => {
      window.removeEventListener('card-lightbox-toggle', handleLightboxToggle);
      if (rafMeasureId !== null) {
        window.cancelAnimationFrame(rafMeasureId);
      }
      ro.disconnect();
      ctx?.revert();
      lenis.off('scroll', updateNavState);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [activePage]);

  const handleNavigateSection = useCallback((id: NavSectionId) => {
    const lenis = lenisRef.current;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (id === 'home' || id === 'subjects' || id === 'life-top') {
      if (lenis && !prefersReducedMotion) {
        lenis.scrollTo(0, { duration: 1.1 });
      } else {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;

    const needsTopClearance =
      id === 'teacher' ||
      id === 'certificates' ||
      id === 'info' ||
      id === 'likes';
    const offset = needsTopClearance ? -76 : 0;

    if (lenis && !prefersReducedMotion) {
      lenis.scrollTo(target, { duration: 1.1, offset });
    } else {
      const targetTop = target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, []);

  const handleSelectPage = useCallback((page: NavPageId) => {
    setActivePage(page);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domMax} strict>
        <div className="bg-black text-white selection:bg-white/20 font-sans min-h-screen">
          <div className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
            <div className="progressive-blur">
              <div /><div /><div /><div />
            </div>
          </div>

          <div className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none rotate-180">
            <div className="progressive-blur">
              <div /><div /><div /><div />
            </div>
          </div>

          <NavBar
            visible={showNav}
            activePage={activePage}
            activeSection={activeSection}
            onNavigateSection={handleNavigateSection}
            onSelectPage={handleSelectPage}
          />

          {activePage === 'home' ? (
            <div key="page-home">
              {/* Pinned Sequence */}
              <div className="relative">
                <div
                  ref={containerRef}
                  id="home"
                  className="h-screen w-full flex items-center justify-center overflow-hidden relative"
                >
                  <m.div
                    initial={{ opacity: 0, filter: 'blur(14px)', scale: 0.92 }}
                    animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25, delay: 0.08 }}
                    className="absolute flex items-center justify-center pointer-events-none will-change-[transform,opacity,filter]"
                  >
                    <h1
                      ref={text1Ref}
                      className="text-[52px] sm:text-[80px] md:text-[82px] lg:text-[98px] font-semibold tracking-[-0.04em] leading-[1.05] text-[#f5f5f7] text-center pointer-events-auto select-none whitespace-nowrap will-change-[transform,opacity,filter]"
                    >
                      IshitSingh
                    </h1>
                  </m.div>

                  <h2
                    ref={text3Ref}
                    className="absolute text-4xl sm:text-6xl md:text-[54px] lg:text-[72px] font-semibold tracking-[-0.035em] leading-[1.1] text-[#f5f5f7] text-center select-none whitespace-nowrap will-change-[transform,opacity,filter]"
                  >
                    Portfolio26
                  </h2>
                </div>
              </div>

              {/* Portfolio Intro Section */}
              <section
                id="intro"
                className="bg-black relative z-10 overflow-hidden [contain:layout_style]"
              >
                <m.div
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ type: 'spring', stiffness: 200, damping: 25 }}
                  className="py-24 md:py-[108px] px-6 sm:px-12 lg:px-16 flex flex-col items-center justify-center"
                >
                  <div className="relative w-full max-w-5xl md:max-w-3xl mx-auto">
                    <div className="w-full flex flex-col items-start relative">
                      <p className="text-2xl sm:text-3xl md:text-[30px] lg:text-[33px] font-medium md:font-semibold tracking-[-0.025em] md:tracking-[-0.035em] text-[#86868b] leading-[1.3] md:leading-[1.22] mb-10 md:mb-[42px] [text-wrap:pretty]">
                        Welcome to <span className="text-[#f5f5f7] font-semibold">Portfolio26</span>—a quiet archive of my Class X year, built to hold what textbooks and report cards usually leave out.
                      </p>

                      <p className="text-2xl sm:text-3xl md:text-[30px] lg:text-[33px] font-medium md:font-semibold tracking-[-0.025em] md:tracking-[-0.035em] text-[#86868b] leading-[1.3] md:leading-[1.22] mb-10 md:mb-[42px] [text-wrap:pretty]">
                        Inside <span className="text-[#f5f5f7] font-semibold">Academics</span>, you’ll find honest subject-by-subject notes across six disciplines, reflections on how I actually learn, and a tribute to my favorite teacher.
                      </p>

                      <p className="text-2xl sm:text-3xl md:text-[30px] lg:text-[33px] font-medium md:font-semibold tracking-[-0.025em] md:tracking-[-0.035em] text-[#86868b] leading-[1.3] md:leading-[1.22] mb-12 md:mb-12 [text-wrap:pretty]">
                        Head over to <span className="text-[#f5f5f7] font-semibold">Life</span> for the personal side, or browse the <span className="text-[#f5f5f7] font-semibold">Gallery</span> for snapshots of hands-on work from labs, assemblies, and hardware tinkering.
                      </p>

                      <div className="flex flex-wrap items-center gap-8 sm:gap-12 md:gap-9 pt-8 md:pt-6 border-t border-white/10 w-full">
                        <button
                          type="button"
                          onClick={() => handleSelectPage('academics')}
                          className="group inline-flex items-center gap-2 text-lg sm:text-xl md:text-[15px] font-medium tracking-[-0.02em] text-[#f5f5f7] hover:text-white transition-colors cursor-pointer focus-visible:outline-none"
                        >
                          <span>Explore Academics</span>
                          <ArrowUpRight
                            className="w-5 h-5 md:w-4 md:h-4 text-[#86868b] group-hover:text-white transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            strokeWidth={1.8}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSelectPage('life')}
                          className="group inline-flex items-center gap-2 text-lg sm:text-xl md:text-[15px] font-medium tracking-[-0.02em] text-[#86868b] hover:text-[#f5f5f7] transition-colors cursor-pointer focus-visible:outline-none"
                        >
                          <span>About Me in Life</span>
                          <ArrowUpRight
                            className="w-5 h-5 md:w-4 md:h-4 text-[#6e6e73] group-hover:text-[#f5f5f7] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            strokeWidth={1.8}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSelectPage('gallery')}
                          className="group inline-flex items-center gap-2 text-lg sm:text-xl md:text-[15px] font-medium tracking-[-0.02em] text-[#86868b] hover:text-[#f5f5f7] transition-colors cursor-pointer focus-visible:outline-none"
                        >
                          <span>Open Gallery</span>
                          <ArrowUpRight
                            className="w-5 h-5 md:w-4 md:h-4 text-[#6e6e73] group-hover:text-[#f5f5f7] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            strokeWidth={1.8}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </m.div>
              </section>

              {/* Contact Section */}
              <section
                id="contact"
                className="min-h-[50vh] md:min-h-[38vh] bg-black py-24 md:py-[108px] px-6 sm:px-12 lg:px-16 relative z-10 [contain:layout_style]"
              >
                <div className="w-full max-w-5xl md:max-w-3xl mx-auto flex flex-col items-start text-left">
                  <m.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: 'spring', stiffness: 200, damping: 25 }}
                    className="text-4xl sm:text-5xl md:text-[45px] font-semibold tracking-[-0.035em] mb-16 md:mb-[60px] text-[#f5f5f7]"
                  >
                    Let's Connect
                  </m.h2>

                  <div className="flex flex-col gap-12 md:gap-[42px] w-full">
                    <m.a
                      href="mailto:ishitsingh01@gmail.com"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.1 }}
                      className="group flex flex-col items-start gap-2 md:gap-1.5"
                    >
                      <p className="text-[11px] md:text-[10px] font-semibold uppercase tracking-[0.08em] text-[#86868b]">Email</p>
                      <p className="text-2xl sm:text-3xl md:text-[27px] font-medium tracking-[-0.025em] text-[#f5f5f7]/90 group-hover:text-white transition-colors duration-200">ishitsingh01@gmail.com</p>
                    </m.a>

                    <m.a
                      href="https://github.com/7pky4yzn"
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.2 }}
                      className="group flex flex-col items-start gap-2 md:gap-1.5"
                    >
                      <p className="text-[11px] md:text-[10px] font-semibold uppercase tracking-[0.08em] text-[#86868b]">GitHub</p>
                      <p className="text-2xl sm:text-3xl md:text-[27px] font-medium tracking-[-0.025em] text-[#f5f5f7]/90 group-hover:text-white transition-colors duration-200">github.com/7pky4yzn</p>
                    </m.a>

                    <m.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.3 }}
                      className="flex flex-col items-start gap-2 md:gap-1.5"
                    >
                      <p className="text-[11px] md:text-[10px] font-semibold uppercase tracking-[0.08em] text-[#86868b]">Location</p>
                      <p className="text-lg sm:text-xl md:text-[18px] font-normal tracking-[-0.015em] text-[#a1a1a6] max-w-xl md:max-w-[432px] leading-[1.45]">
                        M3X7+J85, Uttar Mohal, Robertsganj, Uttar Pradesh 231216
                      </p>
                    </m.div>
                  </div>

                  <div className="w-full mt-24 md:mt-[72px] pt-8 md:pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] md:text-[10px] font-normal tracking-[0.01em] text-[#6e6e73]">
                    <p>© 2026 Ishit Singh. All rights reserved.</p>
                    <p>Designed with Apple Human Interface Guidelines</p>
                  </div>
                </div>
              </section>
            </div>
          ) : (
            <Suspense fallback={<div className="min-h-screen bg-black" />}>
              {activePage === 'academics' ? (
                <AcademicsPage key="page-academics" />
              ) : activePage === 'gallery' ? (
                <GalleryPage key="page-gallery" />
              ) : (
                <LifePage key="page-life" />
              )}
            </Suspense>
          )}
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}

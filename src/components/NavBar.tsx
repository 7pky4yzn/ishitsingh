import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { List, X } from 'lucide-react';

export type NavPageId = 'home' | 'academics' | 'life' | 'gallery';

export type NavSectionId =
  | 'home'
  | 'intro'
  | 'contact'
  | 'subjects'
  | 'teacher'
  | 'certificates'
  | 'life-top'
  | 'about'
  | 'info'
  | 'likes';

interface NavSectionItem {
  id: NavSectionId;
  label: string;
}

const PAGE_SECTIONS: Record<NavPageId, NavSectionItem[]> = {
  home: [
    { id: 'home', label: 'Top' },
    { id: 'intro', label: 'Intro' },
    { id: 'contact', label: 'Contact' },
  ],
  academics: [
    { id: 'subjects', label: 'Subjects' },
    { id: 'teacher', label: 'Teacher' },
    { id: 'certificates', label: 'Certificates' },
  ],
  life: [
    { id: 'life-top', label: 'Top' },
    { id: 'about', label: 'About' },
    { id: 'info', label: 'Info' },
    { id: 'likes', label: 'Likes' },
  ],
  gallery: [],
};

const PAGE_LABELS: Record<NavPageId, string> = {
  home: 'Home',
  academics: 'Academics',
  life: 'Life',
  gallery: 'Gallery',
};

const PAGE_ITEMS: NavPageId[] = ['home', 'academics', 'life', 'gallery'];

type MenuMode = 'closed' | 'sections' | 'pages';

interface NavBarProps {
  visible: boolean;
  activePage: NavPageId;
  activeSection: NavSectionId;
  onNavigateSection: (id: NavSectionId) => void;
  onSelectPage: (id: NavPageId) => void;
}

const PILL_SURFACE_STYLE: React.CSSProperties = {
  backdropFilter: 'blur(64px)',
  WebkitBackdropFilter: 'blur(64px)',
  borderRadius: 9999,
  border: 'none',
  outline: 'none',
  boxShadow: 'none',
};

const HOLD_MORPH_DELAY_MS = 170;

export function NavBar({
  visible,
  activePage,
  activeSection,
  onNavigateSection,
  onSelectPage,
}: NavBarProps) {
  const [menuMode, setMenuMode] = useState<MenuMode>('closed');
  const [isHoldingPill, setIsHoldingPill] = useState(false);
  const [scrubTarget, setScrubTarget] = useState<string | null>(null);
  const [pillWidth, setPillWidth] = useState<number | undefined>(undefined);

  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const holdTimerRef = useRef<number | null>(null);
  const morphedByHoldRef = useRef(false);
  const scrubTargetRef = useRef<string | null>(null);

  const pageSections = PAGE_SECTIONS[activePage];
  const hasSections = pageSections.length > 0;
  const isOpen = menuMode !== 'closed';

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!visible) {
      clearHoldTimer();
      setMenuMode('closed');
      setIsHoldingPill(false);
      setScrubTarget(null);
      setPillWidth(undefined);
      scrubTargetRef.current = null;
      morphedByHoldRef.current = false;
    }
  }, [visible]);

  useEffect(() => {
    return () => clearHoldTimer();
  }, []);

  // Measure natural inner content width so the pill smoothly springs on every label or mode change
  useLayoutEffect(() => {
    if (!visible) return;
    const el = measureRef.current;
    if (!el) return;

    const updateWidth = () => {
      const w = Math.ceil(el.getBoundingClientRect().width);
      if (w > 0) {
        setPillWidth((prev) => (prev === w ? prev : w));
      }
    };

    updateWidth();

    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [visible, menuMode, activePage, activeSection]);

  // Handle hold-and-scrub release for the section pill
  useEffect(() => {
    if (!isHoldingPill) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (!morphedByHoldRef.current) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const target = el?.closest<HTMLElement>('[data-nav-id]');
      const nextId = target?.dataset.navId ?? null;
      if (scrubTargetRef.current !== nextId) {
        scrubTargetRef.current = nextId;
        setScrubTarget(nextId);
      }
    };

    const handlePointerEnd = () => {
      clearHoldTimer();
      const wasHoldMorph = morphedByHoldRef.current;
      const pickedId = scrubTargetRef.current;

      setIsHoldingPill(false);
      setScrubTarget(null);
      scrubTargetRef.current = null;
      morphedByHoldRef.current = false;

      if (!wasHoldMorph) {
        setMenuMode(hasSections ? 'sections' : 'pages');
      } else if (pickedId) {
        setMenuMode('closed');
        if (hasSections) {
          onNavigateSection(pickedId as NavSectionId);
        } else {
          onSelectPage(pickedId as NavPageId);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [isHoldingPill, hasSections, onNavigateSection, onSelectPage]);

  // Close menu when tapping outside or pressing Escape
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuMode('closed');
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuMode('closed');
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleClosedPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    clearHoldTimer();
    morphedByHoldRef.current = false;
    scrubTargetRef.current = null;
    setScrubTarget(null);
    setIsHoldingPill(true);

    holdTimerRef.current = window.setTimeout(() => {
      morphedByHoldRef.current = true;
      setMenuMode(hasSections ? 'sections' : 'pages');
    }, HOLD_MORPH_DELAY_MS);
  };

  const handleSelectSection = (id: NavSectionId) => {
    setMenuMode('closed');
    setIsHoldingPill(false);
    setScrubTarget(null);
    scrubTargetRef.current = null;
    morphedByHoldRef.current = false;
    onNavigateSection(id);
  };

  const handleSelectPage = (id: NavPageId) => {
    setMenuMode('closed');
    setIsHoldingPill(false);
    setScrubTarget(null);
    scrubTargetRef.current = null;
    morphedByHoldRef.current = false;
    onSelectPage(id);
  };

  const activeSectionItem = pageSections.find((item) => item.id === activeSection) ?? pageSections[0];
  const currentPillLabel =
    hasSections && activeSectionItem ? activeSectionItem.label : PAGE_LABELS[activePage];
  const currentPillKey =
    hasSections && activeSectionItem
      ? `sec-${activePage}-${activeSectionItem.id}`
      : `page-${activePage}`;

  const pillScaleX = isHoldingPill ? (isOpen ? 1.03 : 1.1) : 1;
  const pillScaleY = isHoldingPill ? (isOpen ? 0.96 : 0.88) : 1;

  return (
    <div
      ref={containerRef}
      className="fixed bottom-7 sm:bottom-9 inset-x-0 z-50 flex justify-center px-3 pointer-events-none"
    >
      <AnimatePresence>
        {visible && (
          <m.div
            key="nav-group"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 1, transition: { duration: 0.25 } }}
            className="flex items-center justify-center gap-2 sm:gap-2.5 max-w-full"
          >
            {/* Main Morphing Pill */}
            <m.div
              key="nav-pill"
              initial={{ opacity: 0, y: 72, scaleX: 0.72, scaleY: 1.18 }}
              animate={{
                opacity: 1,
                y: 0,
                scaleX: pillScaleX,
                scaleY: pillScaleY,
                ...(pillWidth !== undefined ? { width: pillWidth } : {}),
              }}
              exit={{ opacity: 0, y: 40, scaleX: 0.84, scaleY: 0.92 }}
              transition={{
                y: { type: 'spring', stiffness: 380, damping: 15, mass: 0.9 },
                scaleX: { type: 'spring', stiffness: 460, damping: 13, mass: 0.8 },
                scaleY: { type: 'spring', stiffness: 460, damping: 13, mass: 0.8 },
                width: { type: 'spring', stiffness: 340, damping: 19, mass: 0.85 },
                opacity: { duration: 0.2, ease: 'easeOut' },
              }}
              style={PILL_SURFACE_STYLE}
              className="pointer-events-auto relative flex items-center justify-center bg-black/45 border-0 outline-none shadow-none ring-0 overflow-hidden touch-none"
            >
              <div
                ref={measureRef}
                className="inline-flex items-center justify-center w-max max-w-[calc(100vw-5.25rem)]"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {menuMode === 'closed' && (
                    <m.button
                      key="pill-closed"
                      type="button"
                      onPointerDown={handleClosedPointerDown}
                      onClick={(e) => {
                        if (e.detail === 0) {
                          setMenuMode(hasSections ? 'sections' : 'pages');
                        }
                      }}
                      aria-expanded={false}
                      aria-label={`Current view: ${currentPillLabel}. Tap or hold to navigate.`}
                      initial={{ opacity: 0, scale: 0.9, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, scale: 0.9, filter: 'blur(6px)' }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                      className="relative flex items-center justify-center px-7 sm:px-9 h-12 sm:h-14 border-0 shadow-none ring-0 cursor-pointer select-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0"
                    >
                      <AnimatePresence mode="popLayout" initial={false}>
                        <m.span
                          key={currentPillKey}
                          initial={{ opacity: 0, y: 8, scale: 0.92 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -8, scale: 0.92 }}
                          transition={{
                            y: { type: 'spring', stiffness: 420, damping: 20 },
                            scale: { type: 'spring', stiffness: 420, damping: 20 },
                            opacity: { duration: 0.14, ease: 'easeOut' },
                          }}
                          className="inline-block text-base sm:text-lg font-semibold tracking-[-0.02em] text-white mix-blend-screen whitespace-nowrap"
                        >
                          {currentPillLabel}
                        </m.span>
                      </AnimatePresence>
                    </m.button>
                  )}

                  {menuMode === 'sections' && hasSections && (
                    <m.nav
                      key={`pill-sections-${activePage}`}
                      aria-label="Section switcher"
                      initial={{ opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="flex flex-nowrap items-center justify-center gap-0.5 sm:gap-1.5 px-2 sm:px-3.5 h-12 sm:h-14 border-0 outline-none shadow-none ring-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                      {pageSections.map(({ id, label }) => {
                        const isCurrent = id === activeSection;
                        const isScrubbed = scrubTarget === id;
                        return (
                          <m.button
                            key={id}
                            type="button"
                            data-nav-id={id}
                            onClick={() => handleSelectSection(id)}
                            animate={{ scale: isScrubbed ? 1.14 : 1 }}
                            whileTap={{ scaleX: 1.08, scaleY: 0.88 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 16 }}
                            aria-current={isCurrent ? 'location' : undefined}
                            className={`px-2 sm:px-3 py-1.5 text-[13px] sm:text-base font-medium tracking-[-0.015em] whitespace-nowrap mix-blend-screen transition-opacity duration-150 border-0 shadow-none ring-0 cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 ${
                              isScrubbed || isCurrent
                                ? 'text-white opacity-100 font-semibold'
                                : 'text-white opacity-50 hover:opacity-90'
                            }`}
                          >
                            {label}
                          </m.button>
                        );
                      })}
                    </m.nav>
                  )}

                  {menuMode === 'pages' && (
                    <m.nav
                      key="pill-pages"
                      aria-label="Page switcher"
                      initial={{ opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="flex flex-nowrap items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 h-12 sm:h-14 border-0 outline-none shadow-none ring-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                      {PAGE_ITEMS.map((id) => {
                        const isCurrent = id === activePage;
                        const isScrubbed = scrubTarget === id;
                        return (
                          <m.button
                            key={id}
                            type="button"
                            data-nav-id={id}
                            onClick={() => handleSelectPage(id)}
                            animate={{ scale: isScrubbed ? 1.14 : 1 }}
                            whileTap={{ scaleX: 1.08, scaleY: 0.88 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 16 }}
                            aria-current={isCurrent ? 'page' : undefined}
                            className={`px-2.5 sm:px-3.5 py-1.5 text-sm sm:text-base font-medium tracking-[-0.015em] whitespace-nowrap mix-blend-screen transition-opacity duration-150 border-0 shadow-none ring-0 cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 ${
                              isScrubbed || isCurrent
                                ? 'text-white opacity-100 font-semibold'
                                : 'text-white opacity-50 hover:opacity-90'
                            }`}
                          >
                            {PAGE_LABELS[id]}
                          </m.button>
                        );
                      })}
                    </m.nav>
                  )}
                </AnimatePresence>
              </div>
            </m.div>

            {/* Circular Dot Button with List Icon to Change Pages */}
            <m.button
              key="nav-dot"
              type="button"
              onClick={() => setMenuMode((prev) => (prev === 'closed' ? 'pages' : 'closed'))}
              aria-expanded={isOpen}
              aria-label={isOpen ? 'Close navigation menu' : 'Switch pages'}
              initial={{ opacity: 0, y: 72, scaleX: 0.72, scaleY: 1.18 }}
              animate={{ opacity: 1, y: 0, scaleX: 1, scaleY: 1 }}
              exit={{ opacity: 0, y: 40, scaleX: 0.84, scaleY: 0.92 }}
              whileTap={{ scaleX: 1.12, scaleY: 0.86 }}
              transition={{
                y: { type: 'spring', stiffness: 380, damping: 15, mass: 0.9, delay: 0.04 },
                scaleX: { type: 'spring', stiffness: 460, damping: 13, mass: 0.8 },
                scaleY: { type: 'spring', stiffness: 460, damping: 13, mass: 0.8 },
                opacity: { duration: 0.2, ease: 'easeOut' },
              }}
              style={PILL_SURFACE_STYLE}
              className="pointer-events-auto flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-black/45 border-0 shadow-none ring-0 cursor-pointer select-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {isOpen ? (
                  <m.span
                    key="icon-close"
                    initial={{ opacity: 0, rotate: -45, scale: 0.65 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 45, scale: 0.65 }}
                    transition={{ duration: 0.1, ease: 'easeOut' }}
                    className="flex items-center justify-center text-white mix-blend-screen"
                  >
                    <X className="w-5 h-5 sm:w-[22px] sm:h-[22px]" strokeWidth={2.2} />
                  </m.span>
                ) : (
                  <m.span
                    key="icon-list"
                    initial={{ opacity: 0, rotate: 45, scale: 0.65 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -45, scale: 0.65 }}
                    transition={{ duration: 0.1, ease: 'easeOut' }}
                    className="flex items-center justify-center text-white mix-blend-screen"
                  >
                    <List className="w-5 h-5 sm:w-[22px] sm:h-[22px]" strokeWidth={2.2} />
                  </m.span>
                )}
              </AnimatePresence>
            </m.button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

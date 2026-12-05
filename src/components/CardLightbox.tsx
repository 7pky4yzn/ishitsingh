import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  m,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { X } from 'lucide-react';

export interface AdditionalLightboxImage {
  src: string;
  alt: string;
}

export interface LightboxItem {
  src: string;
  alt: string;
  title?: string;
  description?: string;
  additionalImages?: AdditionalLightboxImage[];
}

const ParallaxProgressContext = createContext<MotionValue<number> | null>(null);

export function useResponsiveColumnCount(): 2 | 3 {
  const [cols, setCols] = useState<2 | 3>(() =>
    typeof window !== 'undefined' && window.matchMedia('(min-width: 640px)').matches ? 3 : 2,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const update = () => setCols(mq.matches ? 3 : 2);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return cols;
}

interface ParallaxGroupProps {
  className?: string;
  children: React.ReactNode;
}

export const ParallaxGroup: React.FC<ParallaxGroupProps> = ({ className = '', children }) => {
  const groupRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: groupRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 190,
    damping: 30,
    mass: 0.45,
  });

  return (
    <ParallaxProgressContext.Provider value={smoothProgress}>
      <div ref={groupRef} className={className}>
        {children}
      </div>
    </ParallaxProgressContext.Provider>
  );
};

interface ParallaxColumnProps {
  offsetRange: [number, number];
  className?: string;
  children: React.ReactNode;
}

export const ParallaxColumn: React.FC<ParallaxColumnProps> = (props) => {
  const ctxProgress = useContext(ParallaxProgressContext);
  if (ctxProgress) {
    return <ParallaxColumnInner {...props} progress={ctxProgress} />;
  }
  return <StandaloneParallaxColumn {...props} />;
};

const StandaloneParallaxColumn: React.FC<ParallaxColumnProps> = (props) => {
  const fallbackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: fallbackRef,
    offset: ['start end', 'end start'],
  });
  return <ParallaxColumnInner {...props} progress={scrollYProgress} containerRef={fallbackRef} />;
};

const ParallaxColumnInner: React.FC<
  ParallaxColumnProps & {
    progress: MotionValue<number>;
    containerRef?: React.RefObject<HTMLDivElement | null>;
  }
> = ({ offsetRange, className = '', children, progress, containerRef }) => {
  const prefersReducedMotion = useReducedMotion();
  const y = useTransform(progress, [0, 1], offsetRange);

  return (
    <div ref={containerRef} className="w-full">
      <m.div
        style={prefersReducedMotion ? undefined : { y }}
        className={`will-change-transform ${className}`}
      >
        {children}
      </m.div>
    </div>
  );
};

interface ParallaxCardMediaProps {
  src: string;
  alt: string;
  mode?: 'photo' | 'certificate';
  eager?: boolean;
}

export const ParallaxCardMedia: React.FC<ParallaxCardMediaProps> = ({
  src,
  alt,
  mode = 'photo',
  eager = false,
}) => {
  const ctxProgress = useContext(ParallaxProgressContext);
  if (ctxProgress) {
    return (
      <ParallaxCardMediaInner
        src={src}
        alt={alt}
        mode={mode}
        eager={eager}
        progress={ctxProgress}
      />
    );
  }
  return <StandaloneParallaxCardMedia src={src} alt={alt} mode={mode} eager={eager} />;
};

const StandaloneParallaxCardMedia: React.FC<ParallaxCardMediaProps> = (props) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  });
  return <ParallaxCardMediaInner {...props} progress={scrollYProgress} frameRef={frameRef} />;
};

const ParallaxCardMediaInner: React.FC<
  ParallaxCardMediaProps & {
    progress: MotionValue<number>;
    frameRef?: React.RefObject<HTMLDivElement | null>;
  }
> = ({ src, alt, mode = 'photo', eager = false, progress, frameRef }) => {
  const [failed, setFailed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const y = useTransform(
    progress,
    [0, 1],
    mode === 'certificate' ? ['-1.5%', '1.5%'] : ['-4.5%', '4.5%'],
  );

  const scaleClass = mode === 'certificate' ? 'scale-[1.035]' : 'scale-[1.11]';

  if (failed) {
    return <div ref={frameRef} className="w-full h-full bg-[#121215]" />;
  }

  return (
    <div ref={frameRef} className="relative w-full h-full overflow-hidden bg-[#121215]">
      <m.img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : 'low'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={prefersReducedMotion ? undefined : { y }}
        className={`w-full h-full object-cover object-center select-none pointer-events-none will-change-transform ${
          prefersReducedMotion ? '' : scaleClass
        }`}
      />
    </div>
  );
};

interface LightboxImageProps {
  src: string;
  alt: string;
  maxHeightVh: number;
  lazy?: boolean;
  onError?: () => void;
}

const LightboxImage: React.FC<LightboxImageProps> = ({
  src,
  alt,
  maxHeightVh,
  lazy = false,
  onError,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [ratio, setRatio] = useState<number | null>(null);

  useLayoutEffect(() => {
    setRatio(null);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0 && el.naturalHeight > 0) {
      setRatio(el.naturalWidth / el.naturalHeight);
    }
  }, [src]);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth > 0 && naturalHeight > 0) {
      setRatio(naturalWidth / naturalHeight);
    }
  };

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      fetchPriority={lazy ? 'low' : 'high'}
      draggable={false}
      referrerPolicy="no-referrer"
      onLoad={handleLoad}
      onClick={(e) => e.stopPropagation()}
      onError={onError}
      style={
        ratio
          ? {
              width: `min(90vw, 880px, calc(${maxHeightVh}vh * ${ratio}))`,
              height: 'auto',
            }
          : undefined
      }
      className={`block ${
        ratio
          ? 'h-auto'
          : `w-auto h-auto max-w-[90vw] md:max-w-[880px] ${
              maxHeightVh <= 68 ? 'max-h-[62vh] sm:max-h-[66vh]' : 'max-h-[84vh]'
            }`
      } ${
        lazy ? '[content-visibility:auto] [contain-intrinsic-size:auto_420px]' : ''
      } object-contain select-none rounded-xl shadow-2xl`}
    />
  );
};

interface CardSlideUpModalProps {
  item: LightboxItem | null;
  onClose: () => void;
}

export const CardSlideUpModal: React.FC<CardSlideUpModalProps> = ({ item, onClose }) => {
  const [mounted, setMounted] = useState(false);
  const [failed, setFailed] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setFailed(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [item?.src]);

  useEffect(() => {
    if (!item) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.dispatchEvent(new CustomEvent('card-lightbox-toggle', { detail: { open: true } }));

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.dispatchEvent(new CustomEvent('card-lightbox-toggle', { detail: { open: false } }));
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  if (!mounted) return null;

  const hasAdditional = Boolean(item?.additionalImages && item.additionalImages.length > 0);
  const hasTextBlock = Boolean(item?.title || item?.description);

  return createPortal(
    <AnimatePresence>
      {item && (
        <div
          key="card-slideup-overlay"
          ref={scrollContainerRef}
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          role="dialog"
          aria-modal="true"
          aria-label={item.alt}
          onClick={onClose}
          className={`fixed inset-0 z-[60] overflow-y-auto overscroll-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden flex justify-center px-4 sm:px-8 ${
            hasAdditional ? 'items-start py-10 sm:py-16' : 'items-center p-4 sm:p-8'
          }`}
        >
          {/* Scrim Backdrop */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="fixed inset-0 bg-black/84 backdrop-blur-md pointer-events-none"
          />

          {/* Subtle Close Button */}
          <m.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close card preview"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed top-5 right-5 z-[62] w-10 h-10 rounded-full bg-white/12 hover:bg-white/22 text-[#f5f5f7] backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer border-0 outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </m.button>

          {/* Card Sheet Sliding Up From Bottom and Sliding Back Down */}
          <m.div
            initial={{ y: '100vh', opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100vh', opacity: 0.92 }}
            transition={{ type: 'spring', stiffness: 300, damping: 32, mass: 0.85 }}
            {...(!hasAdditional
              ? {
                  drag: 'y' as const,
                  dragConstraints: { top: 0, bottom: 0 },
                  dragElastic: { top: 0.04, bottom: 0.7 },
                  onDragEnd: (_: MouseEvent | TouchEvent | PointerEvent, info: { offset: { y: number }; velocity: { y: number } }) => {
                    if (info.offset.y > 85 || info.velocity.y > 400) {
                      onClose();
                    }
                  },
                }
              : {})}
            className={`relative z-[61] max-w-[96vw] sm:max-w-[90vw] md:max-w-5xl flex flex-col items-center will-change-transform ${
              hasAdditional ? 'w-full pb-12' : 'max-h-[90vh] justify-center cursor-grab active:cursor-grabbing touch-pan-x'
            }`}
          >
            <div
              className={`relative flex flex-col items-center p-0 bg-transparent border-0 outline-none shadow-none ${
                hasAdditional ? 'gap-6 sm:gap-10 w-fit' : 'max-h-[88vh] max-w-full justify-center'
              }`}
            >
              {!failed ? (
                <LightboxImage
                  src={item.src}
                  alt={item.alt}
                  maxHeightVh={hasTextBlock ? 64 : 84}
                  onError={() => setFailed(true)}
                />
              ) : (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-64 h-48 bg-[#121215] rounded-xl flex items-center justify-center text-sm text-[#86868b]"
                >
                  {item.alt}
                </div>
              )}

              {hasTextBlock && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  className={`${
                    hasAdditional ? 'mt-1 sm:mt-2 mb-2 sm:mb-4' : 'mt-5 sm:mt-6'
                  } w-full max-w-md sm:max-w-lg text-center px-4 select-text`}
                >
                  {item.title && (
                    <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-[#f5f5f7]">
                      {item.title}
                    </h3>
                  )}
                  {item.description && (
                    <p className="mt-2 text-sm sm:text-[15px] leading-[1.55] font-normal tracking-[-0.01em] text-[#a1a1a6] [text-wrap:pretty]">
                      {item.description}
                    </p>
                  )}
                </div>
              )}

              {item.additionalImages?.map((extra, index) => (
                <LightboxImage
                  key={extra.src || index}
                  src={extra.src}
                  alt={extra.alt}
                  maxHeightVh={84}
                  lazy
                />
              ))}
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

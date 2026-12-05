import React, { useMemo, useState } from 'react';
import { m } from 'motion/react';
import { AboutBentoGrid } from './AboutBentoGrid';
import {
  CardSlideUpModal,
  type LightboxItem,
} from './CardLightbox';

interface VisualCardItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  description: string;
  additionalImages?: { src: string; alt: string }[];
  preserveEdges?: boolean;
}

interface CutoutItem extends VisualCardItem {
  label: string;
  scaleClass: string;
  isPoster?: boolean;
  noTilt?: boolean;
  hideTextOnExpand?: boolean;
}

const LIKE_CUTOUTS: CutoutItem[] = [
  {
    id: 'like-jet',
    label: 'Jets',
    src: `${import.meta.env.BASE_URL}images/$1`optimized/like-jet.webp',
    alt: 'Stealth fighter jet top-down silhouette cutout',
    title: 'Advanced Aviation & Jets',
    description: 'Fascinated by aerodynamic engineering, stealth design, and high-performance fighter aircraft.',
    scaleClass: 'scale-[1.04]',
  },
  {
    id: 'like-camera',
    label: 'Photography',
    src: `${import.meta.env.BASE_URL}images/$1`optimized/like-camera.webp',
    alt: 'Silver and black Fujifilm rangefinder camera cutout',
    title: 'Rangefinder Photography',
    description: 'Capturing candid moments, architectural lines, and moody lighting using analog and digital cameras.',
    scaleClass: 'scale-[1.28]',
    hideTextOnExpand: true,
    additionalImages: [
      { src: "assets/aistudio/287_5a7d785c.webp", alt: 'Photography by Ishit Singh — frame 287' },
      { src: "assets/aistudio/288_cec165f6.webp", alt: 'Photography by Ishit Singh — frame 288' },
      { src: "assets/aistudio/370__1__1ea45437.webp", alt: 'Photography by Ishit Singh — frame 370' },
      { src: "assets/aistudio/416_4371ba37.webp", alt: 'Photography by Ishit Singh — frame 416' },
      { src: "assets/aistudio/418_07662b5f.webp", alt: 'Photography by Ishit Singh — frame 418' },
      { src: "assets/aistudio/431__1__50041cbc.webp", alt: 'Photography by Ishit Singh — frame 431' },
      { src: "assets/aistudio/514__1__4d306942.webp", alt: 'Photography by Ishit Singh — frame 514' },
      { src: "assets/aistudio/515_6014fd5c.webp", alt: 'Photography by Ishit Singh — frame 515' },
      { src: "assets/aistudio/519_85db5b00.webp", alt: 'Photography by Ishit Singh — frame 519' },
      { src: "assets/aistudio/524_5aa78c73.webp", alt: 'Photography by Ishit Singh — frame 524' },
      { src: "assets/aistudio/643__1__33692500.webp", alt: 'Photography by Ishit Singh — frame 643' },
      { src: "assets/aistudio/678_a9e573cb.webp", alt: 'Photography by Ishit Singh — frame 678' },
      { src: "assets/aistudio/741_53fe0eab.webp", alt: 'Photography by Ishit Singh — frame 741' },
      { src: "assets/aistudio/751_bc1734f1.webp", alt: 'Photography by Ishit Singh — frame 751' },
      { src: "assets/aistudio/873_5d70378a.webp", alt: 'Photography by Ishit Singh — frame 873' },
      { src: "assets/aistudio/875_749ce6ef.webp", alt: 'Photography by Ishit Singh — frame 875' },
      { src: "assets/aistudio/890_2e86a42e.webp", alt: 'Photography by Ishit Singh — frame 890' },
      { src: "assets/aistudio/913_4e289e15.webp", alt: 'Photography by Ishit Singh — frame 913' },
      { src: "assets/aistudio/930_dbb373a2.webp", alt: 'Photography by Ishit Singh — frame 930' },
      { src: "assets/aistudio/945_0def2c34.webp", alt: 'Photography by Ishit Singh — frame 945' },
      { src: "assets/aistudio/948_0cc36d9b.webp", alt: 'Photography by Ishit Singh — frame 948' },
      { src: "assets/aistudio/1062_c80a1d37.webp", alt: 'Photography by Ishit Singh — frame 1062' },
      { src: "assets/aistudio/1065_831a8e1a.webp", alt: 'Photography by Ishit Singh — frame 1065' },
      { src: "assets/aistudio/1066_d952b4bf.webp", alt: 'Photography by Ishit Singh — frame 1066' },
      { src: "assets/aistudio/ccf7738c-cfab-4319-9728-46162ae33a55__1__2c7e1f56.webp", alt: 'Photography by Ishit Singh — silhouette frame' },
      { src: "assets/aistudio/IMG_20260714_163911_5ea83865.webp", alt: 'Photography by Ishit Singh — July 2026' },
      { src: "assets/aistudio/IMG_20260803_165432__1__ea7dd8dd.webp", alt: 'Photography by Ishit Singh — August 3, 2026' },
      { src: "assets/aistudio/IMG_20260808_155958_f38ee8c3.webp", alt: 'Photography by Ishit Singh — August 8, 2026' },
    ],
  },
  {
    id: 'like-airpods',
    label: 'Music',
    src: `${import.meta.env.BASE_URL}images/$1`optimized/like-airpods.webp',
    alt: 'Open white AirPods Pro charging case cutout',
    title: 'Music is what fuels me.',
    description: 'Here are some of my favorite albums',
    scaleClass: 'scale-[1.56]',
    additionalImages: [
      {
        src: "assets/aistudio/10000x0w-999__1__2db62036.webp",
        alt: 'Gorillaz — The Mountain album artwork',
      },
      {
        src: "assets/aistudio/10000x0w-999__2__98bf4bca.webp",
        alt: 'Karan Aujla — P-Pop Culture album artwork',
      },
      {
        src: "assets/aistudio/10000x0w-999__3__8783fb62.webp",
        alt: 'The Weeknd — Dawn FM album artwork',
      },
      {
        src: "assets/aistudio/10000x0w-999__4__0ef3db0d.webp",
        alt: 'Frank Ocean — Blonde album artwork',
      },
      {
        src: "assets/aistudio/10000x0w-999__5__b2cd97eb.webp",
        alt: 'Tame Impala — Currents album artwork',
      },
      {
        src: "assets/aistudio/10000x0w-999_cb7c66bd.webp",
        alt: 'Arctic Monkeys — AM album artwork',
      },
      {
        src: "assets/aistudio/10000x0w-999_1_25ea8ae7.webp",
        alt: 'Astronaut in silver suit standing on an analog audio console album artwork',
      },
    ],
  },
  {
    id: 'like-biryani',
    label: 'Biryani',
    src: `${import.meta.env.BASE_URL}images/$1`optimized/like-biryani.webp',
    alt: 'Top-down bowl of spiced chicken biryani with lime and garnish cutout',
    title: 'healing wealing kuch nhi hota, biryani khao aur so jao',
    description: 'The ultimate philosophy for life: skip the stress, enjoy good food, and get a solid night of rest.',
    scaleClass: 'scale-[0.84]',
  },
  {
    id: 'like-graphic-design',
    label: 'Graphic Design',
    src: `${import.meta.env.BASE_URL}images/$1`graphic-design.webp',
    alt: 'Red and blue typographic poster design by Ishit Singh',
    title: 'Typography & Poster Design',
    description: 'Exploring Swiss design principles, grid systems, and bold typographic poster compositions.',
    scaleClass: 'scale-[0.94]',
    isPoster: true,
    noTilt: true,
    hideTextOnExpand: true,
    additionalImages: [
      {
        src: "assets/aistudio/feminism_124248_513d3cb5.webp",
        alt: 'Aurat Woman bilingual typography poster by Ishit Singh',
      },
      {
        src: "assets/aistudio/Untitled-1-Recovered_2d569425.webp",
        alt: 'Bazaar Se Le Lenge blue graphic poster by Ishit Singh',
      },
      {
        src: "assets/aistudio/buddha_f79be676.webp",
        alt: 'Nothing to lose Kyuki Mera Kuch hai hi nahi Buddha poster by Ishit Singh',
      },
      {
        src: "assets/aistudio/holi.jpg_b73cd98d.webp",
        alt: 'Holi Yaar Devanagari typography poster by Ishit Singh',
      },
      {
        src: "assets/aistudio/nepal.jpg_35be1886.webp",
        alt: 'Nepal architectural mountain sunburst poster by Ishit Singh',
      },
    ],
  },
  {
    id: 'like-movies',
    label: 'Movies',
    src: `${import.meta.env.BASE_URL}images/$1`optimized/like-movies.webp',
    alt: 'Vintage Sony Trinitron CRT television cutout',
    title: 'Cinema & CRT Nostalgia',
    description: 'Studying cinematography, sci-fi storytelling, and vintage display aesthetics.',
    scaleClass: 'scale-[1.42]',
  },
];

function createRandomTilt(): number {
  const sign = Math.random() < 0.5 ? -1 : 1;
  const magnitude = 1.6 + Math.random() * 4.4;
  return Number((sign * magnitude).toFixed(2));
}

const StaticCutoutObject: React.FC<{
  item: CutoutItem;
  tilt: number;
  index: number;
  onSelect: (item: LightboxItem) => void;
}> = ({ item, tilt, index, onSelect }) => {
  const [failed, setFailed] = useState(false);

  return (
    <m.figure
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 22,
        delay: Math.min(index * 0.04, 0.2),
      }}
      className="w-[calc(50%-1rem)] sm:w-[calc(33.333%-1.75rem)] flex flex-col items-center bg-transparent border-0 m-0"
    >
      <button
        type="button"
        onClick={() =>
          onSelect({
            src: item.src,
            alt: item.alt,
            ...(item.hideTextOnExpand ? {} : { title: item.title, description: item.description }),
            additionalImages: item.additionalImages,
          })
        }
        aria-label={`Open ${item.alt}`}
        className="group relative w-full flex flex-col items-center bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none"
      >
        <m.div
          initial={{ rotate: tilt }}
          whileInView={{ rotate: tilt }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{
            type: 'spring',
            stiffness: 260,
            damping: 22,
            delay: Math.min(index * 0.04, 0.2),
          }}
          className="w-full h-[160px] sm:h-[220px] md:h-[195px] flex items-center justify-center overflow-visible transition-transform duration-200 group-hover:scale-105"
        >
          {!failed ? (
            item.isPoster ? (
              <div className={`h-full aspect-[3/4] border-0 overflow-hidden ${item.scaleClass}`}>
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setFailed(true)}
                  className="w-full h-full object-cover select-none pointer-events-none rounded-md"
                />
              </div>
            ) : (
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFailed(true)}
                className={`w-full h-full object-contain select-none pointer-events-none ${item.scaleClass}`}
              />
            )
          ) : (
            <div className="w-full h-full" />
          )}
        </m.div>

        <figcaption className="mt-4 md:mt-3.5 text-lg sm:text-xl md:text-[17px] font-medium tracking-[-0.02em] text-[#f5f5f7] group-hover:text-white transition-colors text-center">
          {item.label}
        </figcaption>
      </button>
    </m.figure>
  );
};

export function LifePage() {
  const likeTilts = useMemo(() => LIKE_CUTOUTS.map((item) => (item.noTilt ? 0 : createRandomTilt())), []);
  const [selectedCard, setSelectedCard] = useState<LightboxItem | null>(null);

  return (
    <main id="life-top" className="min-h-screen bg-black text-[#f5f5f7]">
      <CardSlideUpModal item={selectedCard} onClose={() => setSelectedCard(null)} />

      {/* Fullscreen Portrait */}
      <AboutBentoGrid />

      {/* About Me */}
      <section id="about" className="py-24 md:py-[108px] px-6 sm:px-12 lg:px-16 flex flex-col items-center justify-center">
        <m.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ type: 'spring', stiffness: 200, damping: 25 }}
          className="relative w-full max-w-5xl md:max-w-3xl mx-auto"
        >
          <div className="w-full flex flex-col items-start relative">
            <p className="text-2xl sm:text-3xl md:text-[30px] lg:text-[33px] font-medium md:font-semibold tracking-[-0.025em] md:tracking-[-0.035em] text-[#86868b] leading-[1.3] md:leading-[1.22] mb-10 md:mb-[42px] [text-wrap:pretty]">
              Hi, I’m Ishit Singh, a{' '}
              <span className="text-[#f5f5f7] font-semibold">passionate and curious individual</span>{' '}
              who enjoys turning ideas into meaningful digital experiences. I’m always eager to learn, explore new technologies, and improve my skills through hands-on projects.
            </p>

            <p className="text-2xl sm:text-3xl md:text-[30px] lg:text-[33px] font-medium md:font-semibold tracking-[-0.025em] md:tracking-[-0.035em] text-[#86868b] leading-[1.3] md:leading-[1.22] mb-10 md:mb-[42px] [text-wrap:pretty]">
              I believe good work comes from a combination of creativity, problem-solving, and continuous learning. Whether I’m building something from scratch, working on a challenging problem, or exploring a new concept, I focus on creating solutions that are{' '}
              <span className="text-[#f5f5f7] font-semibold">practical, thoughtful, and impactful</span>.
            </p>

            <p className="text-2xl sm:text-3xl md:text-[30px] lg:text-[33px] font-medium md:font-semibold tracking-[-0.025em] md:tracking-[-0.035em] text-[#86868b] leading-[1.3] md:leading-[1.22] mb-10 md:mb-[42px] [text-wrap:pretty]">
              Beyond technical skills, I value{' '}
              <span className="text-[#f5f5f7] font-semibold">consistency, adaptability, and attention to detail</span>. I’m constantly looking for opportunities to grow, collaborate with others, and take on projects that challenge me to think differently.
            </p>

            <p className="text-2xl sm:text-3xl md:text-[30px] lg:text-[33px] font-medium md:font-semibold tracking-[-0.025em] md:tracking-[-0.035em] text-[#86868b] leading-[1.3] md:leading-[1.22] [text-wrap:pretty]">
              I’m excited to{' '}
              <span className="text-[#f5f5f7] font-semibold">keep learning, building, and turning ideas into reality</span>.
            </p>
          </div>
        </m.div>
      </section>

      {/* Personal Information — Pure Typography */}
      <section id="info" aria-labelledby="personal-info-heading" className="pb-24 md:pb-[108px] px-6 sm:px-12 lg:px-16">
        <div className="w-full max-w-5xl md:max-w-3xl mx-auto">
          <m.h2
            id="personal-info-heading"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ type: 'spring', stiffness: 220, damping: 25 }}
            className="text-4xl sm:text-5xl md:text-[45px] font-semibold tracking-[-0.035em] text-[#f5f5f7] mb-12 md:mb-10"
          >
            Personal Information
          </m.h2>

          <m.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
            className="border-t border-white/10"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 py-8 md:py-9 border-b border-white/10">
              <div>
                <p className="text-[11px] md:text-[10px] font-semibold uppercase tracking-[0.08em] text-[#86868b] mb-2">
                  Aadhaar No.
                </p>
                <p className="text-xl sm:text-2xl md:text-[23px] font-medium tracking-[-0.02em] text-[#f5f5f7] tabular-nums">
                  3163 4381 1046
                </p>
              </div>

              <div>
                <p className="text-[11px] md:text-[10px] font-semibold uppercase tracking-[0.08em] text-[#86868b] mb-2">
                  Parents’ Names
                </p>
                <p className="text-xl sm:text-2xl md:text-[23px] font-medium tracking-[-0.02em] text-[#f5f5f7]">
                  Mr.Vimlesh Kumar Singh &amp; Mrs.Kanchan Lata
                </p>
              </div>
            </div>

            <div className="py-8 md:py-9 border-b border-white/10">
              <p className="text-[11px] md:text-[10px] font-semibold uppercase tracking-[0.08em] text-[#86868b] mb-3">
                Goals
              </p>
              <p className="text-2xl sm:text-3xl md:text-[27px] font-medium md:font-semibold tracking-[-0.025em] md:tracking-[-0.03em] text-[#86868b] leading-[1.32] md:leading-[1.26] [text-wrap:pretty]">
                 <span className="text-[#f5f5f7] font-semibold">Stay alive.</span> Do JEE, Stay alive
              </p>
            </div>

            <div className="py-8 md:py-9 border-b border-white/10">
              <p className="text-[11px] md:text-[10px] font-semibold uppercase tracking-[0.08em] text-[#86868b] mb-3">
                Strengths
              </p>
              <p className="text-2xl sm:text-3xl md:text-[27px] font-medium md:font-semibold tracking-[-0.025em] md:tracking-[-0.03em] text-[#86868b] leading-[1.32] md:leading-[1.26] [text-wrap:pretty]">
                Relentless curiosity, <span className="text-[#f5f5f7] font-semibold">Ability to survive, jo hoga dekha jaega mindset, lack of lack of confidence</span>
              </p>
            </div>

            <div className="py-8 md:py-9 border-b border-white/10">
              <p className="text-[11px] md:text-[10px] font-semibold uppercase tracking-[0.08em] text-[#86868b] mb-3">
                Weaknesses
              </p>
              <p className="text-2xl sm:text-3xl md:text-[27px] font-medium md:font-semibold tracking-[-0.025em] md:tracking-[-0.03em] text-[#86868b] leading-[1.32] md:leading-[1.26] [text-wrap:pretty]">
                Loses interest very quickly, Jo hota hai wo dekha nhi jaata <span className="text-[#f5f5f7] font-semibold">lack of lack of confidence</span>.
              </p>
            </div>
          </m.div>
        </div>
      </section>

      {/* What I like — Floating Cutout Visuals (No Cards, No Pop Out, No Expand) */}
      <section id="likes" aria-labelledby="what-i-like-heading" className="pb-28 md:pb-[120px] px-6 sm:px-12 lg:px-16">
        <div className="w-full max-w-5xl md:max-w-3xl mx-auto">
          <m.h2
            id="what-i-like-heading"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ type: 'spring', stiffness: 220, damping: 25 }}
            className="text-4xl sm:text-5xl md:text-[45px] font-semibold tracking-[-0.035em] text-[#f5f5f7] mb-12 md:mb-10"
          >
            What I like
          </m.h2>

          <div className="flex flex-wrap items-end justify-center gap-x-8 gap-y-12 sm:gap-x-10 sm:gap-y-12 md:gap-x-10 md:gap-y-12 py-2">
            {LIKE_CUTOUTS.map((item, index) => (
              <StaticCutoutObject
                key={item.id}
                item={item}
                tilt={likeTilts[index]}
                index={index}
                onSelect={setSelectedCard}
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default LifePage;

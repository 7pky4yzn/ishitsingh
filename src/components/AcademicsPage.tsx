import React, { useMemo, useState } from 'react';
import { m } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import {
  CardSlideUpModal,
  ParallaxCardMedia,
  ParallaxColumn,
  ParallaxGroup,
  useResponsiveColumnCount,
  type LightboxItem,
} from './CardLightbox';

const FAVORITE_TEACHER_IMG = "assets/aistudio/Untitled-1_b7a1bca1.webp";

interface AcademicDropdownSection {
  id: string;
  title: string;
  paragraphs: React.ReactNode[];
}

type CertificateOrientation = 'landscape' | 'portrait';

interface CertificateCardItem {
  id: string;
  src: string;
  alt: string;
  orientation: CertificateOrientation;
}

interface CertificateClassGroup {
  id: string;
  label: string;
  items: CertificateCardItem[];
}

function distributeIntoBalancedColumns(
  items: CertificateCardItem[],
  columnCount: number,
): CertificateCardItem[][] {
  const columns: CertificateCardItem[][] = Array.from({ length: columnCount }, () => []);
  const heights = Array.from({ length: columnCount }, () => 0);

  // Place taller portrait cards first so shorter landscape cards pack evenly underneath
  const ordered = [...items].sort((a, b) => {
    if (a.orientation === b.orientation) return 0;
    return a.orientation === 'portrait' ? -1 : 1;
  });

  for (const item of ordered) {
    let shortestIdx = 0;
    for (let i = 1; i < columnCount; i++) {
      if (heights[i] < heights[shortestIdx]) {
        shortestIdx = i;
      }
    }
    columns[shortestIdx].push(item);
    heights[shortestIdx] += (item.orientation === 'portrait' ? 4 / 3 : 3 / 4) + 0.06;
  }

  return columns;
}

const CERTIFICATE_CLASS_GROUPS: CertificateClassGroup[] = [
  {
    id: 'class-5',
    label: 'Class V',
    items: [
      {
        id: 'c5-science',
        src: '${import.meta.env.BASE_URL}images/certificates/class5-01-science.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Merit and Appreciation in Academics awarded to Ishit Singh of Class V Sec B for being best in Science',
        orientation: 'landscape',
      },
      {
        id: 'c5-english',
        src: '${import.meta.env.BASE_URL}images/certificates/class5-02-english.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Merit and Appreciation in Academics awarded to Ishit Singh of Class V Sec B for being best in English',
        orientation: 'landscape',
      },
      {
        id: 'c5-gk',
        src: '${import.meta.env.BASE_URL}images/certificates/class5-03-gk.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Merit and Appreciation in Academics awarded to Ishit Singh of Class V Sec B for being best in General Knowledge',
        orientation: 'landscape',
      },
      {
        id: 'c5-computer',
        src: '${import.meta.env.BASE_URL}images/certificates/class5-04-computer.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Merit and Appreciation in Academics awarded to Ishit Singh of Class V Sec B for being best in Computer Science',
        orientation: 'landscape',
      },
      {
        id: 'c5-rank3',
        src: '${import.meta.env.BASE_URL}images/certificates/class5-05-rank3.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Merit and Appreciation in Academics awarded to Ishit Singh of Class V Sec B for getting III Rank',
        orientation: 'landscape',
      },
      {
        id: 'c5-spoken-english',
        src: '${import.meta.env.BASE_URL}images/certificates/class5-06-spoken-english.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Appreciation awarded to Ishit Singh of Class V for being most proficient in Spoken English',
        orientation: 'landscape',
      },
    ],
  },
  {
    id: 'class-6',
    label: 'Class VI',
    items: [
      {
        id: 'c6-sunfest-quiz',
        src: '${import.meta.env.BASE_URL}images/certificates/class6-01-sunfest-quiz.webp',
        alt: 'Sunfest 2022 Citation of Participation awarded to Ishit Singh of Class VI-B for participating in the General Quiz',
        orientation: 'landscape',
      },
      {
        id: 'c6-virasat',
        src: '${import.meta.env.BASE_URL}images/certificates/class6-02-virasat.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Appreciation awarded to Ishit Singh for Annual Function 2022 Virasat',
        orientation: 'landscape',
      },
      {
        id: 'c6-spoken-english',
        src: '${import.meta.env.BASE_URL}images/certificates/class6-03-spoken-english.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Appreciation awarded to Ishit Singh of Class VI Sec B for best in Spoken English',
        orientation: 'landscape',
      },
      {
        id: 'c6-computer',
        src: '${import.meta.env.BASE_URL}images/certificates/class6-04-computer.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Merit and Appreciation awarded to Ishit Singh of Class VI Sec B for highest marks in Computer Science',
        orientation: 'landscape',
      },
      {
        id: 'c6-english',
        src: '${import.meta.env.BASE_URL}images/certificates/class6-05-english.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Merit and Appreciation awarded to Ishit Singh of Class VI Sec B for highest marks in English',
        orientation: 'landscape',
      },
      {
        id: 'c6-langwiz',
        src: '${import.meta.env.BASE_URL}images/certificates/class6-06-langwiz.webp',
        alt: 'LANGWIZ The Barry O Brien Show Citation of Excellence awarded to Ishit Singh for 3rd place on 29 October 2022',
        orientation: 'portrait',
      },
      {
        id: 'c6-kabaddi',
        src: '${import.meta.env.BASE_URL}images/certificates/class6-07-kabaddi.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Honour in Sports awarded to Ishit Singh of Class VI Sec B for Kabaddi Winner',
        orientation: 'portrait',
      },
    ],
  },
  {
    id: 'class-7',
    label: 'Class VII',
    items: [
      {
        id: 'c7-quiz-first',
        src: '${import.meta.env.BASE_URL}images/certificates/class7-01-quiz-first.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Appreciation awarded to Ishit Singh for 1st position in Quiz Competition on 27 July 2023',
        orientation: 'landscape',
      },
      {
        id: 'c7-spoken-english',
        src: '${import.meta.env.BASE_URL}images/certificates/class7-02-spoken-english.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Appreciation awarded to Ishit Singh of Class VII Sec B for being most proficient in Spoken English',
        orientation: 'landscape',
      },
      {
        id: 'c7-discussion',
        src: '${import.meta.env.BASE_URL}images/certificates/class7-03-discussion.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Appreciation awarded to Ishit Singh of Class VII Sec B for being best in Class Discussion',
        orientation: 'landscape',
      },
      {
        id: 'c7-indian-culture',
        src: '${import.meta.env.BASE_URL}images/certificates/class7-04-indian-culture.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Appreciation awarded to Ishit Singh of Class VII Sec B for Indian Culture',
        orientation: 'landscape',
      },
      {
        id: 'c7-lahartara-quiz',
        src: '${import.meta.env.BASE_URL}images/certificates/class7-05-lahartara-quiz.webp',
        alt: 'Sunbeam Quiz Festival Certificate awarded to Ishit Singh of Class VII for participating in General Quiz at Sunbeam Lahartara',
        orientation: 'portrait',
      },
      {
        id: 'c7-computer',
        src: '${import.meta.env.BASE_URL}images/certificates/class7-06-computer.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Academics and Cultural Activities awarded to Ishit Singh of Class VII Sec B for highest marks in Computer',
        orientation: 'portrait',
      },
      {
        id: 'c7-english',
        src: '${import.meta.env.BASE_URL}images/certificates/class7-07-english.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Academics and Cultural Activities awarded to Ishit Singh of Class VII Sec B for highest marks in English',
        orientation: 'portrait',
      },
      {
        id: 'c7-proficiency',
        src: '${import.meta.env.BASE_URL}images/certificates/class7-08-proficiency.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Academics and Cultural Activities awarded to Ishit Singh of Class VII Sec B for General Proficiency',
        orientation: 'portrait',
      },
    ],
  },
  {
    id: 'class-8',
    label: 'Class VIII',
    items: [
      {
        id: 'c8-logiqids',
        src: '${import.meta.env.BASE_URL}images/certificates/class8-01-logiqids.webp',
        alt: 'LogIQids Mental Aptitude Olympiad Certificate of Participation awarded to Ishit Singh of Class 8 for securing Zonal Rank 77',
        orientation: 'landscape',
      },
      {
        id: 'c8-langwiz',
        src: '${import.meta.env.BASE_URL}images/certificates/class8-02-langwiz.webp',
        alt: 'LANGWIZ The Barry O Brien Show Certificate of Participation awarded to Ishit Singh of Class VIII on 14 November 2024',
        orientation: 'landscape',
      },
      {
        id: 'c8-virasat',
        src: '${import.meta.env.BASE_URL}images/certificates/class8-03-virasat.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Appreciation awarded to Ishit Singh for Annual Function 2024 Virasat',
        orientation: 'landscape',
      },
      {
        id: 'c8-chronical-revisit',
        src: '${import.meta.env.BASE_URL}images/certificates/class8-04-chronical-revisit.webp',
        alt: 'Citation of Merit awarded to Ishit Singh for winning First Prize in Chronical Revisit Inter-School Online Competition',
        orientation: 'portrait',
      },
      {
        id: 'c8-huddle-quiz',
        src: '${import.meta.env.BASE_URL}images/certificates/class8-05-huddle-quiz.webp',
        alt: 'Critical Ideas Thought Huddle 2025 Citation of Excellence awarded to Ishit Singh for Lone Wolf Solo Sports and Entertainment Quiz',
        orientation: 'portrait',
      },
      {
        id: 'c8-all-rounder',
        src: '${import.meta.env.BASE_URL}images/certificates/class8-06-all-rounder.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Academics and Cultural Activities awarded to Ishit Singh of Class VIII Sec B for Being All Rounder in Class',
        orientation: 'portrait',
      },
    ],
  },
  {
    id: 'class-9',
    label: 'Class IX',
    items: [
      {
        id: 'c9-reading',
        src: '${import.meta.env.BASE_URL}images/certificates/class9-01-reading.webp',
        alt: 'Sunbeam School Robertsganj Discover the Joy of Reading certificate awarded to Ishit Singh for Reading Mahotsava 2025',
        orientation: 'landscape',
      },
      {
        id: 'c9-debate',
        src: '${import.meta.env.BASE_URL}images/certificates/class9-02-debate.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Academics and Cultural Activities awarded to Ishit Singh of Class IX Sec B for participating in Debate Competition',
        orientation: 'portrait',
      },
      {
        id: 'c9-spoken-english',
        src: '${import.meta.env.BASE_URL}images/certificates/class9-03-spoken-english.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Academics and Cultural Activities awarded to Ishit Singh of Class IX Sec B for being most proficient in Spoken English',
        orientation: 'portrait',
      },
      {
        id: 'c9-proficiency',
        src: '${import.meta.env.BASE_URL}images/certificates/class9-04-proficiency.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Academics and Cultural Activities awarded to Ishit Singh of Class IX Sec B for being best in General Proficiency',
        orientation: 'portrait',
      },
      {
        id: 'c9-english',
        src: '${import.meta.env.BASE_URL}images/certificates/class9-05-english.webp',
        alt: 'Sunbeam School Robertsganj Certificate of Academics and Cultural Activities awarded to Ishit Singh of Class IX Sec B for securing highest marks in English',
        orientation: 'portrait',
      },
    ],
  },
];

const ABOUT_PROSE_CLASS =
  'text-2xl sm:text-3xl md:text-[30px] lg:text-[33px] font-medium md:font-semibold tracking-[-0.025em] md:tracking-[-0.035em] text-[#86868b] leading-[1.3] md:leading-[1.22] [text-wrap:pretty]';

const EMPHASIS_CLASS = 'text-[#f5f5f7] font-semibold';

const ACADEMIC_DROPDOWNS: AcademicDropdownSection[] = [
  {
    id: 'english',
    title: 'English',
    paragraphs: [
      <React.Fragment key="eng-p1">
        English in Class X is honestly the one subject where I get to just vibe with{' '}
        <span className={EMPHASIS_CLASS}>good storytelling</span> instead of grinding through formulas. Whether we’re dissecting classic literature or diving into dystopian themes and character psychology, it hits pretty close to the kind of sci-fi and philosophical books I already read on my own. Outside of regular classwork, I put together creative writing pieces—like poetry and reflective essays—and even prepped a school assembly speech about how{' '}
        <span className={EMPHASIS_CLASS}>social media algorithms mess with youth agency</span>.
      </React.Fragment>,
      <React.Fragment key="eng-p2">
        Looking back at my notebook work and pre-board prep, I’ve gotten way better at{' '}
        <span className={EMPHASIS_CLASS}>structuring my thoughts cleanly</span> without overcomplicating things. Having cheat sheets under my desk glass and running through practice drafts helped me keep my pacing locked in during tests. It’s easily the subject where I get to be{' '}
        <span className={EMPHASIS_CLASS}>the most expressive</span>.
      </React.Fragment>,
    ],
  },
  {
    id: 'hindi-sanskrit',
    title: 'Hindi / Sanskrit',
    paragraphs: [
      <React.Fragment key="hs-p1">
        Hindi and Sanskrit are basically the bridge between{' '}
        <span className={EMPHASIS_CLASS}>classic rhythm and modern expression</span>. I really like how Hindi lets you capture raw emotion and everyday reality in poetry and stories, while Sanskrit shlokas pack crazy amounts of wisdom into just a few super-structured lines. For my portfolio, I wrote a few{' '}
        <span className={EMPHASIS_CLASS}>original Hindi couplets</span> and worked on grammar concept maps to keep everything organized.
      </React.Fragment>,
      <React.Fragment key="hs-p2">
        Reviewing my periodic tests and teacher feedback helped me clean up the tiny{' '}
        <em>matra</em> and grammar slips that used to cost me easy marks. Once you stop treating grammar like a chore and actually{' '}
        <span className={EMPHASIS_CLASS}>hear the rhythm in the verses</span>, reading and writing both languages becomes way smoother.
      </React.Fragment>,
    ],
  },
  {
    id: 'maths',
    title: 'Mathematics',
    paragraphs: [
      <React.Fragment key="mth-p1">
        Maths is great because there’s{' '}
        <span className={EMPHASIS_CLASS}>zero ambiguity</span>—either the logic works or it doesn’t. My foundation in maths has always been pretty solid, so Class X has mostly been about sharpening speed and locking in specific chapters like trigonometry, coordinate geometry, and quadratic equations. Outside of grinding through NCERT, Exemplar, and R.D. Sharma problem sets, I worked on a{' '}
        <span className={EMPHASIS_CLASS}>trigonometry project applying heights and distances</span> to real-world structures and built quick visual concept maps for revision.
      </React.Fragment>,
      <React.Fragment key="mth-p2">
        Checking my self-assessment sheets and pre-board papers showed me that whenever I drop marks, it’s almost never because I don’t know the concept—it’s just from{' '}
        <span className={EMPHASIS_CLASS}>rushing through calculations</span>. Slowing down for ten seconds to verify the final step fixed most of that.
      </React.Fragment>,
    ],
  },
  {
    id: 'science',
    title: 'Science',
    paragraphs: [
      <React.Fragment key="sci-p1">
        Science is where theory actually turns into{' '}
        <span className={EMPHASIS_CLASS}>stuff you can build and mess around with</span>. In Physics, learning about circuits, light, and electromagnetism connects directly to hardware tinkering—like wiring up an ESP32, messing with laser modules, or figuring out why a phone motherboard works the way it does. Between doing lab experiments in Chemistry, putting together detailed Biology chapter notes, and creating an art-integrated geometry project, the{' '}
        <span className={EMPHASIS_CLASS}>hands-on work</span> made everything click way faster than just reading a textbook.
      </React.Fragment>,
      <React.Fragment key="sci-p2">
        Looking at my lab records and pre-board scores, I’ve learned that{' '}
        <span className={EMPHASIS_CLASS}>precision matters</span>—clean ray diagrams, balanced equations, and exact terms make all the difference. Science keeps me curious and lets me test how things actually work in the real world.
      </React.Fragment>,
    ],
  },
  {
    id: 'social-science',
    title: 'Social Science',
    paragraphs: [
      <React.Fragment key="ss-p1">
        Social Science makes way more sense once you stop treating it like a wall of dates and see it as{' '}
        <span className={EMPHASIS_CLASS}>the backstory to how the modern world operates</span>. Whether we’re tracing historical movements, looking at how power-sharing works, or studying markets and consumer rights, it connects directly to real life. For my internal assessments, I put together project files on "Market of Goods" in History and "Consumer Rights" in Economics—and even illustrated them with my own{' '}
        <span className={EMPHASIS_CLASS}>three-panel minimal humor comic strips</span>.
      </React.Fragment>,
      <React.Fragment key="ss-p2">
        Going through my notebook assessments and mock tests taught me that linking geography, economics, and history together in an answer scores way better than just memorizing facts. Plus, getting to portray{' '}
        <span className={EMPHASIS_CLASS}>Periyar E.V. Ramasamy</span> in our school historical dialogue competition made the history part genuinely fun to bring to life.
      </React.Fragment>,
    ],
  },
  {
    id: 'ai',
    title: 'Artificial Intelligence',
    paragraphs: [
      <React.Fragment key="ai-p1">
        Artificial Intelligence is easily the closest subject to{' '}
        <span className={EMPHASIS_CLASS}>what I actually enjoy building outside of school</span>. Learning the AI Project Cycle—problem scoping, cleaning datasets, training models, and checking ethics—pulls back the curtain on how smart systems and algorithms actually run under the hood. Alongside practicing Python logic and working through data exploration exercises, I looked into{' '}
        <span className={EMPHASIS_CLASS}>AI ethics, privacy</span>, and how algorithms shape what we see online.
      </React.Fragment>,
      <React.Fragment key="ai-p2">
        Through practicals and peer feedback, the biggest takeaway for me was that{' '}
        <span className={EMPHASIS_CLASS}>clean data and good system design</span> matter way more than just writing lines of code. Since I already enjoy designing apps, interfaces, and custom hardware builds, AI feels like a natural extension of how I like to think and create.
      </React.Fragment>,
    ],
  },
];

function ResilientGalleryImage({
  src,
  alt,
  title,
  className,
}: {
  src: string;
  alt: string;
  title: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#141418] to-[#0a0a0c] flex items-center justify-center p-6 text-center">
        <p className="text-sm font-medium text-[#86868b]">{title}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

const MOBILE_CERT_PARALLAX: [number, number][] = [
  [10, -10],
  [-10, 10],
];

const DESKTOP_CERT_PARALLAX: [number, number][] = [
  [14, -14],
  [-10, 10],
  [18, -18],
];

const CertificateCard: React.FC<{
  item: CertificateCardItem;
  onSelect: (item: LightboxItem) => void;
}> = ({ item, onSelect }) => {
  const aspectClass = item.orientation === 'portrait' ? 'aspect-[3/4]' : 'aspect-[4/3]';

  return (
    <button
      type="button"
      onClick={() => onSelect({ src: item.src, alt: item.alt })}
      aria-label={`Open ${item.alt}`}
      className={`relative block w-full ${aspectClass} rounded-lg overflow-hidden bg-[#121215] border-0 p-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40`}
    >
      <ParallaxCardMedia src={item.src} alt={item.alt} mode="certificate" />
    </button>
  );
};

const CertificateClassSection: React.FC<{
  group: CertificateClassGroup;
  onSelect: (item: LightboxItem) => void;
}> = ({ group, onSelect }) => {
  const columnCount = useResponsiveColumnCount();
  const columns = useMemo(
    () => distributeIntoBalancedColumns(group.items, columnCount),
    [group.items, columnCount],
  );
  const offsets = columnCount === 2 ? MOBILE_CERT_PARALLAX : DESKTOP_CERT_PARALLAX;

  return (
    <div>
      <h3 className="text-xl sm:text-2xl md:text-[21px] font-semibold tracking-[-0.025em] text-[#86868b] mb-5 sm:mb-6 md:mb-5">
        {group.label}
      </h3>

      <ParallaxGroup
        className={`grid items-start ${
          columnCount === 2
            ? 'grid-cols-2 gap-3'
            : 'grid-cols-3 gap-4 md:gap-3.5'
        }`}
      >
        {columns.map((col, colIndex) => (
          <ParallaxColumn
            key={colIndex}
            offsetRange={offsets[colIndex]}
            className="flex flex-col gap-3 sm:gap-4 md:gap-3.5"
          >
            {col.map((item) => (
              <CertificateCard key={item.id} item={item} onSelect={onSelect} />
            ))}
          </ParallaxColumn>
        ))}
      </ParallaxGroup>
    </div>
  );
};

export function AcademicsPage() {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    english: true,
  });
  const [selectedCard, setSelectedCard] = useState<LightboxItem | null>(null);

  const toggleSection = (id: string) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <main id="subjects" className="min-h-screen bg-black text-[#f5f5f7]">
      <CardSlideUpModal item={selectedCard} onClose={() => setSelectedCard(null)} />

      <div className="pt-24 md:pt-[108px] pb-12 md:pb-12 px-6 sm:px-12 lg:px-16">
        <div className="w-full max-w-5xl md:max-w-3xl mx-auto">
          <m.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 25 }}
            className="text-4xl sm:text-5xl md:text-[45px] font-semibold tracking-[-0.035em] text-[#f5f5f7] mb-12 md:mb-12"
          >
            Academics
          </m.h1>

          {/* Subject Dropdowns */}
          <div className="border-t border-white/10">
            {ACADEMIC_DROPDOWNS.map((section) => {
              const isOpen = Boolean(openIds[section.id]);
              return (
                <div key={section.id} className="border-b border-white/10">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`dropdown-panel-${section.id}`}
                    onClick={() => toggleSection(section.id)}
                    className="w-full py-7 md:py-[27px] flex items-center justify-between gap-6 text-left cursor-pointer group focus-visible:outline-none"
                  >
                    <span className="text-2xl sm:text-3xl md:text-[30px] font-semibold tracking-[-0.03em] leading-[1.2] text-[#f5f5f7] group-hover:text-white transition-colors">
                      {section.title}
                    </span>
                    <ChevronDown
                      className={`w-6 h-6 md:w-[18px] md:h-[18px] text-[#86868b] group-hover:text-[#f5f5f7] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    id={`dropdown-panel-${section.id}`}
                    className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-12 md:pb-12 pt-2">
                        {section.paragraphs.map((paragraph, index) => (
                          <p
                            key={index}
                            className={`${ABOUT_PROSE_CLASS} ${
                              index < section.paragraphs.length - 1 ? 'mb-10 md:mb-[42px]' : ''
                            }`}
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Favorite Teacher Heading */}
          <div id="teacher" className="mt-24 md:mt-[108px]">
            <m.h2
              id="favorite-teacher-heading"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ type: 'spring', stiffness: 220, damping: 25 }}
              className="text-4xl sm:text-5xl md:text-[45px] font-semibold tracking-[-0.035em] text-[#f5f5f7]"
            >
              Favorite Teacher
            </m.h2>
          </div>
        </div>
      </div>

      {/* Full-Width Favorite Teacher Image */}
      <div className="w-full h-[65vh] sm:h-[75vh] md:h-[72vh] lg:h-[78vh] overflow-hidden bg-black">
        <ResilientGalleryImage
          src={FAVORITE_TEACHER_IMG}
          alt="Raman Sir"
          title="Raman Sir"
          className="w-full h-full object-cover object-[72%_22%] select-none"
        />
      </div>

      <div className="pt-16 pb-28 md:pt-[72px] md:pb-[120px] px-6 sm:px-12 lg:px-16">
        <div className="w-full max-w-5xl md:max-w-3xl mx-auto">
          {/* Favorite Teacher Prose */}
          <section aria-labelledby="favorite-teacher-heading">
            <m.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ type: 'spring', stiffness: 200, damping: 25 }}
            >
              <p className="text-xl sm:text-2xl md:text-[23px] font-normal tracking-[-0.02em] text-[#f5f5f7] mb-8 md:mb-10 leading-[1.4]">
                Raman Sir,
              </p>

              <p className={ABOUT_PROSE_CLASS + ' mb-10 md:mb-[42px]'}>
                Even though I have used AI to write all the text blocks on this portfolio, I wanted to hand write (or hand type? idk) something for you.
              </p>

              <p className={ABOUT_PROSE_CLASS + ' mb-10 md:mb-[42px]'}>
                Now, I haven't had a lot of opportunities to have a very specific conversation about any specific topic (although I would love to have one, after all there aren't many folks for me to talk to) yet I find you very fascinating. Now I don't know if it's because of your kindness that I see in your eyes or the intellect that you have, or both, as I find it very difficult to accept that I actually have developed an interest in history and politics overall.
              </p>

              <p className={ABOUT_PROSE_CLASS}>
                I've also learnt to see my life in a more poetic way, rather than taking stuff too seriously. So, yeah, this isn't a lot, but it is what it is, waise bhi what is life, if not a collection of futures we imagine ourselves in drinking chai and having convos on vote chori ;)
              </p>
            </m.div>
          </section>

          {/* Certificates — Class-wise Gap-Free Aspect-Matched Grid */}
          <section id="certificates" aria-labelledby="certificates-heading" className="mt-24 md:mt-[108px]">
            <m.h2
              id="certificates-heading"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ type: 'spring', stiffness: 220, damping: 25 }}
              className="text-4xl sm:text-5xl md:text-[45px] font-semibold tracking-[-0.035em] text-[#f5f5f7] mb-12 md:mb-10"
            >
              Certificates
            </m.h2>

            <div className="space-y-16 md:space-y-14">
              {CERTIFICATE_CLASS_GROUPS.map((group) => (
                <CertificateClassSection
                  key={group.id}
                  group={group}
                  onSelect={setSelectedCard}
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default AcademicsPage;

import React, { useMemo, useState } from 'react';
import {
  CardSlideUpModal,
  ParallaxCardMedia,
  ParallaxColumn,
  ParallaxGroup,
  useResponsiveColumnCount,
  type LightboxItem,
} from './CardLightbox';

type GalleryOrientation = 'landscape' | 'portrait' | 'square';

interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  title: string;
  description: string;
  orientation: GalleryOrientation;
  preserveEdges?: boolean;
}

const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'sunfest-study-prep',
    src: '/assets/aistudio/IMG-20220729-WA0008_77585c27.webp',
    alt: 'Students studying and highlighting notes together on floor mats during the Sunfest 2022 trip',
    title: 'Sunfest Study Session',
    description: 'Students collaborating and highlighting notes together on floor mats during the Sunfest 2022 inter-school trip.',
    orientation: 'landscape',
  },
  {
    id: 'sunfest-bus-trip',
    src: '/assets/aistudio/IMG-20220729-WA0018_51ac386f.webp',
    alt: 'Co-curricular group bus ride with classmates and teachers on the way to Sunfest 2022',
    title: 'Sunfest Coach Ride',
    description: 'Co-curricular group bus journey with classmates and faculty on the way to Sunfest 2022.',
    orientation: 'landscape',
    preserveEdges: true,
  },
  {
    id: 'sunfest-booth',
    src: '/assets/aistudio/IMG-20220730-WA0025_b2f9eb8d.webp',
    alt: 'Classmates posing together at the Sunfest 2022 photo booth',
    title: 'Sunfest Photo Booth',
    description: 'Classmates posing together at the commemorative photo booth during Sunfest 2022.',
    orientation: 'portrait',
    preserveEdges: true,
  },
  {
    id: 'sunfest-aquazone-group',
    src: '/assets/aistudio/IMG-20220730-WA0027_0d656623.webp',
    alt: 'Large group photo of students and teachers on the steps at Sunfest 2022',
    title: 'Sunfest Delegation Group',
    description: 'Full delegation group photo of students and supervising teachers gathered on the steps at Sunfest 2022.',
    orientation: 'landscape',
    preserveEdges: true,
  },
  {
    id: 'hindi-ail-collage',
    src: '/assets/aistudio/IMG-20240511-WA0003_b050178c.webp',
    alt: 'Art Integrated Learning Hindi drama collage for Saccha Teerthyatri classroom performance',
    title: 'Hindi Art Integrated Drama',
    description: 'Art Integrated Learning Hindi drama project and character collage prepared for the Saccha Teerthyatri classroom performance.',
    orientation: 'square',
    preserveEdges: true,
  },
  {
    id: 'sunbeam-podium-presentation',
    src: '/assets/aistudio/Insta_Saver__sunbeamschoolrobertsganj_carousel_Ddd1eHDEgOV_image_1440x1080_11_3e8c2713.jpg',
    alt: 'Ishit Singh speaking at the Sunbeam School Robertsganj podium during a school event',
    title: 'Sunbeam Podium Presentation',
    description: 'Addressing the school assembly from the official Sunbeam School Robertsganj podium.',
    orientation: 'landscape',
    preserveEdges: true,
  },
  {
    id: 'debate-opposition-bench',
    src: '/assets/aistudio/IMG-20251113-WA0009_49a6f7a6.webp',
    alt: 'Ishit Singh seated on the Opposition bench during the school debate and youth parliament session',
    title: 'Youth Parliament Opposition Bench',
    description: 'Seated on the Opposition bench during the school debate and youth parliament session, preparing arguments and rebuttals.',
    orientation: 'landscape',
    preserveEdges: true,
  },
  {
    id: 'debate-leader-opposition',
    src: '/assets/aistudio/IMG-20251113-WA0010_e70deb65.webp',
    alt: 'Leader of Opposition addressing the assembly with Ishit Singh at the Opposition desk',
    title: 'Debate Assembly Session',
    description: 'Leader of Opposition addressing the assembly with Ishit Singh at the Opposition desk during the annual school debate tournament.',
    orientation: 'landscape',
    preserveEdges: true,
  },
  {
    id: 'podium-assembly-speech',
    src: '/assets/aistudio/Screenshot_5-12-2026_15220_www.instagram.com_d6b323b3.jpeg',
    alt: 'Ishit Singh at the Sunbeam School podium delivering a speech during school assembly',
    title: 'Assembly Speech at Podium',
    description: 'Delivering a speech from the Sunbeam School podium during school assembly.',
    orientation: 'landscape',
    preserveEdges: true,
  },
];

const MOBILE_GALLERY_PARALLAX: [number, number][] = [
  [12, -12],
  [-12, 12],
];

const DESKTOP_GALLERY_PARALLAX: [number, number][] = [
  [16, -16],
  [-12, 12],
  [20, -20],
];

function getOrientationHeight(orientation: GalleryOrientation): number {
  if (orientation === 'portrait') return 4 / 3;
  if (orientation === 'square') return 1;
  return 3 / 4;
}

function distributeGalleryColumns(items: GalleryPhoto[], columnCount: number): GalleryPhoto[][] {
  const columns: GalleryPhoto[][] = Array.from({ length: columnCount }, () => []);
  const heights = Array.from({ length: columnCount }, () => 0);

  const ordered = [...items].sort(
    (a, b) => getOrientationHeight(b.orientation) - getOrientationHeight(a.orientation),
  );

  for (const item of ordered) {
    let shortestIdx = 0;
    for (let i = 1; i < columnCount; i++) {
      if (heights[i] < heights[shortestIdx]) {
        shortestIdx = i;
      }
    }
    columns[shortestIdx].push(item);
    heights[shortestIdx] += getOrientationHeight(item.orientation) + 0.06;
  }

  return columns;
}

const ASPECT_CLASS_MAP: Record<GalleryOrientation, string> = {
  landscape: 'aspect-[4/3]',
  portrait: 'aspect-[3/4]',
  square: 'aspect-square',
};

const GalleryCard: React.FC<{
  photo: GalleryPhoto;
  eager: boolean;
  onSelect: (item: LightboxItem) => void;
}> = ({ photo, eager, onSelect }) => {
  return (
    <button
      type="button"
      onClick={() =>
        onSelect({
          src: photo.src,
          alt: photo.alt,
        })
      }
      aria-label={`Open ${photo.alt}`}
      className={`relative block w-full ${ASPECT_CLASS_MAP[photo.orientation]} rounded-lg overflow-hidden bg-[#121215] border-0 p-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40`}
    >
      <ParallaxCardMedia
        src={photo.src}
        alt={photo.alt}
        mode={photo.preserveEdges ? 'certificate' : 'photo'}
        eager={eager}
      />
    </button>
  );
};

export function GalleryPage() {
  const [selectedPhoto, setSelectedPhoto] = useState<LightboxItem | null>(null);
  const columnCount = useResponsiveColumnCount();
  const columns = useMemo(
    () => distributeGalleryColumns(GALLERY_PHOTOS, columnCount),
    [columnCount],
  );
  const offsets = columnCount === 2 ? MOBILE_GALLERY_PARALLAX : DESKTOP_GALLERY_PARALLAX;

  return (
    <main className="min-h-[115vh] w-full bg-black flex items-center justify-center py-24 sm:py-28 pb-36 px-5 sm:px-12 lg:px-16">
      <CardSlideUpModal item={selectedPhoto} onClose={() => setSelectedPhoto(null)} />

      <div className="w-full max-w-5xl md:max-w-3xl mx-auto">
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
              {col.map((photo, idx) => (
                <GalleryCard
                  key={photo.id}
                  photo={photo}
                  eager={idx === 0}
                  onSelect={setSelectedPhoto}
                />
              ))}
            </ParallaxColumn>
          ))}
        </ParallaxGroup>
      </div>
    </main>
  );
}

export default GalleryPage;

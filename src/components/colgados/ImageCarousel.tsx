import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  images: string[];
  alt: string;
}

// Galería de un bloque de colgados: foto principal + miniaturas debajo,
// contador y flechas agrupadas en la esquina. Con una sola foto, sin controles.
export default function ImageCarousel({ images, alt }: Props) {
  const multiple = images.length > 1;
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: multiple, active: multiple });
  const [selected, setSelected] = useState(0);

  const onSelect = useCallback(() => {
    if (emblaApi) setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div>
      <div className="group relative overflow-hidden rounded-2xl bg-gray-100 aspect-[4/3] shadow-sm">
        <div className="h-full" ref={emblaRef}>
          <div className="flex h-full">
            {images.map((src, i) => (
              <div key={src} className="relative flex-none w-full h-full">
                <img
                  src={src}
                  alt={multiple ? `${alt} — foto ${i + 1}` : alt}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {multiple && (
          <>
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />

            <span className="absolute left-4 bottom-4 text-xs tracking-[0.2em] text-white/90">
              {String(selected + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
            </span>

            <div className="absolute right-4 bottom-4 flex gap-2">
              <button
                type="button"
                onClick={() => emblaApi?.scrollPrev()}
                aria-label="Foto anterior"
                className="w-9 h-9 rounded-full border border-white/70 text-white flex items-center justify-center backdrop-blur-sm hover:bg-white hover:text-gray-900 transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => emblaApi?.scrollNext()}
                aria-label="Foto siguiente"
                className="w-9 h-9 rounded-full border border-white/70 text-white flex items-center justify-center backdrop-blur-sm hover:bg-white hover:text-gray-900 transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </>
        )}
      </div>

      {multiple && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => emblaApi?.scrollTo(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === selected}
              className={`relative flex-none w-16 h-12 md:w-20 md:h-14 rounded-lg overflow-hidden transition-all ${
                i === selected ? 'ring-2 ring-offset-2 opacity-100' : 'opacity-50 hover:opacity-80'
              }`}
              style={i === selected ? ({ '--tw-ring-color': '#d4a843' } as React.CSSProperties) : undefined}
            >
              <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { hangingExamples } from '../colgados/hangingExamples';
import ExampleImage from '../colgados/ExampleImage';
import { useSiteConfig } from '../../hooks/useBanners';

const ease = [0.25, 0.1, 0.25, 1] as const;

export default function HangingSystemsTeaser() {
  const { data: config } = useSiteConfig();
  const photos = hangingExamples
    .map((ex) => ({ key: ex.key, title: ex.title, image: config?.[ex.key] }))
    .filter((ex): ex is typeof ex & { image: string } => !!ex.image);

  return (
    <section className="bg-gray-50 border-y border-gray-100">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease }}
        className="max-w-7xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-8 md:gap-12 items-center"
      >
        <div>
          <div className="flex items-center gap-4 mb-3">
            <div className="w-8 h-px" style={{ backgroundColor: '#d4a843' }} />
            <span className="text-xs font-semibold tracking-[0.3em] uppercase text-gray-400">A medida</span>
          </div>
          <h2
            className="text-4xl md:text-5xl text-gray-900"
            style={{ fontFamily: 'Cormorant Garamond, Georgia, serif', fontWeight: 300 }}
          >
            Sistema de colgados
          </h2>
          <p className="text-gray-500 mt-3 mb-8 max-w-md">
            Para pared o Durlock, en diferentes colores y medidas. Contanos cómo es tu local y te pasamos un presupuesto sin cargo.
          </p>
          <Link
            to="/colgados"
            className="inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-medium px-6 py-3 rounded-full transition-colors"
          >
            Ver sistema de colgados →
          </Link>
        </div>

        {photos.length > 0 && (
          <Link to="/colgados" className={`grid gap-3 md:gap-4 ${photos.length === 1 ? 'grid-cols-1' : photos.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`} aria-label="Ver sistema de colgados">
            {photos.map((ex) => (
              <div key={ex.key} className="group relative overflow-hidden rounded-2xl bg-gray-100 aspect-[3/4]">
                <ExampleImage src={ex.image} alt={ex.title} />
              </div>
            ))}
          </Link>
        )}
      </motion.div>
    </section>
  );
}

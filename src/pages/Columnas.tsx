import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { useSiteConfig } from '../hooks/useBanners';
import { useColumnas } from '../hooks/useColumnas';
import { trackWhatsAppClick } from '../lib/analytics';
import ImageCarousel from '../components/columnas/ImageCarousel';

const FALLBACK_NUMBER = '541154081774';

const ease = [0.25, 0.1, 0.25, 1] as const;

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.554 4.118 1.528 5.849L0 24l6.335-1.508A11.934 11.934 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.9a9.87 9.87 0 01-5.031-1.374l-.361-.214-3.741.981.998-3.648-.235-.374A9.861 9.861 0 012.1 12C2.1 6.532 6.532 2.1 12 2.1c5.469 0 9.9 4.432 9.9 9.9 0 5.469-4.431 9.9-9.9 9.9z" />
    </svg>
  );
}


export default function Columnas() {
  const { data: config } = useSiteConfig();
  const { data: columnas = [], isLoading } = useColumnas();
  const number = (config?.whatsapp ?? FALLBACK_NUMBER).replace(/\D/g, '');

  // El mensaje incluye el título del bloque para saber qué modelo le interesa al cliente
  const waLink = (title: string) =>
    `https://wa.me/${number}?text=${encodeURIComponent(`Hola! Quiero pedir un presupuesto para el "${title}".`)}`;

  // Solo se muestran los bloques con al menos una foto
  const blocks = columnas.filter((c) => c.images.length > 0);

  return (
    <>
      <Helmet>
        <title>Sistema de columnas a medida — Cristal Equipamiento Comercial</title>
        <meta name="description" content="Sistemas de exhibición para locales comerciales, ideales para instalación en pared o de piso a pared. Disponibles en diferentes medidas. Pedí tu presupuesto sin cargo por WhatsApp." />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease }}
          className="mb-12"
        >
          <div className="flex items-center gap-4 mb-3">
            <div className="w-8 h-px" style={{ backgroundColor: '#d4a843' }} />
            <span className="text-xs font-semibold tracking-[0.3em] uppercase text-gray-400">A medida</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>
          <h1
            className="text-4xl md:text-5xl text-gray-900"
            style={{ fontFamily: 'Cormorant Garamond, Georgia, serif', fontWeight: 300 }}
          >
            Sistema de columnas
          </h1>
          <p className="text-gray-500 mt-3 max-w-2xl">
            Sistemas de exhibición para locales comerciales, ideales para instalación en pared o de piso a pared. Disponibles en diferentes medidas. Mirá algunos ejemplos y pedinos un presupuesto sin cargo.
          </p>
        </motion.div>

        {isLoading && <p className="text-sm text-gray-400">Cargando...</p>}

        <div className="space-y-20 md:space-y-28">
          {blocks.map((block, i) => {
            const reversed = i % 2 === 1;
            return (
              <motion.section
                key={block.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, ease }}
                className="grid md:grid-cols-12 gap-8 md:gap-12 items-center"
              >
                <div className={`md:col-span-7 ${reversed ? 'md:order-2' : ''}`}>
                  <ImageCarousel images={block.images} alt={block.title} />
                </div>

                <div className="md:col-span-5">
                  <div className="flex items-baseline gap-4">
                    <span
                      className="text-5xl leading-none"
                      style={{ color: '#d4a843', fontFamily: 'Cormorant Garamond, Georgia, serif', fontWeight: 300 }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1 h-px bg-gray-200" />
                  </div>

                  <h2
                    className="mt-4 text-3xl md:text-4xl text-gray-900 leading-tight"
                    style={{ fontFamily: 'Cormorant Garamond, Georgia, serif', fontWeight: 300 }}
                  >
                    {block.title}
                  </h2>

                  {(block.subtitle || block.features.length > 0) && (
                    <div className="mt-6">
                      {block.subtitle && (
                        <p className="text-[11px] font-semibold tracking-[0.3em] uppercase mb-3" style={{ color: '#d4a843' }}>
                          {block.subtitle}
                        </p>
                      )}
                      {block.features.length > 0 && (
                        <dl className="divide-y divide-gray-100 border-y border-gray-100">
                          {block.features.map((f, j) => (
                            <div key={j} className="py-3 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4">
                              <dt className="text-sm font-medium text-gray-900">{f.title}</dt>
                              <dd className="text-sm text-gray-500">{f.detail}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                  )}

                  <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <a
                      href={waLink(block.title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackWhatsAppClick('presupuesto_columnas')}
                      className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-medium px-6 py-3 rounded-full shadow-md transition-colors"
                    >
                      <WaIcon />
                      Pedir presupuesto
                    </a>
                    <span className="text-xs text-gray-400">Sin cargo · Te respondemos por WhatsApp</span>
                  </div>
                </div>
              </motion.section>
            );
          })}
        </div>

        <div className="mt-16 rounded-2xl bg-gray-50 border border-gray-100 p-8 md:p-10 text-center">
          <p className="text-gray-700 mb-5">¿Necesitás otro tipo de sistema o tenés las medidas de tu local? Contanos y te armamos un presupuesto.</p>
          <a
            href={`https://wa.me/${number}?text=${encodeURIComponent('Hola! Quiero pedir un presupuesto para un sistema de columnas.')}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick('presupuesto_columnas')}
            className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-medium px-6 py-3 rounded-full shadow-md transition-colors"
          >
            <WaIcon />
            Pedir presupuesto
          </a>
        </div>
      </div>
    </>
  );
}

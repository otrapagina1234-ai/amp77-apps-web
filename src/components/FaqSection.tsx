import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { SUPPORT_EMAIL, YOUTUBE_CHANNEL_URL } from '../types/app';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  actionLabel?: string;
  actionHref?: string;
  actionExternal?: boolean;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'gratuitas',
    question: '¿Las aplicaciones de AMP77 Apps son gratuitas?',
    answer:
      'Sí. Puedes descargar y probar nuestras aplicaciones desde Google Play sin coste inicial. En la ficha de cada app en la tienda verás siempre los detalles actualizados sobre funciones y anuncios.',
  },
  {
    id: 'prueba-cerrada',
    question: '¿Qué significa que una app esté en prueba cerrada?',
    answer:
      'Antes de publicarse para todo el mundo, Google Play exige una fase privada con usuarios autorizados. Pulsa «Solicitar acceso» para enviarnos tu correo de Google Play: te añadimos a la lista y después ya podrás descargarla sin ver el aviso de app no disponible.',
    actionLabel: 'Ir a los pasos para ser tester',
    actionHref: '#pruebas',
    actionExternal: false,
  },
  {
    id: 'demos-video',
    question: '¿Puedo ver cómo funciona una app antes de instalarla?',
    answer:
      'Sí. Debajo de cada aplicación tienes su vídeo de demostración para reproducirlo directamente aquí sin salir de la página, además del resto de novedades en nuestro canal oficial de YouTube.',
    actionLabel: 'Abrir canal @AMPAppsoficial',
    actionHref: YOUTUBE_CHANNEL_URL,
    actionExternal: true,
  },
  {
    id: 'dispositivos',
    question: '¿En qué dispositivos funcionan?',
    answer:
      'Todas nuestras aplicaciones están creadas para móviles Android y se distribuyen a través de Google Play. Algunas, como TeleTDT, también resultan especialmente cómodas en tablets.',
  },
  {
    id: 'privacidad',
    question: '¿Dónde puedo revisar la política de privacidad de cada app?',
    answer:
      'Cada tarjeta del catálogo tiene un botón directo de Privacidad que abre la política específica de esa aplicación, con el detalle claro sobre qué datos utiliza o por qué no los necesita.',
  },
  {
    id: 'sugerencias',
    question: '¿Cómo puedo avisar de un fallo o proponer una nueva idea?',
    answer:
      'Puedes escribirnos directamente por correo indicando el nombre de la aplicación y lo que has encontrado o te gustaría que añadamos. Leemos cada mensaje para priorizar las siguientes mejoras.',
    actionLabel: `Escribir a ${SUPPORT_EMAIL}`,
    actionHref: `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      'Sugerencia o consulta — AMP77 Apps'
    )}`,
    actionExternal: false,
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section id="preguntas" className="bg-[#F7F9FA] border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-6 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#006B68]">
              Preguntas frecuentes
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              Todo claro antes de instalar
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Respuestas rápidas sobre descargas, pruebas cerradas en Google Play, vídeos y cómo
              contactar con nosotros.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const triggerId = `faq-trigger-${item.id}`;
              return (
                <div key={item.id}>
                  <h3>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006B68]"
                    >
                      <span className="font-display text-base sm:text-lg font-semibold text-slate-900 group-hover:text-[#006B68] transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#006B68]' : ''
                        }`}
                      />
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pb-5 pr-8 space-y-2.5">
                          <p className="text-sm text-slate-600 leading-relaxed">{item.answer}</p>
                          {item.actionLabel && item.actionHref && (
                            <a
                              href={item.actionHref}
                              {...(item.actionExternal
                                ? { target: '_blank', rel: 'noopener noreferrer' }
                                : {})}
                              className="inline-block text-xs font-semibold text-[#006B68] hover:underline underline-offset-4"
                            >
                              {item.actionLabel}
                            </a>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

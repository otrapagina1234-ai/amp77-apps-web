import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import type { AppCatalogItem } from '../types/app';

interface PhilosophySectionProps {
  apps: AppCatalogItem[];
}

const PRINCIPLES = [
  {
    number: '01',
    title: 'Directas y sin relleno',
    description:
      'Cada aplicación nace para resolver un problema concreto —fichar la jornada, ver la TDT, trabajar con un PDF o organizar una ruta— con pantallas claras desde el primer toque.',
  },
  {
    number: '02',
    title: 'Pensadas para Android real',
    description:
      'Buscamos que funcionen ágilmente en móviles del día a día, con accesos rápidos, opción sin registro en utilidades locales y compatibilidad con uso en movimiento.',
  },
  {
    number: '03',
    title: 'Evolución abierta con pruebas reales',
    description:
      'Publicamos cada avance en Google Play y grabamos vídeos reales en YouTube para que veas exactamente qué hace cada app antes de descargarla.',
  },
];

export function PhilosophySection({ apps }: PhilosophySectionProps) {
  const appsWithPrivacy = apps.filter((app) => Boolean(app.privacidad));

  return (
    <section id="filosofia" className="bg-white border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-6 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#006B68]">
                Cómo creamos nuestras apps
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                Herramientas hechas para usarse, no para estorbar
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                AMP77 Apps es un catálogo independiente de utilidades Android en español. Preferimos
                pocas funciones bien resueltas, explicadas en vídeo y con la información de
                privacidad siempre a la vista.
              </p>
            </div>

            {appsWithPrivacy.length > 0 && (
              <div className="pt-5 border-t border-slate-200 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <ShieldCheck className="w-4 h-4 text-[#006B68]" aria-hidden="true" />
                  <span>Políticas de privacidad públicas</span>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  {appsWithPrivacy.map((app) => (
                    <li key={app.id}>
                      <a
                        href={app.privacidad}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-[#006B68] transition-colors group"
                      >
                        <span className="truncate">{app.nombre.split(':')[0]}</span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#006B68] transition-colors shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200">
            {PRINCIPLES.map((item) => (
              <div
                key={item.number}
                className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
              >
                <span className="sm:col-span-2 font-mono text-sm font-semibold text-[#006B68] tabular-nums">
                  {item.number}
                </span>
                <div className="sm:col-span-10 space-y-2">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

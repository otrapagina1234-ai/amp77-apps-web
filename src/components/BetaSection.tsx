import { useState } from 'react';
import { Check, Copy, ExternalLink, Mail } from 'lucide-react';
import { getTesterRequestMailto, SUPPORT_EMAIL, type AppCatalogItem } from '../types/app';
import { AppIcon } from './AppIcon';

interface BetaSectionProps {
  testingApps: AppCatalogItem[];
}

const BETA_STEPS = [
  {
    step: '01',
    title: 'Envía tu correo de Google Play',
    description:
      'Mándanos un email indicando la cuenta Gmail con la que usas Google Play y qué app quieres probar.',
  },
  {
    step: '02',
    title: 'Te añadimos y te avisamos',
    description:
      'Antes de activar tu cuenta, Google Play muestra «App no disponible». En cuanto te autoricemos, te enviamos el enlace directo para aceptarla.',
  },
  {
    step: '03',
    title: 'Pruébala y cuéntanos qué mejorar',
    description:
      'Instala la versión en prueba desde Google Play y escríbenos si detectas algún detalle o echas en falta alguna función.',
  },
];

export function BetaSection({ testingApps }: BetaSectionProps) {
  const [copied, setCopied] = useState(false);

  if (testingApps.length === 0) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="pruebas"
      className="bg-gradient-to-br from-[#F0F7F7] via-[#F7F9FA] to-white border-t border-slate-200"
    >
      <div className="max-w-6xl mx-auto px-6 py-16 md:py-20 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#006B68]">
                Acceso anticipado
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                Prueba nuestras próximas apps antes del lanzamiento
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                <strong>{testingApps.map((a) => a.nombre).join(' y ')}</strong>{' '}
                {testingApps.length === 1 ? 'está actualmente' : 'están actualmente'} en prueba
                cerrada en Google Play. Pide acceso con tu correo de Google Play y te activamos la
                invitación.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={getTesterRequestMailto()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Solicitar acceso de tester</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                    <span>Correo copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
                    <span>Copiar correo</span>
                  </>
                )}
              </button>
            </div>

            {/* Active closed-test apps: request access by default, direct invite link tucked cleanly for approved testers */}
            <div className="pt-4 border-t border-slate-200/80 space-y-2.5">
              <p className="text-xs font-medium text-slate-500">
                Pide acceso para la app que quieras probar:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {testingApps.map((app) => (
                  <div
                    key={app.id}
                    className="p-3 rounded-xl bg-white border border-slate-200 space-y-2"
                  >
                    <a
                      href={getTesterRequestMailto(app.nombre)}
                      className="flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <AppIcon src={app.icono} name={app.nombre} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-[#006B68] transition-colors">
                            {app.nombre}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {app.categoria} · Pedir acceso por email
                          </p>
                        </div>
                      </div>
                      <Mail
                        className="w-4 h-4 text-slate-400 group-hover:text-[#006B68] shrink-0 transition-colors"
                        aria-hidden="true"
                      />
                    </a>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>¿Ya te añadimos a la lista?</span>
                      <a
                        href={app.testingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#006B68] hover:underline whitespace-nowrap"
                      >
                        <span>Abrir invitación</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {BETA_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex items-start gap-5"
              >
                <span className="font-mono text-sm font-bold text-[#006B68] bg-[#E6F2F2] w-10 h-10 rounded-xl flex items-center justify-center shrink-0 tabular-nums">
                  {item.step}
                </span>
                <div className="space-y-1.5">
                  <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

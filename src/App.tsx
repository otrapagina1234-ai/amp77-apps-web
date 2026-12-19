import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ExternalLink, Play, Search, Share2, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { AppDetailModal } from './components/AppDetailModal';
import { AppIcon } from './components/AppIcon';
import { Header } from './components/Header';
import { ShareModal } from './components/ShareModal';
import { VideoModal } from './components/VideoModal';
import { VideoThumbnail } from './components/VideoThumbnail';
import { INITIAL_AMP77_APPS } from './data/initialApps';
import { isInsideAiStudio } from './lib/environment';
import { auth } from './lib/firebase';
import type { ShareTarget } from './lib/share';
import { fetchCatalogApps } from './services/appsService';
import {
  AMP77_LOGO_URL,
  SUPPORT_EMAIL,
  YOUTUBE_CHANNEL_URL,
  type AppCatalogItem,
  type CatalogFilter,
} from './types/app';

const LazyDevMenuDrawer = lazy(() =>
  import('./components/DevMenuDrawer').then((m) => ({ default: m.DevMenuDrawer }))
);

export default function App() {
  const showDevEnvironment = useMemo(() => isInsideAiStudio(), []);

  const [apps, setApps] = useState<AppCatalogItem[]>(INITIAL_AMP77_APPS);
  const [seeded, setSeeded] = useState<boolean>(false);
  const [needsCatalogSync, setNeedsCatalogSync] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [filter, setFilter] = useState<CatalogFilter>('todas');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeVideo, setActiveVideo] = useState<{ title: string; url: string } | null>(null);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('app');
  });

  const [user, setUser] = useState<User | null>(null);
  const [devDrawerOpen, setDevDrawerOpen] = useState<boolean>(false);
  const [logoFailed, setLogoFailed] = useState<boolean>(false);

  const loadApps = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetchCatalogApps();
      setApps(res.apps);
      setSeeded(res.seeded);
      setNeedsCatalogSync(res.needsCatalogSync);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? 'No se pudieron actualizar las aplicaciones desde Firestore.'
          : 'Error al cargar el catálogo.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApps();
  }, [loadApps]);

  useEffect(() => {
    if (!showDevEnvironment) return;
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return unsubscribe;
  }, [showDevEnvironment]);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return apps.filter((app) => {
      if (filter === 'disponibles' && !app.disponible) return false;
      if (filter === 'pruebas' && app.disponible) return false;
      if (!q) return true;
      return (
        app.nombre.toLowerCase().includes(q) ||
        app.descripcion.toLowerCase().includes(q) ||
        app.categoria.toLowerCase().includes(q)
      );
    });
  }, [apps, filter, searchQuery]);

  const appsWithVideo = useMemo(
    () => apps.filter((app) => Boolean(app.videoYoutube)),
    [apps]
  );

  const availableCount = useMemo(
    () => apps.filter((app) => app.disponible).length,
    [apps]
  );

  const selectedApp = useMemo(
    () => (selectedAppId ? apps.find((app) => app.id === selectedAppId) || null : null),
    [apps, selectedAppId]
  );

  const testingApps = useMemo(
    () => apps.filter((app) => Boolean(app.testingUrl) && !app.disponible),
    [apps]
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = selectedApp
      ? `${selectedApp.nombre} — AMP77 Apps`
      : 'AMP77 Apps — Aplicaciones Android en Google Play';
  }, [selectedApp]);

  const openAppDetail = useCallback((appId: string) => {
    setSelectedAppId(appId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('app', appId);
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const closeAppDetail = useCallback(() => {
    setSelectedAppId(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('app');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  return (
    <div id="inicio" className="min-h-screen flex flex-col bg-[#F7F9FA] text-slate-900">
      <Header />

      {/* Workspace Dev Toolbar — strictly rendered ONLY inside Google AI Studio */}
      {showDevEnvironment && (
        <div className="bg-slate-900 text-slate-100 border-b border-slate-800">
          <div className="max-w-6xl mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-300">
              <span className="font-semibold text-white">Entorno Google AI Studio</span>
              <span aria-hidden="true" className="mx-2 text-slate-500">
                ·
              </span>
              <span>
                {seeded
                  ? 'Catálogo conectado a Firebase Firestore'
                  : 'Mostrando apps iniciales (pendiente de guardar en Firestore)'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDevDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-white rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Menú Dev</span>
            </button>
          </div>
        </div>
      )}

      {/* Editorial Hero */}
      <section className="bg-gradient-to-br from-[#0F172A] via-[#0E2433] to-[#005E5C] text-white">
        <div className="max-w-6xl mx-auto px-6 py-14 md:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-4">
                {!logoFailed ? (
                  <img
                    src={AMP77_LOGO_URL}
                    alt="Logotipo de AMP77 Apps"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoFailed(true)}
                    className="w-14 h-14 rounded-2xl border border-white/20 object-cover shrink-0 bg-slate-800"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl border border-white/20 bg-white/10 flex items-center justify-center font-display font-bold text-lg shrink-0">
                    A77
                  </div>
                )}
                <div className="text-sm text-slate-300 tabular-nums">
                  <span>{apps.length} aplicaciones</span>
                  <span aria-hidden="true" className="mx-2 text-slate-500">
                    ·
                  </span>
                  <span>{availableCount} en Google Play</span>
                  <span aria-hidden="true" className="mx-2 text-slate-500">
                    ·
                  </span>
                  <span>{appsWithVideo.length} vídeos en YouTube</span>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] max-w-2xl text-balance">
                Aplicaciones Android prácticas para tu trabajo y tu día a día
              </h1>

              <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
                Herramientas ligeras, sin rodeos y pensadas para simplificar tu control horario, tu
                entretenimiento y tus desplazamientos.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="#catalogo"
                  className="px-5 py-2.5 text-sm font-semibold text-slate-950 bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  Explorar aplicaciones
                </a>
                <a
                  href={YOUTUBE_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-white/10 border border-white/20 rounded-lg hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>Ver canal oficial</span>
                </a>
                <button
                  type="button"
                  onClick={() => setShareTarget({ kind: 'page' })}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-white/10 border border-white/20 rounded-lg hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  <span>Compartir página</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1">
        {/* Catalog Section */}
        <section id="catalogo" className="max-w-6xl mx-auto px-6 py-12 md:py-16 space-y-10">
          {/* Toolbar: Filter Tabs + Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <div
              role="group"
              aria-label="Filtrar aplicaciones"
              className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start"
            >
              <button
                type="button"
                onClick={() => setFilter('todas')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === 'todas'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Todas
              </button>
              <button
                type="button"
                onClick={() => setFilter('disponibles')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === 'disponibles'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                En Google Play
              </button>
              <button
                type="button"
                onClick={() => setFilter('pruebas')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === 'pruebas'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pruebas y desarrollo
              </button>
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar aplicación..."
                aria-label="Buscar aplicación"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#006B68]"
              />
            </div>
          </div>

          {loadError && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
              {loadError}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[0, 1].map((item) => (
                <div
                  key={item}
                  className="bg-white border border-slate-200 rounded-2xl p-6 h-52 animate-pulse"
                />
              ))}
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
              <p className="text-base font-semibold text-slate-900">
                No hay aplicaciones que coincidan con tu búsqueda
              </p>
              <p className="text-sm text-slate-600">
                Prueba con otro filtro o limpia el término de búsqueda para ver todo el catálogo.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('todas');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] transition-colors"
              >
                Ver todas las apps
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredApps.map((app) => (
                <article
                  key={app.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      {app.destacada && (
                        <>
                          <span className="text-[#006B68] font-semibold">Destacada</span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span>{app.categoria}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          app.disponible
                            ? 'text-emerald-700 font-semibold'
                            : 'text-amber-800 font-medium'
                        }
                      >
                        {app.estado}
                      </span>
                    </div>

                    <div className="flex items-start gap-4">
                      <AppIcon src={app.icono} name={app.nombre} size="lg" />
                      <div className="min-w-0">
                        <h2 className="font-display text-xl font-bold text-slate-900 tracking-tight text-balance">
                          <button
                            type="button"
                            onClick={() => openAppDetail(app.id)}
                            className="text-left hover:text-[#006B68] transition-colors"
                          >
                            {app.nombre}
                          </button>
                        </h2>
                        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                          {app.descripcion}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {app.testingUrl && (
                        <a
                          href={app.testingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Unirse como tester</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}

                      {app.playStore && (
                        <a
                          href={app.playStore}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                            app.testingUrl && !app.disponible
                              ? 'text-[#006B68] bg-emerald-50 border border-emerald-200 hover:bg-emerald-100/80'
                              : 'text-white bg-[#006B68] hover:bg-[#005E5C]'
                          }`}
                        >
                          <span>
                            {app.testingUrl && !app.disponible
                              ? 'Abrir en Google Play'
                              : 'Descargar en Google Play'}
                          </span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}

                      {app.videoYoutube && (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveVideo({ title: app.nombre, url: app.videoYoutube })
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200/70 rounded-lg hover:bg-red-100/80 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          <span>Ver vídeo</span>
                        </button>
                      )}

                      {app.privacidad && (
                        <a
                          href={app.privacidad}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                          <span>Privacidad</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => setShareTarget({ kind: 'app', app })}
                        aria-label={`Compartir ${app.nombre}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Share2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                        <span>Compartir</span>
                      </button>
                    </div>
                  </div>

                  {/* Video directly below each app */}
                  <div className="pt-3 border-t border-slate-100">
                    {app.videoYoutube ? (
                      <VideoThumbnail
                        title={app.nombre}
                        videoUrl={app.videoYoutube}
                        onPlay={() =>
                          setActiveVideo({ title: app.nombre, url: app.videoYoutube })
                        }
                      />
                    ) : (
                      <div className="aspect-video rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center p-6 text-center">
                        <span className="text-sm text-slate-500">
                          Demo en vídeo próximamente
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Closed Beta Testers Guide */}
        {testingApps.length > 0 && (
          <section className="bg-white border-t border-slate-200">
            <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#006B68]">
                  Acceso anticipado
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  ¿Quieres probar nuestras apps antes que nadie?
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  <strong>{testingApps.map((a) => a.nombre).join(' y ')}</strong> están en prueba
                  cerrada en Google Play. Pide acceso con tu correo de Google Play y después pulsa{' '}
                  <strong>Unirse como tester</strong> en la app que quieras probar.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                    'Solicitud de acceso como tester — AMP77 Apps'
                  )}&body=${encodeURIComponent(
                    'Hola AMP77 Apps, quiero unirme como tester a vuestras pruebas cerradas. Mi correo de Google Play es: '
                  )}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Solicitar acceso de tester</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Quiet Footer */}
      <footer id="contacto" className="bg-[#F7F9FA] border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-slate-600">
          <div>
            <p className="font-display font-bold text-slate-900">AMP77 Apps</p>
            <p className="text-xs text-slate-500 mt-1">
              Catálogo oficial compatible con GitHub Pages · Aplicaciones para Android
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <button
              type="button"
              onClick={() => setShareTarget({ kind: 'page' })}
              className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-900 hover:underline whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Compartir catálogo</span>
            </button>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="text-[#006B68] hover:underline whitespace-nowrap"
            >
              {SUPPORT_EMAIL}
            </a>
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-700 hover:text-slate-900 hover:underline whitespace-nowrap"
            >
              YouTube (@AMPAppsoficial)
            </a>
          </div>
        </div>
      </footer>

      {/* Individual App Detail Modal (supports ?app=... deep links) */}
      {selectedApp && (
        <AppDetailModal
          app={selectedApp}
          onClose={closeAppDetail}
          onPlayVideo={(title, url) => setActiveVideo({ title, url })}
          onShare={(app) => setShareTarget({ kind: 'app', app })}
          disableEscape={Boolean(shareTarget || activeVideo)}
        />
      )}

      {/* Share Modal (Page or Individual App) */}
      {shareTarget && (
        <ShareModal target={shareTarget} onClose={() => setShareTarget(null)} />
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <VideoModal
          title={activeVideo.title}
          videoUrl={activeVideo.url}
          onClose={() => setActiveVideo(null)}
        />
      )}

      {/* Dev Menu Drawer — strictly isolated to Google AI Studio */}
      {showDevEnvironment && (
        <Suspense fallback={null}>
          <LazyDevMenuDrawer
            open={devDrawerOpen}
            onClose={() => setDevDrawerOpen(false)}
            user={user}
            apps={apps}
            seeded={seeded}
            needsCatalogSync={needsCatalogSync}
            onRefresh={loadApps}
            onPreviewVideo={(title, url) => setActiveVideo({ title, url })}
          />
        </Suspense>
      )}
    </div>
  );
}

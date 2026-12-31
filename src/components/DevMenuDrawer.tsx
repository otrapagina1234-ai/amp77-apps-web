import { useState, type FormEvent } from 'react';
import { GoogleAuthProvider, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Check,
  Copy,
  Database,
  Download,
  Film,
  Loader2,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Share2,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { auth } from '../lib/firebase';
import { copyTextToClipboard, getShareMetadata, resolveStaticShareCardId } from '../lib/share';
import {
  createAppInFirestore,
  deleteAppInFirestore,
  seedInitialAppsToFirestore,
  syncCatalogUpdatesInFirestore,
  toggleAppFeaturedInFirestore,
  updateAppInFirestore,
} from '../services/appsService';
import {
  ADMIN_EMAIL,
  APP_CATEGORIES,
  APP_FIELD_LIMITS,
  extractYoutubeId,
  type AppCatalogItem,
  type AppFormInput,
} from '../types/app';
import { AppIcon } from './AppIcon';
import { VideoThumbnail } from './VideoThumbnail';

interface DevMenuDrawerProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  apps: AppCatalogItem[];
  seeded: boolean;
  needsCatalogSync: boolean;
  onRefresh: () => Promise<void>;
  onPreviewVideo: (title: string, url: string) => void;
}

const EMPTY_FORM: AppFormInput = {
  nombre: '',
  descripcion: '',
  categoria: 'Utilidades',
  estado: 'Disponible en Google Play',
  disponible: true,
  destacada: false,
  orden: 10,
  icono: '',
  playStore: '',
  testingUrl: '',
  videoYoutube: '',
  privacidad: '',
};

export function DevMenuDrawer({
  open,
  onClose,
  user,
  apps,
  seeded,
  needsCatalogSync,
  onRefresh,
  onPreviewVideo,
}: DevMenuDrawerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AppFormInput>(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedReelKey, setCopiedReelKey] = useState<string | null>(null);
  const [downloadingReelSlug, setDownloadingReelSlug] = useState<string | null>(null);
  const [reelFeedback, setReelFeedback] = useState<{
    slug: string;
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  async function fetchRealReelBlob(slug: string): Promise<Blob> {
    const res = await fetch(`./reels/${slug}.mp4?v=2`, {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`No se pudo obtener el vídeo (HTTP ${res.status}).`);
    }
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const rawBlob = await res.blob();
    if (contentType.includes('text/html') || rawBlob.size < 50000) {
      throw new Error(
        'La vista previa devolvió una página HTML en lugar del MP4. Recarga o descárgalo desde tu web pública tras subir cambios a GitHub.'
      );
    }
    return new Blob([rawBlob], { type: 'video/mp4' });
  }

  async function handleDownloadReel(slug: string) {
    setReelFeedback(null);
    setDownloadingReelSlug(slug);
    try {
      const mp4Blob = await fetchRealReelBlob(slug);
      const blobUrl = URL.createObjectURL(mp4Blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `reel-${slug}-amp77.mp4`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 20000);
      setReelFeedback({
        slug,
        type: 'ok',
        text: `Vídeo MP4 real listo (${(mp4Blob.size / (1024 * 1024)).toFixed(1)} MB).`,
      });
    } catch (err) {
      setReelFeedback({
        slug,
        type: 'err',
        text:
          err instanceof Error ? err.message : 'No se pudo descargar el archivo MP4 correctamente.',
      });
    } finally {
      setDownloadingReelSlug(null);
    }
  }

  async function handleShareReelFile(slug: string, appName: string) {
    setReelFeedback(null);
    setDownloadingReelSlug(slug);
    try {
      const mp4Blob = await fetchRealReelBlob(slug);
      const file = new File([mp4Blob], `reel-${slug}-amp77.mp4`, { type: 'video/mp4' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${appName} — Reel AMP77 Apps`,
        });
      } else {
        await handleDownloadReel(slug);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setReelFeedback({
        slug,
        type: 'err',
        text:
          err instanceof Error
            ? err.message
            : 'Este navegador no permitió enviar el vídeo directamente; usa Descargar MP4.',
      });
    } finally {
      setDownloadingReelSlug(null);
    }
  }

  async function handleCopyReelText(key: string, text: string) {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedReelKey(key);
      setTimeout(() => setCopiedReelKey((prev) => (prev === key ? null : prev)), 2200);
    }
  }

  if (!open) return null;

  const isVerifiedAdmin =
    Boolean(user) &&
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  async function handleGoogleLogin() {
    setFeedback(null);
    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setFeedback({ type: 'ok', text: 'Sesión iniciada correctamente.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'No se pudo iniciar sesión con Google.',
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setFeedback(null);
    await signOut(auth);
  }

  function startNewApp() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      orden: apps.length + 1,
    });
    setFeedback(null);
  }

  function startEditApp(app: AppCatalogItem) {
    setEditingId(app.id);
    setForm({
      nombre: app.nombre,
      descripcion: app.descripcion,
      categoria: app.categoria || 'Utilidades',
      estado: app.estado,
      disponible: app.disponible,
      destacada: app.destacada,
      orden: app.orden,
      icono: app.icono,
      playStore: app.playStore,
      testingUrl: app.testingUrl,
      videoYoutube: app.videoYoutube,
      privacidad: app.privacidad,
    });
    setFeedback(null);
  }

  async function handleSeedInitial() {
    setFeedback(null);
    setBusy(true);
    try {
      await seedInitialAppsToFirestore();
      await onRefresh();
      setFeedback({
        type: 'ok',
        text: 'Las apps iniciales de AMP77 y sus enlaces ya están guardados en Firestore.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al guardar el catálogo inicial.',
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleSyncCatalogUpdates() {
    setFeedback(null);
    setBusy(true);
    try {
      await syncCatalogUpdatesInFirestore();
      await onRefresh();
      setFeedback({
        type: 'ok',
        text: 'Catálogo actualizado en Firestore con las últimas novedades (TeleTDT, MigoPDF y RutaExpress).',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al actualizar el catálogo en Firestore.',
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    try {
      if (editingId) {
        await updateAppInFirestore(editingId, form);
        setFeedback({ type: 'ok', text: `Aplicación "${form.nombre}" actualizada en Firestore.` });
      } else {
        await createAppInFirestore(form);
        setFeedback({ type: 'ok', text: `Aplicación "${form.nombre}" añadida a Firestore.` });
        setForm({ ...EMPTY_FORM, orden: apps.length + 2 });
      }
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al guardar la aplicación.',
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleFeatured(app: AppCatalogItem) {
    setFeedback(null);
    setBusy(true);
    try {
      await toggleAppFeaturedInFirestore(app.id, !app.destacada);
      await onRefresh();
      setFeedback({
        type: 'ok',
        text: !app.destacada
          ? `"${app.nombre}" marcada como destacada.`
          : `"${app.nombre}" quitada de destacadas.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'No se pudo cambiar el estado destacado.',
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string, nombre: string) {
    setFeedback(null);
    setBusy(true);
    try {
      await deleteAppInFirestore(id);
      setConfirmDeleteId(null);
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await onRefresh();
      setFeedback({ type: 'ok', text: `"${nombre}" eliminada de Firestore.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'No se pudo eliminar la aplicación.',
      });
    } finally {
      setBusy(false);
    }
  }

  const youtubePreviewId = extractYoutubeId(form.videoYoutube);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menú Dev de AMP77 Apps"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-2xl bg-white h-full overflow-y-auto border-l border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Menú Dev — Gestión de catálogo
            </h2>
            <p className="text-xs text-slate-500">
              Visible únicamente dentro de Google AI Studio. Nunca se muestra en GitHub Pages.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar Menú Dev"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* Auth Box */}
          <section className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            {user ? (
              <>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {user.email || 'Usuario conectado'}
                  </p>
                  <p className="text-xs text-slate-600">
                    {isVerifiedAdmin
                      ? 'Permisos de administrador verificados para escribir en Firestore.'
                      : `Solo ${ADMIN_EMAIL} puede modificar el catálogo en Firestore.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cerrar sesión</span>
                </button>
              </>
            ) : (
              <>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Inicia sesión para editar Firestore
                  </p>
                  <p className="text-xs text-slate-600">
                    Usa la cuenta autorizada ({ADMIN_EMAIL}) para añadir, editar o eliminar apps.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Entrar con Google</span>
                </button>
              </>
            )}
          </section>

          {/* Seed initial 3 apps banner */}
          {isVerifiedAdmin && !seeded && (
            <section className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Sincronizar las apps iniciales con Firestore
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Guarda Fichaje Facil, TeleTDT, MigoPDF (prueba cerrada) y RutaExpress con sus
                  enlaces en la base de datos.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSeedInitial}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] transition-colors whitespace-nowrap shrink-0"
              >
                <Database className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Guardar apps iniciales</span>
              </button>
            </section>
          )}

          {/* Sync catalog updates banner (MigoPDF / TeleTDT) */}
          {isVerifiedAdmin && seeded && needsCatalogSync && (
            <section className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Guardar novedades del catálogo en Firestore
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Actualiza TeleTDT, RutaExpress (ya en Google Play) y MigoPDF en Firestore con sus
                  últimos enlaces.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSyncCatalogUpdates}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] transition-colors whitespace-nowrap shrink-0"
              >
                <Database className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Guardar en Firestore</span>
              </button>
            </section>
          )}

          {feedback && (
            <div
              role="status"
              className={`p-3.5 rounded-lg text-xs font-medium border ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Add / Edit Form */}
          <section className="border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? 'Editar aplicación' : 'Añadir nueva aplicación'}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={startNewApp}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006B68] hover:underline whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Nueva app</span>
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombre de la app *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={APP_FIELD_LIMITS.nombreMax}
                    value={form.nombre}
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    placeholder="Ej. Fichaje Facil"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#006B68]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Categoría
                  </label>
                  <select
                    value={form.categoria}
                    onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#006B68]"
                  >
                    {APP_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Descripción *
                  </label>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {form.descripcion.length}/{APP_FIELD_LIMITS.descripcionMax}
                  </span>
                </div>
                <textarea
                  required
                  rows={3}
                  maxLength={APP_FIELD_LIMITS.descripcionMax}
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  placeholder="Describe brevemente qué resuelve la aplicación..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#006B68]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Texto de estado
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={APP_FIELD_LIMITS.estadoMax}
                    value={form.estado}
                    onChange={(e) => setForm({ ...form, estado: e.target.value })}
                    placeholder="Disponible en Google Play"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#006B68]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Orden
                  </label>
                  <input
                    type="number"
                    min={APP_FIELD_LIMITS.ordenMin}
                    max={APP_FIELD_LIMITS.ordenMax}
                    value={form.orden}
                    onChange={(e) => setForm({ ...form, orden: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:border-[#006B68]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.disponible}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        disponible: e.target.checked,
                        estado: e.target.checked
                          ? 'Disponible en Google Play'
                          : 'En desarrollo / Pruebas',
                      })
                    }
                    className="w-4 h-4 accent-[#006B68] rounded"
                  />
                  <span>Publicada en Google Play</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.destacada}
                    onChange={(e) => setForm({ ...form, destacada: e.target.checked })}
                    className="w-4 h-4 accent-[#006B68] rounded"
                  />
                  <span>Destacar en portada</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Icono (https:// o ./assets/...)
                  </label>
                  <input
                    type="text"
                    maxLength={APP_FIELD_LIMITS.iconoMax}
                    value={form.icono}
                    onChange={(e) => setForm({ ...form, icono: e.target.value })}
                    placeholder="https://... o ./assets/..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#006B68]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Enlace Google Play (https://)
                  </label>
                  <input
                    type="url"
                    maxLength={APP_FIELD_LIMITS.playStoreMax}
                    value={form.playStore}
                    onChange={(e) => setForm({ ...form, playStore: e.target.value })}
                    placeholder="https://play.google.com/store/apps/details?id=..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#006B68]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Enlace prueba cerrada / tester (https://)
                  </label>
                  <input
                    type="url"
                    maxLength={APP_FIELD_LIMITS.testingUrlMax}
                    value={form.testingUrl}
                    onChange={(e) => setForm({ ...form, testingUrl: e.target.value })}
                    placeholder="https://play.google.com/apps/testing/..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#006B68]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Vídeo de YouTube (https://)
                  </label>
                  <input
                    type="url"
                    maxLength={APP_FIELD_LIMITS.videoYoutubeMax}
                    value={form.videoYoutube}
                    onChange={(e) => setForm({ ...form, videoYoutube: e.target.value })}
                    placeholder="https://youtu.be/..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#006B68]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Política de privacidad (https://)
                  </label>
                  <input
                    type="url"
                    maxLength={APP_FIELD_LIMITS.privacidadMax}
                    value={form.privacidad}
                    onChange={(e) => setForm({ ...form, privacidad: e.target.value })}
                    placeholder="https://sites.google.com/..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#006B68]"
                  />
                </div>
              </div>

              {/* Live preview strip */}
              {(form.nombre || youtubePreviewId) && (
                <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="flex items-center gap-3">
                    <AppIcon src={form.icono} name={form.nombre || 'App'} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {form.nombre || 'Vista previa'}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {form.categoria} · {form.estado}
                      </p>
                    </div>
                  </div>
                  {youtubePreviewId && (
                    <VideoThumbnail
                      title={form.nombre || 'Vista previa'}
                      videoUrl={form.videoYoutube}
                      onPlay={() => onPreviewVideo(form.nombre || 'Vista previa', form.videoYoutube)}
                      compact
                    />
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                {editingId && (
                  <button
                    type="button"
                    onClick={startNewApp}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                  >
                    Cancelar
                  </button>
                )}
                <button
                  type="submit"
                  disabled={busy || !isVerifiedAdmin}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {busy
                    ? 'Guardando...'
                    : editingId
                      ? 'Guardar cambios'
                      : 'Añadir al catálogo'}
                </button>
              </div>
            </form>
          </section>

          {/* Facebook Reels MP4 Download & Copy Section (private to AI Studio) */}
          <section className="border border-slate-200 rounded-xl p-5 space-y-4 bg-slate-50/60">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Film className="w-4 h-4 text-[#006B68]" aria-hidden="true" />
                  <span>Reels listos para Facebook (9:16)</span>
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Vídeos verticales Full HD (1080×1920, ~16 s) listos para Facebook Reels, YouTube
                  Shorts o Estados de WhatsApp. Puedes añadirles música desde el propio Facebook al
                  subirlos.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {apps
                .map((app) => ({ app, slug: resolveStaticShareCardId(app.id, app.nombre) }))
                .filter((item): item is { app: AppCatalogItem; slug: string } => Boolean(item.slug))
                .map(({ app, slug }) => {
                  const meta = getShareMetadata({ kind: 'app', app });
                  const postKey = `${slug}-post`;
                  const commentKey = `${slug}-comment`;
                  return (
                    <div
                      key={`reel-${app.id}`}
                      className="bg-white border border-slate-200 rounded-xl p-3 space-y-3"
                    >
                      <div className="aspect-[9/16] w-full rounded-lg overflow-hidden bg-slate-950">
                        <video
                          controls
                          playsInline
                          preload="metadata"
                          poster={`./reels/${slug}-poster.jpg?v=2`}
                          src={`./reels/${slug}.mp4?v=2`}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-bold text-slate-900 truncate">{app.nombre}</p>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={downloadingReelSlug === slug}
                            onClick={() => void handleDownloadReel(slug)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] disabled:opacity-60 transition-colors"
                          >
                            {downloadingReelSlug === slug ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                <span>Preparando...</span>
                              </>
                            ) : (
                              <>
                                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Descargar MP4</span>
                              </>
                            )}
                          </button>

                          {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                            <button
                              type="button"
                              disabled={downloadingReelSlug === slug}
                              onClick={() => void handleShareReelFile(slug, app.nombre)}
                              aria-label={`Enviar vídeo MP4 de ${app.nombre}`}
                              title="Enviar vídeo directamente"
                              className="inline-flex items-center justify-center p-2 text-[#006B68] bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 disabled:opacity-60 transition-colors shrink-0"
                            >
                              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>

                        {reelFeedback?.slug === slug && (
                          <p
                            role="status"
                            className={`text-[11px] leading-snug rounded-md px-2 py-1.5 border ${
                              reelFeedback.type === 'ok'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-red-50 border-red-200 text-red-900'
                            }`}
                          >
                            {reelFeedback.text}
                          </p>
                        )}

                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleCopyReelText(postKey, meta.postText)}
                            className="inline-flex items-center justify-center gap-1 px-2 py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors"
                          >
                            {copiedReelKey === postKey ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                                <span>Copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" aria-hidden="true" />
                                <span>Texto post</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleCopyReelText(commentKey, meta.firstComment)}
                            className="inline-flex items-center justify-center gap-1 px-2 py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors"
                          >
                            {copiedReelKey === commentKey ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                                <span>Copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" aria-hidden="true" />
                                <span>1er coment.</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>

          {/* Existing Apps List */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Aplicaciones en catálogo ({apps.length})
              </h3>
              <span className="text-xs text-slate-500">
                {seeded ? 'Sincronizado con Firestore' : 'Catálogo inicial local'}
              </span>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden bg-white">
              {apps.map((app) => (
                <div
                  key={app.id}
                  className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AppIcon src={app.icono} name={app.nombre} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {app.nombre}
                      </p>
                      <p className="text-xs text-slate-500 truncate tabular-nums">
                        Orden #{app.orden} · {app.categoria} · {app.estado}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={!isVerifiedAdmin || busy || !seeded}
                      onClick={() => handleToggleFeatured(app)}
                      title={app.destacada ? 'Quitar destacada' : 'Destacar en portada'}
                      aria-label={app.destacada ? 'Quitar destacada' : 'Destacar en portada'}
                      className={`p-2 rounded-lg transition-colors disabled:opacity-40 ${
                        app.destacada
                          ? 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${app.destacada ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => startEditApp(app)}
                      title="Editar"
                      aria-label={`Editar ${app.nombre}`}
                      className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {confirmDeleteId === app.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={!isVerifiedAdmin || busy}
                          onClick={() => handleDelete(app.id, app.nombre)}
                          aria-label={`Confirmar eliminar ${app.nombre}`}
                          className="p-2 text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          aria-label="Cancelar eliminación"
                          className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!isVerifiedAdmin || busy || !seeded}
                        onClick={() => setConfirmDeleteId(app.id)}
                        title="Eliminar"
                        aria-label={`Eliminar ${app.nombre}`}
                        className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* GitHub Pages & app-ads.txt confirmation */}
          <section className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
            <p className="font-semibold text-slate-800">
              Compatibilidad GitHub Pages (otrapagina1234-ai.github.io)
            </p>
            <p>
              El archivo <code className="font-mono text-slate-800">public/app-ads.txt</code> se
              copia intacto a <code className="font-mono text-slate-800">dist/app-ads.txt</code> al
              compilar con <code className="font-mono text-slate-800">npm run build</code>.
            </p>
          </section>
        </div>
      </aside>
    </div>
  );
}

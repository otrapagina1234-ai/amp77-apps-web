import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { INITIAL_AMP77_APPS } from '../data/initialApps';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { APP_FIELD_LIMITS, type AppCatalogItem, type AppFormInput } from '../types/app';

export interface CatalogFetchResult {
  apps: AppCatalogItem[];
  seeded: boolean;
  fromFirestore: boolean;
  needsCatalogSync: boolean;
}

const LOCAL_ICON_PATTERN = /^\.\/assets\/[a-zA-Z0-9_/-]+\.(png|jpg|jpeg|webp|svg)$/;

function normalizeHttpsUrl(raw: string, fieldName: string, maxLen: number): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length > maxLen) {
    throw new Error(`El campo "${fieldName}" supera el máximo de ${maxLen} caracteres.`);
  }
  if (!/^https:\/\/.+/i.test(trimmed)) {
    throw new Error(`El enlace de "${fieldName}" debe comenzar por https://`);
  }
  return trimmed;
}

function normalizeIconSrc(raw: string, maxLen: number): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length > maxLen) {
    throw new Error(`El campo "Icono" supera el máximo de ${maxLen} caracteres.`);
  }
  if (/^https:\/\/.+/i.test(trimmed) || LOCAL_ICON_PATTERN.test(trimmed)) {
    return trimmed;
  }
  throw new Error('El icono debe comenzar por https:// o usar una ruta local ./assets/...');
}

export function sanitizeAndValidateAppInput(input: AppFormInput): AppFormInput {
  const nombre = input.nombre.trim();
  const descripcion = input.descripcion.trim();
  const categoria = (input.categoria.trim() || 'Utilidades').slice(
    0,
    APP_FIELD_LIMITS.categoriaMax
  );
  const estado = (
    input.estado.trim() ||
    (input.disponible ? 'Disponible en Google Play' : 'En desarrollo / Pruebas')
  ).slice(0, APP_FIELD_LIMITS.estadoMax);

  if (nombre.length < APP_FIELD_LIMITS.nombreMin || nombre.length > APP_FIELD_LIMITS.nombreMax) {
    throw new Error(
      `El nombre debe tener entre ${APP_FIELD_LIMITS.nombreMin} y ${APP_FIELD_LIMITS.nombreMax} caracteres.`
    );
  }

  if (
    descripcion.length < APP_FIELD_LIMITS.descripcionMin ||
    descripcion.length > APP_FIELD_LIMITS.descripcionMax
  ) {
    throw new Error(
      `La descripción debe tener entre ${APP_FIELD_LIMITS.descripcionMin} y ${APP_FIELD_LIMITS.descripcionMax} caracteres.`
    );
  }

  const ordenNum = Number.isFinite(Number(input.orden)) ? Math.round(Number(input.orden)) : 1;
  const orden = Math.min(
    APP_FIELD_LIMITS.ordenMax,
    Math.max(APP_FIELD_LIMITS.ordenMin, ordenNum)
  );

  return {
    nombre,
    descripcion,
    categoria,
    estado,
    disponible: Boolean(input.disponible),
    destacada: Boolean(input.destacada),
    orden,
    icono: normalizeIconSrc(input.icono, APP_FIELD_LIMITS.iconoMax),
    playStore: normalizeHttpsUrl(input.playStore, 'Google Play', APP_FIELD_LIMITS.playStoreMax),
    testingUrl: normalizeHttpsUrl(
      input.testingUrl,
      'Enlace de prueba cerrada',
      APP_FIELD_LIMITS.testingUrlMax
    ),
    videoYoutube: normalizeHttpsUrl(
      input.videoYoutube,
      'Vídeo de YouTube',
      APP_FIELD_LIMITS.videoYoutubeMax
    ),
    privacidad: normalizeHttpsUrl(
      input.privacidad,
      'Política de privacidad',
      APP_FIELD_LIMITS.privacidadMax
    ),
  };
}

export function slugifyAppId(nombre: string): string {
  const base = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const suffix = Date.now().toString(36);
  return `${base || 'app'}-${suffix}`;
}

export async function fetchCatalogApps(): Promise<CatalogFetchResult> {
  const appsPath = 'apps';
  let snapshot;
  try {
    const q = query(collection(db, appsPath), orderBy('orden', 'asc'), limit(50));
    snapshot = await getDocs(q);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, appsPath);
  }

  const apps: AppCatalogItem[] = snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      nombre: typeof data.nombre === 'string' ? data.nombre : '',
      descripcion: typeof data.descripcion === 'string' ? data.descripcion : '',
      categoria: typeof data.categoria === 'string' ? data.categoria : 'Utilidades',
      estado: typeof data.estado === 'string' ? data.estado : '',
      disponible: Boolean(data.disponible),
      destacada: Boolean(data.destacada),
      orden: typeof data.orden === 'number' ? data.orden : 99,
      icono: typeof data.icono === 'string' ? data.icono : '',
      playStore: typeof data.playStore === 'string' ? data.playStore : '',
      testingUrl: typeof data.testingUrl === 'string' ? data.testingUrl : '',
      videoYoutube: typeof data.videoYoutube === 'string' ? data.videoYoutube : '',
      privacidad: typeof data.privacidad === 'string' ? data.privacidad : '',
      createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
    };
  });

  if (apps.length > 0) {
    let needsCatalogSync = false;
    const latestTeleTdt = INITIAL_AMP77_APPS.find((a) => a.id === 'teletdt-espana');
    const latestMigoPdf = INITIAL_AMP77_APPS.find((a) => a.id === 'migopdf');
    const latestRutaExpress = INITIAL_AMP77_APPS.find((a) => a.id === 'ruta-express');

    const normalizedApps = apps.map((app) => {
      if (app.id === 'teletdt-espana' && latestTeleTdt) {
        if (!app.playStore && !app.disponible) {
          needsCatalogSync = true;
          return latestTeleTdt;
        }
        if (
          app.privacidad ===
            'https://teletdt-espa-a-canales-en-directo-gu-a-epg-y-grab.ai.studio/?privacy' ||
          app.privacidad ===
            'https://teletdt-espa-a-canales-en-directo-gu-a-epg-y-grab.ai.studio/?privacy=true'
        ) {
          needsCatalogSync = true;
          return { ...app, privacidad: latestTeleTdt.privacidad };
        }
      }
      if (app.id === 'ruta-express' && latestRutaExpress) {
        if (!app.playStore && !app.disponible) {
          needsCatalogSync = true;
          return latestRutaExpress;
        }
        if (!app.disponible || app.testingUrl) {
          needsCatalogSync = true;
          return {
            ...app,
            disponible: true,
            estado: latestRutaExpress.estado,
            testingUrl: '',
            playStore: app.playStore || latestRutaExpress.playStore,
            icono: app.icono || latestRutaExpress.icono,
            orden: latestRutaExpress.orden,
          };
        }
        if (!app.icono && latestRutaExpress.icono) {
          needsCatalogSync = true;
          return { ...app, icono: latestRutaExpress.icono };
        }
      }
      return app;
    });

    if (latestMigoPdf && !normalizedApps.some((a) => a.id === 'migopdf')) {
      needsCatalogSync = true;
      normalizedApps.push(latestMigoPdf);
    }

    normalizedApps.sort((a, b) => {
      if (a.disponible !== b.disponible) return a.disponible ? -1 : 1;
      return a.orden - b.orden;
    });

    return { apps: normalizedApps, seeded: true, fromFirestore: true, needsCatalogSync };
  }

  let metaSeeded = false;
  try {
    const metaSnap = await getDoc(doc(db, 'catalogMeta', 'main'));
    metaSeeded = metaSnap.exists() && Boolean(metaSnap.data()?.seeded);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'catalogMeta/main');
  }

  if (metaSeeded) {
    return { apps: [], seeded: true, fromFirestore: true, needsCatalogSync: false };
  }

  return {
    apps: INITIAL_AMP77_APPS,
    seeded: false,
    fromFirestore: false,
    needsCatalogSync: false,
  };
}

export async function syncCatalogUpdatesInFirestore(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Debes iniciar sesión como administrador para actualizar el catálogo.');
  }

  const batch = writeBatch(db);
  const latestTeleTdt = INITIAL_AMP77_APPS.find((a) => a.id === 'teletdt-espana');
  const latestMigoPdf = INITIAL_AMP77_APPS.find((a) => a.id === 'migopdf');
  const latestRutaExpress = INITIAL_AMP77_APPS.find((a) => a.id === 'ruta-express');

  if (latestTeleTdt) {
    const teleRef = doc(db, 'apps', 'teletdt-espana');
    const teleSnap = await getDoc(teleRef);
    const validTele = sanitizeAndValidateAppInput(latestTeleTdt);
    if (!teleSnap.exists()) {
      batch.set(teleRef, {
        ...validTele,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = teleSnap.data();
      const needsTeleUpdate =
        (!data.playStore && !data.disponible) ||
        data.privacidad ===
          'https://teletdt-espa-a-canales-en-directo-gu-a-epg-y-grab.ai.studio/?privacy' ||
        data.privacidad ===
          'https://teletdt-espa-a-canales-en-directo-gu-a-epg-y-grab.ai.studio/?privacy=true';
      if (needsTeleUpdate) {
        batch.update(teleRef, {
          ...validTele,
          updatedAt: serverTimestamp(),
        });
      }
    }
  }

  if (latestMigoPdf) {
    const migoRef = doc(db, 'apps', 'migopdf');
    const migoSnap = await getDoc(migoRef);
    const validMigo = sanitizeAndValidateAppInput(latestMigoPdf);
    if (!migoSnap.exists()) {
      batch.set(migoRef, {
        ...validMigo,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  if (latestRutaExpress) {
    const rutaRef = doc(db, 'apps', 'ruta-express');
    const rutaSnap = await getDoc(rutaRef);
    const validRuta = sanitizeAndValidateAppInput(latestRutaExpress);
    if (!rutaSnap.exists()) {
      batch.set(rutaRef, {
        ...validRuta,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = rutaSnap.data();
      if (!data.playStore && !data.disponible) {
        batch.update(rutaRef, {
          ...validRuta,
          updatedAt: serverTimestamp(),
        });
      } else if (!data.disponible || Boolean(data.testingUrl)) {
        batch.update(rutaRef, {
          disponible: true,
          estado: validRuta.estado,
          testingUrl: '',
          playStore: typeof data.playStore === 'string' && data.playStore ? data.playStore : validRuta.playStore,
          icono: typeof data.icono === 'string' && data.icono ? data.icono : validRuta.icono,
          orden: validRuta.orden,
          updatedAt: serverTimestamp(),
        });
      } else if (!data.icono && validRuta.icono) {
        batch.update(rutaRef, {
          icono: validRuta.icono,
          updatedAt: serverTimestamp(),
        });
      }
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'apps');
  }
}

export async function seedInitialAppsToFirestore(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Debes iniciar sesión como administrador para guardar en Firestore.');
  }

  const batch = writeBatch(db);
  for (const app of INITIAL_AMP77_APPS) {
    const valid = sanitizeAndValidateAppInput(app);
    const appRef = doc(db, 'apps', app.id);
    batch.set(appRef, {
      ...valid,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const metaRef = doc(db, 'catalogMeta', 'main');
  batch.set(metaRef, {
    seeded: true,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'apps');
  }
}

export async function createAppInFirestore(input: AppFormInput): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Debes iniciar sesión como administrador para añadir aplicaciones.');
  }

  const valid = sanitizeAndValidateAppInput(input);
  const id = slugifyAppId(valid.nombre);
  const path = `apps/${id}`;

  try {
    await setDoc(doc(db, 'apps', id), {
      ...valid,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'catalogMeta', 'main'), {
      seeded: true,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAppInFirestore(id: string, input: AppFormInput): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Debes iniciar sesión como administrador para editar aplicaciones.');
  }

  const valid = sanitizeAndValidateAppInput(input);
  const path = `apps/${id}`;

  try {
    await updateDoc(doc(db, 'apps', id), {
      ...valid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleAppFeaturedInFirestore(
  id: string,
  destacada: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Debes iniciar sesión como administrador para destacar aplicaciones.');
  }

  const path = `apps/${id}`;
  try {
    await updateDoc(doc(db, 'apps', id), {
      destacada,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAppInFirestore(id: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Debes iniciar sesión como administrador para eliminar aplicaciones.');
  }

  const path = `apps/${id}`;
  try {
    await deleteDoc(doc(db, 'apps', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

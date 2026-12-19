import type { AppCatalogItem } from '../types/app';

export const INITIAL_AMP77_APPS: AppCatalogItem[] = [
  {
    id: 'fichaje-facil',
    nombre: 'Fichaje Facil: Control Horario',
    descripcion:
      'Registra tu jornada laboral en 1 toque (RD-Ley 8/2019). Turnos continuos, partidos y nocturnos, saldo horario, informes PDF/WhatsApp y panel para empresas.',
    categoria: 'Productividad',
    estado: 'Disponible en Google Play',
    disponible: true,
    destacada: true,
    orden: 1,
    icono:
      'https://play-lh.googleusercontent.com/5hFVprEogIe49q9U6g6zlt0k-Khk5Ccsujn_gkQBIWH0aVOjHYOGpjUn5DCM3CM5cE4BEen7RNEDbUBdQhkD5g=w240-h480',
    playStore: 'https://play.google.com/store/apps/details?id=com.fichajepro.app',
    testingUrl: '',
    videoYoutube: 'https://youtu.be/Mn9VOUwwdzE',
    privacidad: 'https://sites.google.com/view/fichaje-privacidad/inicio',
  },
  {
    id: 'teletdt-espana',
    nombre: 'TeleTDT: TV España TDT Directo',
    descripcion:
      'Televisión TDT de España en directo, radio nacional, guía de programación EPG y canales favoritos en tu móvil o tablet.',
    categoria: 'Entretenimiento',
    estado: 'Disponible en Google Play',
    disponible: true,
    destacada: false,
    orden: 2,
    icono:
      'https://play-lh.googleusercontent.com/aulD-puoFPhKVocAC-MhXigVVsHMe7b8uTo0B5CAf8kw4Tvwq2htE0on3AziV2dFtjsCFhNpk2xavtjkt3zCBw=w240-h480',
    playStore: 'https://play.google.com/store/apps/details?id=es.teletdt.app',
    testingUrl: '',
    videoYoutube: 'https://youtu.be/bYjLP4A4FOw',
    privacidad: 'https://sites.google.com/view/teletdt-privacidad-/inicio',
  },
  {
    id: 'migopdf',
    nombre: 'MigoPDF',
    descripcion:
      'Une, comprime, divide y firma documentos PDF gratis desde tu móvil Android, rápido y sin necesidad de crear cuentas.',
    categoria: 'Productividad',
    estado: 'En prueba cerrada · Google Play',
    disponible: false,
    destacada: false,
    orden: 3,
    icono: './assets/aistudio/icono_512_f6f8ee7e.png',
    playStore: 'https://play.google.com/store/apps/details?id=com.amp77.migopdf',
    testingUrl: 'https://play.google.com/apps/testing/com.amp77.migopdf',
    videoYoutube: 'https://youtu.be/vs66JUwP7as',
    privacidad: 'https://sites.google.com/view/migopdf-privacidad/inicio',
  },
  {
    id: 'ruta-express',
    nombre: 'RutaExpress',
    descripcion:
      'Planificador inteligente de rutas de viaje y diario de escapadas con acceso offline.',
    categoria: 'Viajes',
    estado: 'En prueba cerrada · Google Play',
    disponible: false,
    destacada: false,
    orden: 4,
    icono: './assets/aistudio/rutaexpress-icono-512x512__1__138787be.png',
    playStore: 'https://play.google.com/store/apps/details?id=com.rutaexpress.viajes',
    testingUrl: 'https://play.google.com/apps/testing/com.rutaexpress.viajes',
    videoYoutube: 'https://youtu.be/oYLCK-7JOvI',
    privacidad: 'https://sites.google.com/view/rutaexpress-privacidad/inicio',
  },
];

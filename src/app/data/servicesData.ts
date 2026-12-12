export type ServiceId =
  | 'puntos'
  | 'poligonos'
  | '3d'
  | 'calor'
  | 'rutas'
  | 'catastro';

export interface ServiceUseCase {
  title: string;
  detail: string;
}

export interface ServiceItem {
  id: ServiceId;
  title: string;
  shortDescription: string;
  fullDescription: string;
  engine: 'Leaflet' | 'WebGL API';
  engineBadge: string;
  engineLimitNote: string;
  demoTitle: string;
  demoHint: string;
  useCases: ServiceUseCase[];
  deliverables: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'puntos',
    title: 'Mapas de Puntos',
    shortDescription:
      'Visualización exacta de ubicaciones estratégicas: clientes, sucursales, competidores o puntos de interés (POIs) para decisiones de expansión.',
    fullDescription:
      'Geolocalizamos con precisión tus activos comerciales, cartera de clientes y presencia de competidores sobre cartografía base interactiva, permitiendo filtrar categorías y detectar brechas de cobertura al instante.',
    engine: 'Leaflet',
    engineBadge: 'Leaflet · 2D',
    engineLimitNote:
      'Desarrollado con Leaflet: ideal y ligero para capas vectoriales 2D, marcadores interactivos y popups informativos hasta miles de puntos (más allá de decenas de miles de nodos o vistas 3D inclinadas se requiere renderizado WebGL).',
    demoTitle: 'Red Comercial y Competencia — Corredor Reforma / Roma (CDMX)',
    demoHint:
      'Filtra por categoría y haz clic en cualquier marcador para inspeccionar su ficha e indicadores.',
    useCases: [
      {
        title: 'Expansión de Sucursales',
        detail:
          'Identifica zonas con alta concentración de clientes potenciales y baja presencia de competencia directa.',
      },
      {
        title: 'Auditoría de Fuerza de Ventas',
        detail:
          'Asigna carteras por proximidad geográfica para evitar traslapes entre ejecutivos comerciales.',
      },
      {
        title: 'Mapeo de Proveedores y POIs',
        detail:
          'Centraliza distribuidores, cajeros, centros de acopio o puntos de entrega en un solo visor.',
      },
    ],
    deliverables: [
      'Visor Web Interactivo',
      'GeoJSON / Shapefile',
      'CSV Geocodificado',
      'Ficha Técnica de Ubicaciones',
    ],
  },
  {
    id: 'poligonos',
    title: 'Mapas de Polígonos',
    shortDescription:
      'Creación de áreas y zonas de influencia (isócronas, demarcaciones de ventas) que facilitan la administración de territorios.',
    fullDescription:
      'Delimitamos áreas de influencia reales por tiempo de traslado (isócronas), códigos postales o territorios comerciales para balancear cargas operativas y estimar el mercado potencial dentro de cada perímetro.',
    engine: 'Leaflet',
    engineBadge: 'Leaflet · 2D',
    engineLimitNote:
      'Desarrollado con Leaflet: resuelve con gran fluidez polígonos GeoJSON, estilos dinámicos al pasar el cursor y cálculos de cobertura en plano 2D sin sobrecargar el navegador.',
    demoTitle: 'Isócronas de Cobertura desde Reforma 222 (5, 10 y 15 min)',
    demoHint:
      'Activa o desactiva cada anillo de tiempo y haz clic sobre un polígono para ver población y demanda estimada.',
    useCases: [
      {
        title: 'Zonas de Reparto y Última Milla',
        detail:
          'Define radios de cobertura garantizada de 5, 10 o 15 minutos desde cada tienda o dark store.',
      },
      {
        title: 'Balanceo de Territorios Comerciales',
        detail:
          'Divide ciudades en polígonos equitativos según número de prospectos y potencial de facturación.',
      },
      {
        title: 'Análisis de Canibalización',
        detail:
          'Detecta áreas donde dos sucursales propias compiten por la misma base poblacional.',
      },
    ],
    deliverables: [
      'Capas de Isócronas (GeoJSON)',
      'Matriz Sociodemográfica',
      'Visor Comparativo',
      'Reporte Ejecutivo PDF',
    ],
  },
  {
    id: '3d',
    title: 'Servicios 3D',
    shortDescription:
      'Modelos tridimensionales de terrenos y entornos urbanos para proyectos inmobiliarios, de construcción o planificación.',
    fullDescription:
      'Construimos escenas urbanas y topográficas en tres dimensiones con extrusión real de edificios, inclinación libre de cámara y control de escala vertical para evaluar contexto urbano, alturas y vistas.',
    engine: 'WebGL API',
    engineBadge: 'WebGL API · 3D',
    engineLimitNote:
      'Desarrollado con la WebGL API nativa del navegador (shaders GLSL de vértices y fragmentos, buffers GPU, cámara en perspectiva e intersección rayo-caja sin librerías 3D externas). Supera el límite 2D de Leaflet, mostrando también que WebGL puro opera con geometrías y matrices a bajo nivel sin mapas base ni geocodificación GIS integrada.',
    demoTitle: 'Corredor Paseo de la Reforma — Escena 3D con WebGL API nativa',
    demoHint:
      'Arrastra para orbitar/inclinar la cámara 3D, usa la rueda para zoom, ajusta la escala vertical (uniform GLSL) y haz clic en cualquier edificio.',
    useCases: [
      {
        title: 'Preventa y Marketing Inmobiliario',
        detail:
          'Muestra torres proyectadas en su entorno urbano real para ilustrar alturas, orientación y vistas.',
      },
      {
        title: 'Estudios de Impacto Urbano',
        detail:
          'Evalúa densidad constructiva, corredores de altura y relación de nuevos desarrollos con predios vecinos.',
      },
      {
        title: 'Planificación de Infraestructura',
        detail:
          'Visualiza líneas de vista para telecomunicaciones, antenas, paneles solares o redes urbanas.',
      },
    ],
    deliverables: [
      'Escena WebGL Interactiva',
      'GeoJSON con Atributos de Altura',
      'Modelado Urbano 3D',
      'Vistas Renderizadas',
    ],
  },
  {
    id: 'calor',
    title: 'Mapas de Calor',
    shortDescription:
      'Identifica zonas de alta concentración de datos (ventas, criminalidad, densidad de población) mediante gradientes de color visuales.',
    fullDescription:
      'Transformamos miles de registros dispersos en superficies continuas de densidad mediante renderizado Canvas, revelando focos calientes de demanda, tráfico peatonal o incidencias operativas.',
    engine: 'Leaflet',
    engineBadge: 'Leaflet · 2D',
    engineLimitNote:
      'Desarrollado con Leaflet + capa Canvas 2D personalizada: permite calcular gradientes térmicos dinámicos al cambiar de zoom o intensidad en el cliente, manteniendo un rendimiento ágil para miles de observaciones.',
    demoTitle: 'Densidad de Demanda y Tráfico Peatonal — Centro / Poniente CDMX',
    demoHint:
      'Alterna entre conjuntos de datos y ajusta la intensidad térmica para detectar los clústeres principales.',
    useCases: [
      {
        title: 'Detección de Hotspots de Venta',
        detail:
          'Visualiza dónde se concentran tus tickets promedio más altos o mayor recurrencia de pedidos.',
      },
      {
        title: 'Planeación de Publicidad Exterior',
        detail:
          'Cruza mapas de calor de movilidad y tráfico peatonal para ubicar espectaculares y activaciones.',
      },
      {
        title: 'Monitoreo de Incidencias y Riesgos',
        detail:
          'Agrupa reportes de fallas, siniestros o eventos operativos para priorizar cuadrillas en campo.',
      },
    ],
    deliverables: [
      'Capa Heatmap Interactiva',
      'Análisis de Clústeres',
      'Exportación en Alta Resolución',
      'Dashboard de Indicadores',
    ],
  },
  {
    id: 'rutas',
    title: 'Rutas y Servicios',
    shortDescription:
      'Análisis y optimización de rutas de transporte, distribución y logística para minimizar tiempos, costos y riesgos.',
    fullDescription:
      'Secuenciamos paradas, comparamos recorridos históricos contra trazos optimizados y cuantificamos el ahorro en kilómetros, tiempos de entrega y consumo operativo de tu flotilla.',
    engine: 'Leaflet',
    engineBadge: 'Leaflet · 2D',
    engineLimitNote:
      'Desarrollado con Leaflet: ideal para superponer polilíneas comparativas, paradas numeradas y métricas de desempeño logístico sobre cartografía vial clara y responsiva.',
    demoTitle: 'Comparativa de Ruta de Distribución — CDMX Centro / Condesa / Polanco',
    demoHint:
      'Cambia entre la ruta optimizada, la ruta sin optimizar o compara ambas; haz clic en cada parada para ver su ETA.',
    useCases: [
      {
        title: 'Optimización de Última Milla',
        detail:
          'Reduce recorridos en vacío reordenando entregas por ventanas horarias y cercanía vial.',
      },
      {
        title: 'Rutas de Transporte Corporativo',
        detail:
          'Diseña paradas eficientes para traslado de personal minimizando tiempos de abordaje.',
      },
      {
        title: 'Despacho de Técnicos en Campo',
        detail:
          'Asigna órdenes de servicio diarias según capacidad de atención y distancia entre puntos.',
      },
    ],
    deliverables: [
      'Visor Comparativo de Rutas',
      'Secuencia de Paradas (GPX/GeoJSON)',
      'Cálculo de Ahorro Operativo',
      'Integración con Flotillas',
    ],
  },
  {
    id: 'catastro',
    title: 'Catastro y Topografía',
    shortDescription:
      'Mapeo detallado de predios, linderos y uso de suelo, indispensable para el ordenamiento territorial y valuación inmobiliaria.',
    fullDescription:
      'Digitalizamos polígonos prediales con clave catastral, superficie exacta, niveles permitidos y uso de suelo, combinando cartografía vectorial con vista satelital de alta resolución.',
    engine: 'Leaflet',
    engineBadge: 'Leaflet · 2D',
    engineLimitNote:
      'Desarrollado con Leaflet: soporta cambio instantáneo entre mapa base vectorial y fotografía satelital junto con consulta interactiva de atributos por predio.',
    demoTitle: 'Visor Predial y Uso de Suelo — Manzana Muestra Zona Juárez',
    demoHint:
      'Haz clic sobre cualquier predio para consultar su ficha catastral o alterna entre mapa urbano y vista satelital.',
    useCases: [
      {
        title: 'Due Diligence Inmobiliario',
        detail:
          'Verifica linderos, superficie documental vs. física y normatividad de uso de suelo antes de adquirir.',
      },
      {
        title: 'Actualización de Padrón Catastral',
        detail:
          'Consolida claves prediales, niveles construidos y valuación por manzana en un GIS consultable.',
      },
      {
        title: 'Ordenamiento Territorial y Obra',
        detail:
          'Controla afectaciones, derechos de vía y reservas territoriales en proyectos municipales o privados.',
      },
    ],
    deliverables: [
      'Base Predial Georreferenciada',
      'Fichas Catastrales Digitales',
      'Capas KML / Shapefile / GeoJSON',
      'Ortofoto / Vista Satelital Integrada',
    ],
  },
];

// --- Sample Geospatial Datasets (CDMX) ---

export type PointCategory = 'sucursal' | 'cliente' | 'competencia';

export interface SamplePoint {
  id: string;
  name: string;
  category: PointCategory;
  lat: number;
  lng: number;
  zone: string;
  metric: string;
}

export const POINTS_DATA: SamplePoint[] = [
  {
    id: 's1',
    name: 'Sucursal Reforma 222',
    category: 'sucursal',
    lat: 19.4287,
    lng: -99.1616,
    zone: 'Juárez · Cuauhtémoc',
    metric: '1,420 tickets/mes',
  },
  {
    id: 's2',
    name: 'Sucursal Roma Álvaro Obregón',
    category: 'sucursal',
    lat: 19.4176,
    lng: -99.1628,
    zone: 'Roma Norte',
    metric: '1,180 tickets/mes',
  },
  {
    id: 's3',
    name: 'Sucursal Polanco Masaryk',
    category: 'sucursal',
    lat: 19.4319,
    lng: -99.1935,
    zone: 'Polanco IV Sección',
    metric: '1,690 tickets/mes',
  },
  {
    id: 'c1',
    name: 'Cliente Corporativo Torre Mayor',
    category: 'cliente',
    lat: 19.4244,
    lng: -99.176,
    zone: 'Anzures / Reforma',
    metric: 'Cuenta Tier A · $85k/mes',
  },
  {
    id: 'c2',
    name: 'Cliente Plaza Río de Janeiro',
    category: 'cliente',
    lat: 19.4212,
    lng: -99.1604,
    zone: 'Roma Norte',
    metric: 'Cuenta Tier B · $42k/mes',
  },
  {
    id: 'c3',
    name: 'Cliente Parque México',
    category: 'cliente',
    lat: 19.4117,
    lng: -99.1695,
    zone: 'Hipódromo Condesa',
    metric: 'Cuenta Tier A · $64k/mes',
  },
  {
    id: 'c4',
    name: 'Cliente Antara Corporativo',
    category: 'cliente',
    lat: 19.4392,
    lng: -99.2028,
    zone: 'Granada / Nuevo Polanco',
    metric: 'Cuenta Tier A · $92k/mes',
  },
  {
    id: 'c5',
    name: 'Cliente Alameda Central',
    category: 'cliente',
    lat: 19.4357,
    lng: -99.1445,
    zone: 'Centro Histórico',
    metric: 'Cuenta Tier B · $38k/mes',
  },
  {
    id: 'k1',
    name: 'Competidor Alpha — Zona Rosa',
    category: 'competencia',
    lat: 19.4259,
    lng: -99.1649,
    zone: 'Zona Rosa',
    metric: 'Radio traslape: 350 m',
  },
  {
    id: 'k2',
    name: 'Competidor Beta — Insurgentes',
    category: 'competencia',
    lat: 19.4231,
    lng: -99.1631,
    zone: 'Glorieta Insurgentes',
    metric: 'Tráfico alto · Formato Express',
  },
  {
    id: 'k3',
    name: 'Competidor Gamma — Condesa',
    category: 'competencia',
    lat: 19.4139,
    lng: -99.1738,
    zone: 'Condesa',
    metric: 'Precio medio · 2 cajas',
  },
  {
    id: 'k4',
    name: 'Competidor Delta — Campos Elíseos',
    category: 'competencia',
    lat: 19.4278,
    lng: -99.1942,
    zone: 'Polanco',
    metric: 'Formato Premium',
  },
];

export interface PolygonZone {
  id: '5min' | '10min' | '15min';
  label: string;
  title: string;
  color: string;
  areaKm2: string;
  population: string;
  potentialDemand: string;
  coordinates: [number, number][];
}

export const POLYGONS_DATA: PolygonZone[] = [
  {
    id: '15min',
    label: '15 min',
    title: 'Isócrona 15 min (Cobertura Extendida)',
    color: '#6366f1',
    areaKm2: '14.8 km²',
    population: '218,400 hab.',
    potentialDemand: '6,450 prospectos B2B/B2C',
    coordinates: [
      [19.442, -99.185],
      [19.444, -99.152],
      [19.437, -99.138],
      [19.418, -99.141],
      [19.409, -99.16],
      [19.411, -99.183],
      [19.427, -99.191],
    ],
  },
  {
    id: '10min',
    label: '10 min',
    title: 'Isócrona 10 min (Zona Primaria)',
    color: '#0284c7',
    areaKm2: '6.9 km²',
    population: '112,800 hab.',
    potentialDemand: '3,780 prospectos B2B/B2C',
    coordinates: [
      [19.4365, -99.1765],
      [19.4375, -99.154],
      [19.431, -99.147],
      [19.419, -99.151],
      [19.4165, -99.1665],
      [19.4225, -99.178],
    ],
  },
  {
    id: '5min',
    label: '5 min',
    title: 'Isócrona 5 min (Núcleo Inmediato)',
    color: '#2563eb',
    areaKm2: '2.1 km²',
    population: '39,200 hab.',
    potentialDemand: '1,620 prospectos B2B/B2C',
    coordinates: [
      [19.4328, -99.1695],
      [19.4332, -99.1568],
      [19.4275, -99.1545],
      [19.423, -99.1585],
      [19.4242, -99.1688],
      [19.4295, -99.171],
    ],
  },
];

export type HeatmapDatasetKey = 'demanda' | 'trafico';

export const HEATMAP_DATASETS: Record<
  HeatmapDatasetKey,
  { label: string; description: string; points: [number, number, number][] }
> = {
  demanda: {
    label: 'Demanda Comercial',
    description: 'Concentración de órdenes y consumo por zona',
    points: [
      // Reforma 222 / Zona Rosa hotspot
      [19.4287, -99.1616, 1.0],
      [19.4278, -99.1628, 0.95],
      [19.4268, -99.1642, 0.9],
      [19.4292, -99.1602, 0.85],
      [19.4258, -99.1636, 0.85],
      [19.4274, -99.1651, 0.8],
      [19.4301, -99.1588, 0.75],
      [19.4251, -99.1619, 0.78],
      [19.4282, -99.1579, 0.7],
      [19.4245, -99.1655, 0.72],
      // Roma Norte / Álvaro Obregón
      [19.4176, -99.1628, 0.92],
      [19.4184, -99.1612, 0.88],
      [19.4192, -99.1598, 0.84],
      [19.4169, -99.1644, 0.82],
      [19.4202, -99.1618, 0.76],
      [19.4161, -99.1605, 0.74],
      [19.4188, -99.1659, 0.7],
      [19.4148, -99.1632, 0.65],
      // Polanco Masaryk
      [19.4319, -99.1935, 0.98],
      [19.4322, -99.1912, 0.9],
      [19.4315, -99.196, 0.88],
      [19.4306, -99.1938, 0.84],
      [19.4331, -99.1945, 0.8],
      [19.4298, -99.1905, 0.72],
      [19.4342, -99.1892, 0.68],
      [19.4328, -99.1982, 0.75],
      // Torre Mayor / Reforma Poniente
      [19.4244, -99.176, 0.86],
      [19.4255, -99.1742, 0.8],
      [19.4238, -99.1778, 0.76],
      [19.4264, -99.1725, 0.72],
      // Condesa
      [19.4128, -99.1712, 0.82],
      [19.4115, -99.1695, 0.78],
      [19.4139, -99.1734, 0.75],
      [19.4102, -99.1718, 0.68],
      [19.4145, -99.1685, 0.66],
      // Centro / Alameda
      [19.4357, -99.1445, 0.84],
      [19.4348, -99.1418, 0.8],
      [19.4339, -99.1462, 0.74],
      [19.4362, -99.1485, 0.68],
      [19.4328, -99.1432, 0.66],
      // Antara
      [19.4392, -99.2028, 0.88],
      [19.4401, -99.2015, 0.8],
      [19.4384, -99.2041, 0.76],
    ],
  },
  trafico: {
    label: 'Tráfico Peatonal',
    description: 'Flujo estimado en corredores de tránsito y nodos de metro',
    points: [
      // Centro Histórico / Bellas Artes / Madero
      [19.4342, -99.1395, 1.0],
      [19.4352, -99.1412, 0.96],
      [19.4335, -99.1368, 0.95],
      [19.4348, -99.1438, 0.9],
      [19.4326, -99.1385, 0.88],
      [19.4361, -99.1404, 0.84],
      [19.4339, -99.1469, 0.82],
      // Glorieta Insurgentes / Zona Rosa
      [19.4235, -99.1631, 0.98],
      [19.4248, -99.1639, 0.92],
      [19.4262, -99.1645, 0.88],
      [19.4225, -99.1624, 0.86],
      [19.4275, -99.1622, 0.85],
      [19.4254, -99.1662, 0.8],
      // Reforma Ángel / Diana
      [19.427, -99.1676, 0.94],
      [19.4256, -99.1722, 0.88],
      [19.4281, -99.1648, 0.84],
      [19.4245, -99.1761, 0.82],
      // Buenavista / Revolución
      [19.4455, -99.1525, 0.9],
      [19.4392, -99.1546, 0.84],
      [19.4365, -99.154, 0.78],
      // Chapultepec / Sevilla
      [19.4211, -99.1759, 0.92],
      [19.422, -99.1707, 0.85],
      [19.4202, -99.1778, 0.82],
      // Polanco Auditorio / Masaryk
      [19.4255, -99.1918, 0.88],
      [19.4318, -99.1932, 0.82],
      [19.4335, -99.1885, 0.74],
      // Roma / Condesa
      [19.4178, -99.1631, 0.76],
      [19.4146, -99.1699, 0.72],
      [19.4189, -99.1566, 0.74],
    ],
  },
};

export interface RouteStop {
  order: number;
  name: string;
  lat: number;
  lng: number;
  eta: string;
  packages: number;
}

export interface RouteVariant {
  id: 'optimizada' | 'original';
  label: string;
  distanceKm: number;
  durationMin: number;
  color: string;
  path: [number, number][];
  stops: RouteStop[];
}

export const ROUTES_DATA: Record<'optimizada' | 'original', RouteVariant> = {
  optimizada: {
    id: 'optimizada',
    label: 'Ruta Optimizada',
    distanceKm: 13.4,
    durationMin: 38,
    color: '#2563eb',
    path: [
      [19.4287, -99.1616],
      [19.4255, -99.168],
      [19.4244, -99.176],
      [19.4278, -99.186],
      [19.4319, -99.1935],
      [19.4215, -99.181],
      [19.4128, -99.1712],
      [19.4176, -99.1628],
      [19.4287, -99.1616],
    ],
    stops: [
      {
        order: 1,
        name: 'CEDIS Reforma 222 (Salida)',
        lat: 19.4287,
        lng: -99.1616,
        eta: '09:00',
        packages: 0,
      },
      {
        order: 2,
        name: 'Parada 2 · Torre Mayor',
        lat: 19.4244,
        lng: -99.176,
        eta: '09:08',
        packages: 18,
      },
      {
        order: 3,
        name: 'Parada 3 · Polanco Masaryk',
        lat: 19.4319,
        lng: -99.1935,
        eta: '09:17',
        packages: 24,
      },
      {
        order: 4,
        name: 'Parada 4 · Condesa Parque México',
        lat: 19.4128,
        lng: -99.1712,
        eta: '09:29',
        packages: 15,
      },
      {
        order: 5,
        name: 'Parada 5 · Roma Norte',
        lat: 19.4176,
        lng: -99.1628,
        eta: '09:35',
        packages: 12,
      },
    ],
  },
  original: {
    id: 'original',
    label: 'Ruta Sin Optimizar',
    distanceKm: 20.6,
    durationMin: 61,
    color: '#64748b',
    path: [
      [19.4287, -99.1616],
      [19.4128, -99.1712],
      [19.429, -99.188],
      [19.4319, -99.1935],
      [19.4176, -99.1628],
      [19.4244, -99.176],
      [19.4287, -99.1616],
    ],
    stops: [
      {
        order: 1,
        name: 'CEDIS Reforma 222',
        lat: 19.4287,
        lng: -99.1616,
        eta: '09:00',
        packages: 0,
      },
      {
        order: 2,
        name: 'Condesa (cruce inverso)',
        lat: 19.4128,
        lng: -99.1712,
        eta: '09:16',
        packages: 15,
      },
      {
        order: 3,
        name: 'Polanco Masaryk',
        lat: 19.4319,
        lng: -99.1935,
        eta: '09:33',
        packages: 24,
      },
      {
        order: 4,
        name: 'Roma Norte',
        lat: 19.4176,
        lng: -99.1628,
        eta: '09:49',
        packages: 12,
      },
      {
        order: 5,
        name: 'Torre Mayor',
        lat: 19.4244,
        lng: -99.176,
        eta: '09:58',
        packages: 18,
      },
    ],
  },
};

export interface CadastreParcel {
  id: string;
  clave: string;
  nombre: string;
  uso: 'Comercial' | 'Residencial' | 'Mixto' | 'Equipamiento';
  areaM2: number;
  niveles: number;
  valorEstimado: string;
  color: string;
  coordinates: [number, number][];
}

export const CADASTRE_PARCELS: CadastreParcel[] = [
  {
    id: 'p1',
    clave: '011-045-01',
    nombre: 'Predio A · Frente Paseo de la Reforma',
    uso: 'Comercial',
    areaM2: 2450,
    niveles: 18,
    valorEstimado: '$196.0M MXN',
    color: '#2563eb',
    coordinates: [
      [19.4291, -99.1627],
      [19.4294, -99.1618],
      [19.4288, -99.1614],
      [19.4285, -99.1623],
    ],
  },
  {
    id: 'p2',
    clave: '011-045-02',
    nombre: 'Predio B · Esquina Havre',
    uso: 'Mixto',
    areaM2: 1820,
    niveles: 12,
    valorEstimado: '$124.5M MXN',
    color: '#7c3aed',
    coordinates: [
      [19.4285, -99.1623],
      [19.4288, -99.1614],
      [19.4282, -99.161],
      [19.4279, -99.1619],
    ],
  },
  {
    id: 'p3',
    clave: '011-045-03',
    nombre: 'Predio C · Calle Nápoles',
    uso: 'Residencial',
    areaM2: 1180,
    niveles: 6,
    valorEstimado: '$58.2M MXN',
    color: '#059669',
    coordinates: [
      [19.4279, -99.1619],
      [19.4282, -99.161],
      [19.4276, -99.1606],
      [19.4273, -99.1615],
    ],
  },
  {
    id: 'p4',
    clave: '011-045-04',
    nombre: 'Predio D · Equipamiento Urbano',
    uso: 'Equipamiento',
    areaM2: 1640,
    niveles: 3,
    valorEstimado: '$69.0M MXN',
    color: '#d97706',
    coordinates: [
      [19.4294, -99.1618],
      [19.4297, -99.1609],
      [19.429, -99.1605],
      [19.4288, -99.1614],
    ],
  },
  {
    id: 'p5',
    clave: '011-045-05',
    nombre: 'Predio E · Corredor Niza',
    uso: 'Comercial',
    areaM2: 2050,
    niveles: 14,
    valorEstimado: '$152.0M MXN',
    color: '#2563eb',
    coordinates: [
      [19.4288, -99.1614],
      [19.429, -99.1605],
      [19.4284, -99.1601],
      [19.4282, -99.161],
    ],
  },
  {
    id: 'p6',
    clave: '011-045-06',
    nombre: 'Predio F · Interior Juárez',
    uso: 'Mixto',
    areaM2: 1390,
    niveles: 8,
    valorEstimado: '$74.8M MXN',
    color: '#7c3aed',
    coordinates: [
      [19.4282, -99.161],
      [19.4284, -99.1601],
      [19.4278, -99.1597],
      [19.4276, -99.1606],
    ],
  },
];

// GeoJSON FeatureCollection in [lng, lat] for WebGL MapLibre fill-extrusion
function makeRectFeature(
  id: string,
  name: string,
  centerLng: number,
  centerLat: number,
  halfWidth: number,
  halfHeight: number,
  height: number,
  floors: number,
  uso: string,
  color: string,
) {
  const minLng = centerLng - halfWidth;
  const maxLng = centerLng + halfWidth;
  const minLat = centerLat - halfHeight;
  const maxLat = centerLat + halfHeight;
  return {
    type: 'Feature' as const,
    id,
    properties: { id, name, height, floors, uso, color },
    geometry: {
      type: 'Polygon' as const,
      coordinates: [
        [
          [minLng, minLat],
          [maxLng, minLat],
          [maxLng, maxLat],
          [minLng, maxLat],
          [minLng, minLat],
        ],
      ],
    },
  };
}

export const BUILDINGS_3D_GEOJSON = {
  type: 'FeatureCollection' as const,
  features: [
    makeRectFeature('b1', 'Torre Reforma 222 (Corporativo)', -99.1616, 19.4287, 0.00045, 0.00038, 128, 31, 'Mixto / Corporativo', '#2563eb'),
    makeRectFeature('b2', 'Torre Residencial Reforma 222', -99.1624, 19.4283, 0.00036, 0.00032, 98, 25, 'Residencial', '#3b82f6'),
    makeRectFeature('b3', 'Torre Diana', -99.1721, 19.4258, 0.00044, 0.00042, 158, 33, 'Oficinas', '#1d4ed8'),
    makeRectFeature('b4', 'Torre Mayor', -99.1758, 19.4244, 0.0005, 0.00045, 225, 55, 'Corporativo', '#1e40af'),
    makeRectFeature('b5', 'Torre Reforma (Icono)', -99.1748, 19.4251, 0.00042, 0.0004, 246, 57, 'Corporativo', '#0284c7'),
    makeRectFeature('b6', 'Torre BBVA', -99.1767, 19.4237, 0.00046, 0.00042, 235, 50, 'Financiero', '#0369a1'),
    makeRectFeature('b7', 'Torre HSBC Reforma', -99.1674, 19.4272, 0.0004, 0.00036, 136, 36, 'Financiero', '#2563eb'),
    makeRectFeature('b8', 'Hotel Sheraton María Isabel', -99.1682, 19.4276, 0.00048, 0.00038, 86, 22, 'Hotelería', '#6366f1'),
    makeRectFeature('b9', 'St. Regis / Torre Libertad', -99.1712, 19.4263, 0.00038, 0.00036, 150, 32, 'Hotelería / Residencial', '#4f46e5'),
    makeRectFeature('b10', 'Edificio Bolsa Mexicana', -99.1652, 19.4281, 0.00042, 0.00035, 118, 26, 'Financiero', '#1d4ed8'),
    makeRectFeature('b11', 'Corporativo Reforma 250', -99.1639, 19.4284, 0.00038, 0.00033, 142, 34, 'Oficinas', '#3b82f6'),
    makeRectFeature('b12', 'Edificio Zona Rosa Niza', -99.1638, 19.4265, 0.00035, 0.0003, 54, 14, 'Comercial', '#0ea5e9'),
    makeRectFeature('b13', 'Bloque Comercial Amberes', -99.1656, 19.4257, 0.00032, 0.00028, 42, 11, 'Comercial', '#38bdf8'),
    makeRectFeature('b14', 'Edificio Río Lerma', -99.1671, 19.4292, 0.00036, 0.00028, 62, 16, 'Oficinas', '#60a5fa'),
    makeRectFeature('b15', 'Conjunto Cuauhtémoc Norte', -99.1695, 19.4289, 0.00038, 0.0003, 72, 18, 'Mixto', '#818cf8'),
    makeRectFeature('b16', 'Torre Río Tiber', -99.1704, 19.4282, 0.00034, 0.0003, 88, 22, 'Oficinas', '#3b82f6'),
    makeRectFeature('b17', 'Edificio Génova', -99.1647, 19.4252, 0.0003, 0.00028, 36, 9, 'Comercial', '#0284c7'),
    makeRectFeature('b18', 'Torre Reforma Latino', -99.1604, 19.4294, 0.0004, 0.00034, 185, 45, 'Corporativo', '#1e3a8a'),
  ],
};

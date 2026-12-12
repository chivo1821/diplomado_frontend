import { ServiceId } from './servicesData';

export type PortfolioCategoryFilter =
  | 'todos'
  | 'calor'
  | 'rutas'
  | '3d'
  | 'poligonos_catastro'
  | 'puntos';

export const PORTFOLIO_FILTERS: {
  id: PortfolioCategoryFilter;
  label: string;
}[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'calor', label: 'Mapas de Calor' },
  { id: 'rutas', label: 'Rutas y Servicios' },
  { id: '3d', label: 'Servicios 3D' },
  { id: 'poligonos_catastro', label: 'Polígonos y Catastro' },
  { id: 'puntos', label: 'Mapas de Puntos' },
];

export interface PortfolioCase {
  id: string;
  title: string;
  categoryLabel: string;
  filterKey: Exclude<PortfolioCategoryFilter, 'todos'>;
  serviceId: ServiceId;
  image: string;
  clientSector: string;
  location: string;
  highlightMetric: string;
  challenge: string;
  solution: string;
  kpis: { value: string; label: string }[];
  chartTitle: string;
  chartUnit: string;
  chartData: { label: string; antes: number; despues: number }[];
  simulator: {
    title: string;
    unitLabel: string;
    min: number;
    max: number;
    step: number;
    defaultValue: number;
    compute: (value: number) => {
      label: string;
      value: string;
      accent?: boolean;
    }[];
  };
  quoteDraft: string;
}

export const PORTFOLIO_CASES: PortfolioCase[] = [
  {
    id: 'demanda-comercial',
    title: 'Análisis de Demanda Comercial',
    categoryLabel: 'Mapas de Calor',
    filterKey: 'calor',
    serviceId: 'calor',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZWF0bWFwJTIwZGF0YXxlbnwxfHx8fDE3ODA0MTEyODF8MA&ixlib=rb-4.1.0&q=80&w=1080',
    clientSector: 'Retail y Consumo Masivo',
    location: 'CDMX · Poniente y Centro',
    highlightMetric: '+28% ventas en hotspots',
    challenge:
      'Una cadena comercial con más de 18,000 tickets mensuales analizaba sus ventas solo en hojas de cálculo por código postal, sin distinguir micro-corredores de alta demanda ni horarios pico.',
    solution:
      'Geolocalizamos transacciones históricas y flujo peatonal sobre capas de calor dinámicas, revelando 5 clústeres de alto ticket donde se reorientaron campañas locales y puntos de venta.',
    kpis: [
      { value: '+28%', label: 'Conversión en zonas clave' },
      { value: '18.4k', label: 'Puntos geolocalizados' },
      { value: '5', label: 'Hotspots priorizados' },
    ],
    chartTitle: 'Índice de captura comercial por corredor (Base 100)',
    chartUnit: 'pts',
    chartData: [
      { label: 'Reforma', antes: 62, despues: 89 },
      { label: 'Polanco', antes: 68, despues: 94 },
      { label: 'Roma Nte.', antes: 54, despues: 81 },
      { label: 'Centro', antes: 59, despues: 78 },
    ],
    simulator: {
      title: 'Simula el impacto según tus puntos o zonas evaluadas',
      unitLabel: 'zonas',
      min: 3,
      max: 30,
      step: 1,
      defaultValue: 10,
      compute: (zonas) => [
        {
          label: 'Hotspots detectados',
          value: `${Math.max(1, Math.round(zonas * 0.45))} corredores`,
        },
        {
          label: 'Incremento estimado',
          value: `+${Math.round(zonas * 2.4)}% alcance`,
          accent: true,
        },
        {
          label: 'Ahorro en pauta OOH',
          value: `$${(zonas * 14500).toLocaleString('es-MX')} MXN/mes`,
        },
      ],
    },
    quoteDraft:
      'Me interesa un mapa de calor similar al caso "Análisis de Demanda Comercial" para identificar zonas de mayor concentración de ventas y flujo de clientes.',
  },
  {
    id: 'flotillas-distribucion',
    title: 'Optimización de Flotillas de Distribución',
    categoryLabel: 'Rutas y Servicios',
    filterKey: 'rutas',
    serviceId: 'rutas',
    image:
      'https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsb2dpc3RpY3MlMjB0cmFuc3BvcnQlMjByb3V0ZSUyMG1hcHxlbnwxfHx8fDE3ODA0MTEyODJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    clientSector: 'Logística y Última Milla',
    location: 'Zona Metropolitana CDMX',
    highlightMetric: '-35% km recorridos',
    challenge:
      'Las unidades de reparto salían con secuencias manuales definidas por experiencia de cada operador, generando cruces repetidos entre colonias y retrasos en ventanas matutinas.',
    solution:
      'Reordenamos las paradas por cercanía vial y capacidad de carga, incorporando un visor comparativo de ruta original vs. optimizada con tiempos estimados de llegada (ETA).',
    kpis: [
      { value: '-35%', label: 'Kilómetros por jornada' },
      { value: '-23 min', label: 'Menor tiempo por circuito' },
      { value: '96%', label: 'Entregas en ventana' },
    ],
    chartTitle: 'Distancia promedio diaria por ruta (km)',
    chartUnit: 'km',
    chartData: [
      { label: 'Ruta Centro', antes: 24, despues: 15 },
      { label: 'Ruta Poniente', antes: 21, despues: 13 },
      { label: 'Ruta Sur', antes: 27, despues: 18 },
      { label: 'Ruta Norte', antes: 19, despues: 13 },
    ],
    simulator: {
      title: 'Simula el ahorro mensual según el tamaño de tu flotilla',
      unitLabel: 'vehículos',
      min: 2,
      max: 50,
      step: 1,
      defaultValue: 12,
      compute: (vehiculos) => [
        {
          label: 'Km ahorrados al mes',
          value: `${(vehiculos * 158).toLocaleString('es-MX')} km`,
          accent: true,
        },
        {
          label: 'Horas operativas liberadas',
          value: `${(vehiculos * 9).toLocaleString('es-MX')} h/mes`,
        },
        {
          label: 'Ahorro estimado combustible',
          value: `$${(vehiculos * 4200).toLocaleString('es-MX')} MXN/mes`,
        },
      ],
    },
    quoteDraft:
      'Quiero optimizar nuestras rutas de reparto como en el caso "Optimización de Flotillas de Distribución", comparando recorridos actuales vs. secuenciación eficiente.',
  },
  {
    id: 'infraestructura-urbana-3d',
    title: 'Modelado de Infraestructura Urbana',
    categoryLabel: 'Servicios 3D',
    filterKey: '3d',
    serviceId: '3d',
    image:
      'https://images.unsplash.com/photo-1614783702763-48dcc1f32a91?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHwzZCUyMGNpdHklMjBtYXB8ZW58MXx8fHwxNzgwNDExMjgyfDA&ixlib=rb-4.1.0&q=80&w=1080',
    clientSector: 'Desarrollo Inmobiliario y Arquitectura',
    location: 'Paseo de la Reforma · CDMX',
    highlightMetric: '3x más ágil en revisión',
    challenge:
      'Los planos 2D no permitían comunicar claramente la relación volumétrica de nuevas torres corporativas con los edificios colindantes ante inversionistas y comités urbanos.',
    solution:
      'Construimos una escena 3D interactiva acelerada por WebGL con alturas reales, niveles, uso de suelo y control orbital de cámara para explorar el corredor desde cualquier ángulo.',
    kpis: [
      { value: '3x', label: 'Aprobación visual más rápida' },
      { value: '18', label: 'Torres modeladas en corredor' },
      { value: '60 fps', label: 'Navegación WebGL fluida' },
    ],
    chartTitle: 'Tiempo de revisión técnica y comercial (días)',
    chartUnit: 'días',
    chartData: [
      { label: 'Anteproyecto', antes: 18, despues: 6 },
      { label: 'Comité Urbano', antes: 25, despues: 9 },
      { label: 'Preventa B2B', antes: 14, despues: 5 },
      { label: 'Ajustes', antes: 12, despues: 4 },
    ],
    simulator: {
      title: 'Simula la escala de tu desarrollo inmobiliario o urbano',
      unitLabel: 'edificios',
      min: 1,
      max: 40,
      step: 1,
      defaultValue: 8,
      compute: (edificios) => [
        {
          label: 'Volumetrías integradas',
          value: `${edificios} bloques 3D`,
        },
        {
          label: 'Días de revisión ahorrados',
          value: `-${Math.round(edificios * 1.8)} días`,
          accent: true,
        },
        {
          label: 'Niveles promedio modelados',
          value: `${edificios * 14} pisos totales`,
        },
      ],
    },
    quoteDraft:
      'Necesito un modelo 3D interactivo en WebGL como el de "Modelado de Infraestructura Urbana" para visualizar alturas, entorno y ficha de edificios.',
  },
  {
    id: 'delimitacion-predios-catastro',
    title: 'Delimitación de Predios y Zonificación',
    categoryLabel: 'Mapas de Polígonos y Catastro',
    filterKey: 'poligonos_catastro',
    serviceId: 'catastro',
    image:
      'https://images.unsplash.com/photo-1520299607509-dcd935f9a839?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0b3BvZ3JhcGhpYyUyMG1hcHxlbnwxfHx8fDE3ODAzNDM2MTZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    clientSector: 'Valuación y Ordenamiento Territorial',
    location: 'Colonia Juárez · CDMX',
    highlightMetric: '100% padrón validado',
    challenge:
      'La cartera predial presentaba discrepancias entre superficies escrituradas y linderos reales, además de consultas lentas en archivos planos sin vista satelital.',
    solution:
      'Digitalizamos manzanas y predios con clave catastral, uso de suelo, niveles y valuación estimada en un visor web con conmutación instantánea entre cartografía urbana y satelital.',
    kpis: [
      { value: '100%', label: 'Predios conciliados' },
      { value: '-70%', label: 'Tiempo de consulta predial' },
      { value: '2', label: 'Capas base (Urbano / Satélite)' },
    ],
    chartTitle: 'Minutos promedio para dictamen técnico por predio',
    chartUnit: 'min',
    chartData: [
      { label: 'Linderos', antes: 45, despues: 12 },
      { label: 'Uso de suelo', antes: 32, despues: 8 },
      { label: 'Superficie', antes: 38, despues: 10 },
      { label: 'Ficha final', antes: 50, despues: 14 },
    ],
    simulator: {
      title: 'Simula la digitalización de tu padrón o cartera de predios',
      unitLabel: 'predios',
      min: 5,
      max: 250,
      step: 5,
      defaultValue: 40,
      compute: (predios) => [
        {
          label: 'Horas de dictamen ahorradas',
          value: `${Math.round(predios * 1.9)} h`,
          accent: true,
        },
        {
          label: 'Discrepancias prevenidas',
          value: `~${Math.max(1, Math.round(predios * 0.14))} lotes`,
        },
        {
          label: 'Fichas digitales generadas',
          value: `${predios} fichas`,
        },
      ],
    },
    quoteDraft:
      'Requiero un visor de catastro y delimitación predial como en "Delimitación de Predios y Zonificación" con fichas por lote y vista satelital.',
  },
  {
    id: 'expansion-red-sucursales',
    title: 'Expansión de Red de Sucursales',
    categoryLabel: 'Mapas de Puntos',
    filterKey: 'puntos',
    serviceId: 'puntos',
    image:
      'https://images.unsplash.com/photo-1584972191378-d70853fc47fc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwbWFwJTIwdmlld3xlbnwxfHx8fDE3ODA0MTEyODV8MA&ixlib=rb-4.1.0&q=80&w=1080',
    clientSector: 'Banca y Franquicias',
    location: 'Reforma · Roma · Polanco',
    highlightMetric: '+41% precisión de apertura',
    challenge:
      'Al evaluar nuevos locales, el equipo no visualizaba simultáneamente dónde estaban sus sucursales actuales, sus clientes corporativos y la cercanía de competidores directos.',
    solution:
      'Estructuramos un mapa de puntos multicategoría con filtros en tiempo real y fichas de desempeño por ubicación para priorizar sitios sin canibalizar tiendas existentes.',
    kpis: [
      { value: '+41%', label: 'Acierto en nuevas aperturas' },
      { value: '0', label: 'Traslapes críticos' },
      { value: '3', label: 'Capas (Propios / Clientes / Rivales)' },
    ],
    chartTitle: 'Afluencia mensual promedio en nuevas aperturas (cientos)',
    chartUnit: 'cientos',
    chartData: [
      { label: 'Mes 1', antes: 14, despues: 21 },
      { label: 'Mes 3', antes: 18, despues: 27 },
      { label: 'Mes 6', antes: 22, despues: 32 },
      { label: 'Mes 12', antes: 25, despues: 36 },
    ],
    simulator: {
      title: 'Simula la evaluación de ubicaciones candidatas',
      unitLabel: 'ubicaciones',
      min: 3,
      max: 60,
      step: 1,
      defaultValue: 15,
      compute: (ubicaciones) => [
        {
          label: 'Sitios de alto potencial',
          value: `${Math.max(1, Math.round(ubicaciones * 0.28))} top picks`,
          accent: true,
        },
        {
          label: 'Riesgos de traslape evitados',
          value: `${Math.max(1, Math.round(ubicaciones * 0.22))} locales`,
        },
        {
          label: 'Tiempo de evaluación',
          value: `${Math.max(2, Math.round(ubicaciones * 0.4))} días`,
        },
      ],
    },
    quoteDraft:
      'Busco un mapa de puntos multicategoría como "Expansión de Red de Sucursales" para cruzar nuestras tiendas, clientes y competencia.',
  },
  {
    id: 'cobertura-isocronas-ultima-milla',
    title: 'Cobertura de Última Milla por Isócronas',
    categoryLabel: 'Mapas de Polígonos',
    filterKey: 'poligonos_catastro',
    serviceId: 'poligonos',
    image:
      'https://images.unsplash.com/photo-1524661135-423995f22d0b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    clientSector: 'E-Commerce y Dark Stores',
    location: 'Corredor Central CDMX',
    highlightMetric: '-22% tiempo de entrega',
    challenge:
      'Las zonas de reparto definidas por radios circulares ignoraban avenidas principales y barreras viales, provocando promesas de entrega incumplidas en horas pico.',
    solution:
      'Generamos polígonos isócronos reales a 5, 10 y 15 minutos desde cada nodo logístico, cruzados con población objetivo para equilibrar territorios de cobertura.',
    kpis: [
      { value: '-22%', label: 'Tiempo promedio de entrega' },
      { value: '218k', label: 'Habitantes cubiertos (15 min)' },
      { value: '+34%', label: 'Eficiencia de dark stores' },
    ],
    chartTitle: 'Porcentaje de pedidos entregados dentro de SLA (%)',
    chartUnit: '%',
    chartData: [
      { label: 'Anillo 5m', antes: 78, despues: 97 },
      { label: 'Anillo 10m', antes: 69, despues: 93 },
      { label: 'Anillo 15m', antes: 58, despues: 88 },
      { label: 'Promedio', antes: 68, despues: 93 },
    ],
    simulator: {
      title: 'Simula la cobertura según tus nodos o centros de reparto',
      unitLabel: 'nodos',
      min: 1,
      max: 20,
      step: 1,
      defaultValue: 4,
      compute: (nodos) => [
        {
          label: 'Población cubierta (10 min)',
          value: `${(nodos * 98000).toLocaleString('es-MX')} hab.`,
          accent: true,
        },
        {
          label: 'Área útil aproximada',
          value: `${(nodos * 6.9).toFixed(1)} km²`,
        },
        {
          label: 'Pedidos potenciales/día',
          value: `${(nodos * 420).toLocaleString('es-MX')} órdenes`,
        },
      ],
    },
    quoteDraft:
      'Quiero delimitar zonas de cobertura por tiempos de traslado (isócronas) como en "Cobertura de Última Milla por Isócronas".',
  },
];

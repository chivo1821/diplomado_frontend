import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Flame,
  Layers,
  MapPin,
  Route as RouteIcon,
  Satellite,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CADASTRE_PARCELS,
  CadastreParcel,
  HEATMAP_DATASETS,
  HeatmapDatasetKey,
  POINTS_DATA,
  POLYGONS_DATA,
  PointCategory,
  ROUTES_DATA,
  ServiceId,
} from '../data/servicesData';
import { WebGL3DScene } from './WebGL3DScene';

interface ServiceMapDemoProps {
  serviceId: ServiceId;
}

const URBAN_BASEMAP_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
const LIGHT_BASEMAP_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_SATELLITE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const ESRI_ATTRIBUTION = 'Tiles &copy; Esri';

function createColorGradientLUT(): Uint8ClampedArray {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Uint8ClampedArray(256 * 4);

  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0.0, 'rgba(37, 99, 235, 0)');
  grad.addColorStop(0.2, 'rgba(37, 99, 235, 0.7)');
  grad.addColorStop(0.45, 'rgba(6, 182, 212, 0.85)');
  grad.addColorStop(0.65, 'rgba(34, 197, 94, 0.9)');
  grad.addColorStop(0.82, 'rgba(250, 204, 21, 0.95)');
  grad.addColorStop(1.0, 'rgba(239, 68, 68, 1)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 1);

  return ctx.getImageData(0, 0, 256, 1).data;
}

class CanvasHeatmapLayer extends L.Layer {
  private canvas: HTMLCanvasElement | null = null;
  private points: [number, number, number][];
  private intensity: number;
  private lut: Uint8ClampedArray;
  private mapRef: L.Map | null = null;

  constructor(points: [number, number, number][], intensity = 1) {
    super();
    this.points = points;
    this.intensity = intensity;
    this.lut = createColorGradientLUT();
  }

  setData(points: [number, number, number][], intensity: number) {
    this.points = points;
    this.intensity = intensity;
    this.redraw();
  }

  onAdd(map: L.Map): this {
    this.mapRef = map;
    const canvas = L.DomUtil.create(
      'canvas',
      'leaflet-heatmap-layer leaflet-zoom-animated',
    ) as HTMLCanvasElement;
    canvas.style.pointerEvents = 'none';
    canvas.style.position = 'absolute';
    this.canvas = canvas;

    map.getPanes().overlayPane.appendChild(canvas);
    map.on('moveend zoomend viewreset resize', this.redraw, this);
    this.redraw();
    return this;
  }

  onRemove(map: L.Map): this {
    map.off('moveend zoomend viewreset resize', this.redraw, this);
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    this.canvas = null;
    this.mapRef = null;
    return this;
  }

  private redraw = () => {
    const map = this.mapRef;
    const canvas = this.canvas;
    if (!map || !canvas) return;

    const size = map.getSize();
    if (size.x <= 0 || size.y <= 0) return;

    canvas.width = size.x;
    canvas.height = size.y;

    const topLeft = map.containerPointToLayerPoint([0, 0]);
    L.DomUtil.setPosition(canvas, topLeft);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, size.x, size.y);

    const offscreen = document.createElement('canvas');
    offscreen.width = size.x;
    offscreen.height = size.y;
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) return;

    const zoom = map.getZoom();
    const radius = Math.max(22, Math.min(44, (zoom - 10) * 6 + 22));

    for (const [lat, lng, weight] of this.points) {
      const pt = map.latLngToContainerPoint([lat, lng]);
      if (
        pt.x < -radius ||
        pt.y < -radius ||
        pt.x > size.x + radius ||
        pt.y > size.y + radius
      ) {
        continue;
      }

      const alpha = Math.min(0.85, Math.max(0.08, weight * 0.42 * this.intensity));
      const grad = offCtx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, radius);
      grad.addColorStop(0, `rgba(0, 0, 0, ${alpha})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      offCtx.fillStyle = grad;
      offCtx.beginPath();
      offCtx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      offCtx.fill();
    }

    const imgData = offCtx.getImageData(0, 0, size.x, size.y);
    const pixels = imgData.data;
    for (let i = 0; i < pixels.length; i += 4) {
      const a = pixels[i + 3];
      if (a > 0) {
        const lutIdx = a * 4;
        pixels[i] = this.lut[lutIdx];
        pixels[i + 1] = this.lut[lutIdx + 1];
        pixels[i + 2] = this.lut[lutIdx + 2];
        pixels[i + 3] = Math.min(220, this.lut[lutIdx + 3]);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  };
}

function createPinIcon(color: string, label?: string) {
  const inner = label
    ? `<span style="font-size:11px;font-weight:700;color:#fff;line-height:1;">${label}</span>`
    : `<span style="width:8px;height:8px;border-radius:9999px;background:#fff;display:block;"></span>`;
  return L.divIcon({
    className: 'geosolutions-div-icon',
    html: `<div style="width:26px;height:26px;border-radius:9999px;background:${color};border:2.5px solid #ffffff;box-shadow:0 3px 10px rgba(15,23,42,0.35);display:flex;align-items:center;justify-content:center;">${inner}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -14],
  });
}

const CATEGORY_META: Record<
  PointCategory,
  { label: string; color: string; pillClass: string }
> = {
  sucursal: {
    label: 'Sucursales',
    color: '#2563eb',
    pillClass: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  cliente: {
    label: 'Clientes',
    color: '#059669',
    pillClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  competencia: {
    label: 'Competencia',
    color: '#e11d48',
    pillClass: 'bg-rose-100 text-rose-800 border-rose-200',
  },
};

export function ServiceMapDemo({ serviceId }: ServiceMapDemoProps) {
  if (serviceId === '3d') {
    return <WebGL3DScene />;
  }
  return <LeafletServiceDemo serviceId={serviceId} />;
}

function LeafletServiceDemo({
  serviceId,
}: {
  serviceId: Exclude<ServiceId, '3d'>;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const heatmapLayerRef = useRef<CanvasHeatmapLayer | null>(null);
  const basemapLayerRef = useRef<L.TileLayer | null>(null);

  // Interactive controls state per service
  const [pointFilter, setPointFilter] = useState<'all' | PointCategory>('all');
  const [visibleZones, setVisibleZones] = useState<Record<string, boolean>>({
    '5min': true,
    '10min': true,
    '15min': true,
  });
  const [heatDataset, setHeatDataset] = useState<HeatmapDatasetKey>('demanda');
  const [heatIntensity, setHeatIntensity] = useState<number>(1.0);
  const [routeView, setRouteView] = useState<
    'optimizada' | 'original' | 'comparar'
  >('comparar');
  const [selectedParcel, setSelectedParcel] = useState<CadastreParcel>(
    CADASTRE_PARCELS[0],
  );
  const [basemapMode, setBasemapMode] = useState<'urban' | 'satellite'>('urban');

  const filteredPoints = useMemo(() => {
    if (pointFilter === 'all') return POINTS_DATA;
    return POINTS_DATA.filter((pt) => pt.category === pointFilter);
  }, [pointFilter]);

  // Initialize Leaflet map once per serviceId
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const initialCenter: [number, number] =
      serviceId === 'catastro' ? [19.4285, -99.1613] : [19.4265, -99.171];
    const initialZoom =
      serviceId === 'catastro'
        ? 17
        : serviceId === 'poligonos'
          ? 13
          : 13;

    const map = L.map(el, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: true,
    });

    const useLightBase = serviceId === 'calor' || serviceId === 'poligonos';
    const baseLayer = L.tileLayer(
      useLightBase ? LIGHT_BASEMAP_URL : URBAN_BASEMAP_URL,
      {
        attribution: ESRI_ATTRIBUTION,
        maxZoom: 19,
      },
    ).addTo(map);

    const group = L.layerGroup().addTo(map);

    mapRef.current = map;
    basemapLayerRef.current = baseLayer;
    overlayGroupRef.current = group;

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    ro.observe(el);

    const timer = window.setTimeout(() => {
      map.invalidateSize({ animate: false });
    }, 260);

    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
      if (heatmapLayerRef.current) {
        map.removeLayer(heatmapLayerRef.current);
        heatmapLayerRef.current = null;
      }
      map.remove();
      mapRef.current = null;
      basemapLayerRef.current = null;
      overlayGroupRef.current = null;
    };
  }, [serviceId]);

  // Switch basemap for Catastro
  useEffect(() => {
    const map = mapRef.current;
    if (!map || serviceId !== 'catastro') return;

    if (basemapLayerRef.current) {
      map.removeLayer(basemapLayerRef.current);
    }

    const nextLayer =
      basemapMode === 'satellite'
        ? L.tileLayer(ESRI_SATELLITE_URL, {
            attribution: ESRI_ATTRIBUTION,
            maxZoom: 19,
          })
        : L.tileLayer(URBAN_BASEMAP_URL, {
            attribution: ESRI_ATTRIBUTION,
            maxZoom: 19,
          });

    nextLayer.addTo(map);
    basemapLayerRef.current = nextLayer;
  }, [basemapMode, serviceId]);

  // Render Puntos
  useEffect(() => {
    const map = mapRef.current;
    const group = overlayGroupRef.current;
    if (!map || !group || serviceId !== 'puntos') return;

    group.clearLayers();
    const bounds = L.latLngBounds([]);

    filteredPoints.forEach((pt) => {
      const meta = CATEGORY_META[pt.category];
      const marker = L.marker([pt.lat, pt.lng], {
        icon: createPinIcon(meta.color),
      }).bindPopup(
        `<div style="min-width:170px;font-family:sans-serif;">
          <div style="font-size:11px;font-weight:700;color:${meta.color};text-transform:uppercase;margin-bottom:2px;">${meta.label}</div>
          <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:2px;">${pt.name}</div>
          <div style="font-size:12px;color:#475569;">${pt.zone}</div>
          <div style="font-size:12px;font-weight:600;color:#1e293b;margin-top:6px;padding-top:4px;border-top:1px solid #e2e8f0;">${pt.metric}</div>
        </div>`,
      );
      group.addLayer(marker);
      bounds.extend([pt.lat, pt.lng]);
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    }
  }, [filteredPoints, serviceId]);

  // Render Poligonos
  useEffect(() => {
    const map = mapRef.current;
    const group = overlayGroupRef.current;
    if (!map || !group || serviceId !== 'poligonos') return;

    group.clearLayers();
    const bounds = L.latLngBounds([]);

    POLYGONS_DATA.forEach((zone) => {
      if (!visibleZones[zone.id]) return;

      const poly = L.polygon(zone.coordinates, {
        color: zone.color,
        weight: 2,
        fillColor: zone.color,
        fillOpacity: zone.id === '5min' ? 0.28 : zone.id === '10min' ? 0.18 : 0.12,
      });

      poly.on('mouseover', () => {
        poly.setStyle({ weight: 3, fillOpacity: 0.36 });
      });
      poly.on('mouseout', () => {
        poly.setStyle({
          weight: 2,
          fillOpacity:
            zone.id === '5min' ? 0.28 : zone.id === '10min' ? 0.18 : 0.12,
        });
      });

      poly.bindPopup(
        `<div style="min-width:190px;font-family:sans-serif;">
          <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:6px;">${zone.title}</div>
          <div style="font-size:12px;color:#475569;">Superficie: <strong>${zone.areaKm2}</strong></div>
          <div style="font-size:12px;color:#475569;">Población: <strong>${zone.population}</strong></div>
          <div style="font-size:12px;color:#1d4ed8;margin-top:4px;font-weight:600;">${zone.potentialDemand}</div>
        </div>`,
      );

      group.addLayer(poly);
      bounds.extend(poly.getBounds());
    });

    // Origin marker
    const origin = L.marker([19.4287, -99.1616], {
      icon: createPinIcon('#0f172a', 'HQ'),
    }).bindPopup('<strong>Nodo Origen · Reforma 222</strong>');
    group.addLayer(origin);
    bounds.extend([19.4287, -99.1616]);

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [28, 28] });
    }
  }, [visibleZones, serviceId]);

  // Render Heatmap
  useEffect(() => {
    const map = mapRef.current;
    if (!map || serviceId !== 'calor') return;

    const dataset = HEATMAP_DATASETS[heatDataset];

    if (!heatmapLayerRef.current) {
      const heatLayer = new CanvasHeatmapLayer(dataset.points, heatIntensity);
      heatLayer.addTo(map);
      heatmapLayerRef.current = heatLayer;
    } else {
      heatmapLayerRef.current.setData(dataset.points, heatIntensity);
    }
  }, [heatDataset, heatIntensity, serviceId]);

  // Render Rutas
  useEffect(() => {
    const map = mapRef.current;
    const group = overlayGroupRef.current;
    if (!map || !group || serviceId !== 'rutas') return;

    group.clearLayers();
    const bounds = L.latLngBounds([]);

    const showOriginal = routeView === 'original' || routeView === 'comparar';
    const showOptimized = routeView === 'optimizada' || routeView === 'comparar';

    if (showOriginal) {
      const orig = ROUTES_DATA.original;
      const line = L.polyline(orig.path, {
        color: orig.color,
        weight: 3.5,
        dashArray: '7, 6',
        opacity: 0.85,
      }).bindPopup(
        `<strong>${orig.label}</strong><br/>Distancia: ${orig.distanceKm} km · Tiempo: ${orig.durationMin} min`,
      );
      group.addLayer(line);
      orig.path.forEach((p) => bounds.extend(p));
    }

    if (showOptimized) {
      const opt = ROUTES_DATA.optimizada;
      const line = L.polyline(opt.path, {
        color: opt.color,
        weight: 4.5,
        opacity: 0.95,
      }).bindPopup(
        `<strong>${opt.label}</strong><br/>Distancia: ${opt.distanceKm} km · Tiempo: ${opt.durationMin} min`,
      );
      group.addLayer(line);
      opt.path.forEach((p) => bounds.extend(p));
    }

    const activeVariant =
      routeView === 'original' ? ROUTES_DATA.original : ROUTES_DATA.optimizada;

    activeVariant.stops.forEach((stop) => {
      const marker = L.marker([stop.lat, stop.lng], {
        icon: createPinIcon(activeVariant.color, String(stop.order)),
      }).bindPopup(
        `<div style="min-width:165px;font-family:sans-serif;">
          <div style="font-size:11px;font-weight:700;color:${activeVariant.color};">PARADA #${stop.order}</div>
          <div style="font-size:13px;font-weight:700;color:#0f172a;margin:2px 0;">${stop.name}</div>
          <div style="font-size:12px;color:#475569;">ETA estimado: <strong>${stop.eta}</strong></div>
          <div style="font-size:12px;color:#475569;">Paquetes: <strong>${stop.packages}</strong></div>
        </div>`,
      );
      group.addLayer(marker);
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [32, 32] });
    }
  }, [routeView, serviceId]);

  // Render Catastro
  useEffect(() => {
    const map = mapRef.current;
    const group = overlayGroupRef.current;
    if (!map || !group || serviceId !== 'catastro') return;

    group.clearLayers();
    const bounds = L.latLngBounds([]);

    CADASTRE_PARCELS.forEach((parcel) => {
      const isSelected = parcel.id === selectedParcel.id;
      const poly = L.polygon(parcel.coordinates, {
        color: isSelected ? '#0f172a' : parcel.color,
        weight: isSelected ? 3.5 : 2,
        fillColor: parcel.color,
        fillOpacity: isSelected ? 0.52 : 0.28,
      });

      poly.on('click', () => {
        setSelectedParcel(parcel);
      });

      poly.bindPopup(
        `<div style="min-width:185px;font-family:sans-serif;">
          <div style="font-size:11px;font-weight:700;color:${parcel.color};">CLAVE ${parcel.clave}</div>
          <div style="font-size:13px;font-weight:700;color:#0f172a;margin:2px 0;">${parcel.nombre}</div>
          <div style="font-size:12px;color:#475569;">Uso: <strong>${parcel.uso}</strong> · ${parcel.niveles} niveles</div>
          <div style="font-size:12px;color:#475569;">Superficie: <strong>${parcel.areaM2.toLocaleString('es-MX')} m²</strong></div>
          <div style="font-size:12px;font-weight:700;color:#0f172a;margin-top:4px;">${parcel.valorEstimado}</div>
        </div>`,
      );

      group.addLayer(poly);
      bounds.extend(poly.getBounds());
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [35, 35], maxZoom: 18 });
    }
  }, [selectedParcel, serviceId]);

  return (
    <div className="space-y-3">
      {/* Controls bar tailored to each Leaflet demo */}
      {serviceId === 'puntos' && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-neutral-50 p-2.5 rounded-xl border border-neutral-200">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPointFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                pointFilter === 'all'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              Todos ({POINTS_DATA.length})
            </button>
            {(Object.keys(CATEGORY_META) as PointCategory[]).map((cat) => {
              const meta = CATEGORY_META[cat];
              const count = POINTS_DATA.filter((p) => p.category === cat).length;
              const active = pointFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPointFilter(cat)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    active
                      ? meta.pillClass
                      : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-100'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: meta.color }}
                  />
                  {meta.label} ({count})
                </button>
              );
            })}
          </div>
          <span className="text-xs text-neutral-500 font-medium flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            Mostrando {filteredPoints.length} ubicaciones
          </span>
        </div>
      )}

      {serviceId === 'poligonos' && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-neutral-50 p-2.5 rounded-xl border border-neutral-200">
          <div className="flex flex-wrap items-center gap-1.5">
            {POLYGONS_DATA.map((zone) => {
              const active = visibleZones[zone.id];
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() =>
                    setVisibleZones((prev) => ({
                      ...prev,
                      [zone.id]: !prev[zone.id],
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-white text-neutral-900 border-neutral-300 shadow-xs'
                      : 'bg-neutral-100 text-neutral-400 border-neutral-200'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-xs"
                    style={{
                      backgroundColor: active ? zone.color : '#cbd5e1',
                    }}
                  />
                  Isócrona {zone.label} ({zone.population})
                </button>
              );
            })}
          </div>
          <span className="text-xs text-neutral-500 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-blue-600" />
            Clic en zona para detalle
          </span>
        </div>
      )}

      {serviceId === 'calor' && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-neutral-50 p-2.5 rounded-xl border border-neutral-200">
          <div className="flex items-center gap-1.5">
            {(Object.keys(HEATMAP_DATASETS) as HeatmapDatasetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setHeatDataset(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  heatDataset === key
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                {HEATMAP_DATASETS[key].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-neutral-600 font-medium">
              <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-500" />
              Intensidad
              <input
                type="range"
                min="0.6"
                max="1.7"
                step="0.1"
                value={heatIntensity}
                onChange={(e) => setHeatIntensity(Number(e.target.value))}
                className="w-24 accent-blue-600 cursor-pointer"
              />
            </label>
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-neutral-500">
              <span>Baja</span>
              <span className="h-2.5 w-16 rounded-full bg-gradient-to-r from-blue-500 via-emerald-400 to-red-500" />
              <span>Alta</span>
            </div>
          </div>
        </div>
      )}

      {serviceId === 'rutas' && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-neutral-50 p-2.5 rounded-xl border border-neutral-200">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'comparar', label: 'Comparar ambas' },
                { id: 'optimizada', label: 'Solo Optimizada' },
                { id: 'original', label: 'Sin Optimizar' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRouteView(opt.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  routeView === opt.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                <RouteIcon className="w-3.5 h-3.5" />
                {opt.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-semibold border border-blue-100">
              Optimizada: {ROUTES_DATA.optimizada.distanceKm} km ·{' '}
              {ROUTES_DATA.optimizada.durationMin} min
            </span>
            <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 font-semibold border border-emerald-100">
              Ahorro: -35% distancia
            </span>
          </div>
        </div>
      )}

      {serviceId === 'catastro' && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-neutral-50 p-2.5 rounded-xl border border-neutral-200">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBasemapMode('urban')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                basemapMode === 'urban'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              Mapa Urbano
            </button>
            <button
              type="button"
              onClick={() => setBasemapMode('satellite')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                basemapMode === 'satellite'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              <Satellite className="w-3.5 h-3.5" />
              Vista Satelital
            </button>
          </div>
          <div className="text-xs text-neutral-600">
            Predio activo:{' '}
            <strong className="text-neutral-900">{selectedParcel.clave}</strong>{' '}
            ({selectedParcel.uso} · {selectedParcel.areaM2.toLocaleString('es-MX')}{' '}
            m²)
          </div>
        </div>
      )}

      {/* Isolated map container so Leaflet panes never leak over dialog controls */}
      <div className="relative isolate z-0 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
        <div ref={containerRef} className="w-full h-[320px] sm:h-[360px]" />

        {serviceId === 'catastro' && (
          <div className="pointer-events-auto absolute bottom-3 left-3 z-[500] max-w-xs rounded-xl bg-white/95 backdrop-blur-sm border border-neutral-200 p-3 shadow-md">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wide text-blue-600">
                Clave {selectedParcel.clave}
              </span>
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                style={{ backgroundColor: selectedParcel.color }}
              >
                {selectedParcel.uso}
              </span>
            </div>
            <div className="text-xs font-bold text-neutral-900 mb-1">
              {selectedParcel.nombre}
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px] text-neutral-600 pt-1 border-t border-neutral-100">
              <div>
                <span className="block text-neutral-400">Superficie</span>
                <strong className="text-neutral-800">
                  {selectedParcel.areaM2.toLocaleString('es-MX')} m²
                </strong>
              </div>
              <div>
                <span className="block text-neutral-400">Niveles</span>
                <strong className="text-neutral-800">
                  {selectedParcel.niveles}
                </strong>
              </div>
              <div>
                <span className="block text-neutral-400">Valuación</span>
                <strong className="text-neutral-800">
                  {selectedParcel.valorEstimado}
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

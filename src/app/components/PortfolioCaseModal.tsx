import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronRight,
  Compass,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { PortfolioCase } from '../data/portfolioData';
import { ServiceId } from '../data/servicesData';

interface PortfolioCaseModalProps {
  caseItem: PortfolioCase | null;
  onClose: () => void;
  onOpenServiceDemo: (serviceId: ServiceId) => void;
  onRequestSimilar: (caseItem: PortfolioCase) => void;
}

export function PortfolioCaseModal({
  caseItem,
  onClose,
  onOpenServiceDemo,
  onRequestSimilar,
}: PortfolioCaseModalProps) {
  const [simValue, setSimValue] = useState<number>(10);

  useEffect(() => {
    if (caseItem) {
      setSimValue(caseItem.simulator.defaultValue);
    }
  }, [caseItem]);

  const simResults = useMemo(() => {
    if (!caseItem) return [];
    return caseItem.simulator.compute(simValue);
  }, [caseItem, simValue]);

  return (
    <Dialog open={Boolean(caseItem)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl max-h-[92vh] overflow-y-auto p-0 gap-0 rounded-2xl border-neutral-200 bg-white [&>button]:bg-white/90 [&>button]:text-neutral-900 [&>button]:p-1.5 [&>button]:rounded-full [&>button]:opacity-95 [&>button]:shadow-md [&>button]:hover:bg-white">
        {caseItem && (
          <>
            {/* Visual Hero Banner */}
            <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-neutral-900">
              <ImageWithFallback
                src={caseItem.image}
                alt={caseItem.title}
                className="w-full h-full object-cover opacity-65"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/55 to-black/25" />

              <DialogHeader className="absolute inset-x-0 bottom-0 p-6 text-left">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-xs font-bold tracking-wide">
                    {caseItem.categoryLabel}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/90 text-white text-xs font-bold">
                    {caseItem.highlightMetric}
                  </span>
                </div>
                <DialogTitle className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                  {caseItem.title}
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-neutral-300 flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                  <span>{caseItem.clientSector}</span>
                  <span className="inline-flex items-center gap-1 text-neutral-200">
                    <MapPin className="w-3.5 h-3.5 text-blue-400" />
                    {caseItem.location}
                  </span>
                </DialogDescription>
              </DialogHeader>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6">
              {/* KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {caseItem.kpis.map((kpi, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-4 text-center sm:text-left"
                  >
                    <div className="text-2xl font-extrabold text-blue-600 tracking-tight">
                      {kpi.value}
                    </div>
                    <div className="text-xs font-medium text-neutral-600 mt-0.5">
                      {kpi.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Challenge vs Solution */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Target className="w-4 h-4 text-rose-500" />
                    El Reto
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    {caseItem.challenge}
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50/60 border border-blue-100 p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    La Solución GeoSolutions
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    {caseItem.solution}
                  </p>
                </div>
              </div>

              {/* Recharts Before/After Comparison */}
              <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-blue-600" />
                    <h4 className="text-sm font-bold text-neutral-900">
                      {caseItem.chartTitle}
                    </h4>
                  </div>
                  <span className="text-xs text-neutral-500">
                    Comparativa Antes vs. Después
                  </span>
                </div>

                <div className="h-[230px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height={230} minWidth={0}>
                    <BarChart
                      data={caseItem.chartData}
                      margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 12, fill: '#525252' }}
                        axisLine={{ stroke: '#d4d4d4' }}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: '#525252' }}
                        axisLine={{ stroke: '#d4d4d4' }}
                      />
                      <Tooltip
                        formatter={(value: number) => [
                          `${value} ${caseItem.chartUnit}`,
                          undefined,
                        ]}
                        contentStyle={{
                          borderRadius: '0.75rem',
                          borderColor: '#e5e5e5',
                          fontSize: '12px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar
                        dataKey="antes"
                        name="Antes"
                        fill="#94a3b8"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="despues"
                        name="Con GeoSolutions"
                        fill="#2563eb"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Interactive Impact Simulator */}
              <div className="rounded-xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/60 via-white to-blue-50/50 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    <h4 className="text-sm font-bold text-neutral-900">
                      {caseItem.simulator.title}
                    </h4>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold">
                    {simValue} {caseItem.simulator.unitLabel}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <input
                    type="range"
                    aria-label={caseItem.simulator.title}
                    min={caseItem.simulator.min}
                    max={caseItem.simulator.max}
                    step={caseItem.simulator.step}
                    value={simValue}
                    onChange={(e) => setSimValue(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-neutral-400 font-medium">
                    <span>
                      {caseItem.simulator.min} {caseItem.simulator.unitLabel}
                    </span>
                    <span>
                      {caseItem.simulator.max} {caseItem.simulator.unitLabel}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {simResults.map((res, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg p-3 border ${
                        res.accent
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-neutral-900 border-neutral-200'
                      }`}
                    >
                      <span
                        className={`block text-[11px] font-medium ${
                          res.accent ? 'text-blue-100' : 'text-neutral-500'
                        }`}
                      >
                        {res.label}
                      </span>
                      <strong className="text-base font-extrabold tracking-tight mt-0.5 block">
                        {res.value}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="sticky bottom-0 z-10 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 px-6 py-4 bg-neutral-50/95 backdrop-blur-sm border-t border-neutral-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-semibold text-neutral-600 hover:text-neutral-900 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-100 transition-colors"
              >
                Cerrar
              </button>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenServiceDemo(caseItem.serviceId)}
                  className="px-4 py-2.5 bg-white text-blue-600 border border-blue-200 text-sm font-semibold rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                >
                  <Compass className="w-4 h-4" />
                  <span>Probar demo interactiva</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRequestSimilar(caseItem)}
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  <span>Quiero un proyecto similar</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

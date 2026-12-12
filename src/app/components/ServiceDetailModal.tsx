import React from 'react';
import { ChevronRight, CheckCircle2, Cpu } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { ServiceItem } from '../data/servicesData';
import { ServiceMapDemo } from './ServiceMapDemo';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  icon: React.ReactNode;
  onClose: () => void;
  onSelectForQuote: (service: ServiceItem) => void;
}

export function ServiceDetailModal({
  service,
  icon,
  onClose,
  onSelectForQuote,
}: ServiceDetailModalProps) {
  return (
    <Dialog open={Boolean(service)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl max-h-[92vh] overflow-y-auto p-0 gap-0 rounded-2xl border-neutral-200 bg-white">
        {service && (
          <>
            {/* Header */}
            <DialogHeader className="p-6 pb-4 border-b border-neutral-100 text-left">
              <div className="flex items-start gap-4 pr-8">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                  {icon}
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <DialogTitle className="text-2xl font-bold text-neutral-900">
                      {service.title}
                    </DialogTitle>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        service.id === '3d'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      <Cpu className="w-3 h-3" />
                      {service.engineBadge}
                    </span>
                  </div>
                  <DialogDescription className="text-sm text-neutral-600 leading-relaxed">
                    {service.fullDescription}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {/* Body */}
            <div className="p-6 space-y-6">
              {/* Interactive Map Demo */}
              <div className="space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <h4 className="text-sm font-bold text-neutral-900">
                    {service.demoTitle}
                  </h4>
                  <span className="text-xs text-neutral-500">
                    Demo interactivo en vivo
                  </span>
                </div>
                <p className="text-xs text-neutral-600">{service.demoHint}</p>

                <ServiceMapDemo key={service.id} serviceId={service.id} />

                <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">
                    Alcance técnico ({service.engine}):{' '}
                  </strong>
                  {service.engineLimitNote}
                </div>
              </div>

              {/* Use Cases & Deliverables */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                <div className="md:col-span-2 space-y-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-neutral-500">
                    Casos de uso frecuentes
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {service.useCases.map((uc, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-neutral-50 border border-neutral-100 p-3.5"
                      >
                        <h5 className="text-sm font-bold text-neutral-900 mb-1">
                          {uc.title}
                        </h5>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          {uc.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-neutral-500">
                    Entregables
                  </h4>
                  <ul className="space-y-2 rounded-xl bg-neutral-50 border border-neutral-100 p-3.5">
                    {service.deliverables.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs font-medium text-neutral-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Footer CTA */}
            <div className="sticky bottom-0 z-10 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 px-6 py-4 bg-neutral-50/95 backdrop-blur-sm border-t border-neutral-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-semibold text-neutral-600 hover:text-neutral-900 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-100 transition-colors"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => onSelectForQuote(service)}
                className="px-6 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                <span>Cotizar {service.title}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

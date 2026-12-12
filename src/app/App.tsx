import React, { useEffect, useRef, useState } from 'react';
import { 
  MapPin, 
  Layers, 
  Box, 
  Flame, 
  Route, 
  LandPlot, 
  ChevronRight, 
  Menu, 
  X, 
  Mail, 
  Phone, 
  Map as MapIcon,
  Send
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { AnimatePresence, motion } from 'motion/react';
import { SERVICES, ServiceId, ServiceItem } from './data/servicesData';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import {
  PORTFOLIO_CASES,
  PORTFOLIO_FILTERS,
  PortfolioCase,
  PortfolioCategoryFilter,
} from './data/portfolioData';
import { PortfolioCaseModal } from './components/PortfolioCaseModal';
import { ImageWithFallback } from './components/figma/ImageWithFallback';

const SERVICE_LABELS: Record<string, string> = {
  puntos: 'Mapas de Puntos',
  poligonos: 'Mapas de Polígonos',
  '3d': 'Servicios 3D',
  calor: 'Mapas de Calor',
  rutas: 'Rutas de Servicios',
  catastro: 'Catastro',
  otro: 'Consultoría integral / Varios',
};

const SERVICE_ICONS: Record<ServiceId, React.ReactNode> = {
  puntos: <MapPin className="w-7 h-7" />,
  poligonos: <Layers className="w-7 h-7" />,
  '3d': <Box className="w-7 h-7" />,
  calor: <Flame className="w-7 h-7" />,
  rutas: <Route className="w-7 h-7" />,
  catastro: <LandPlot className="w-7 h-7" />,
};

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const [portfolioFilter, setPortfolioFilter] =
    useState<PortfolioCategoryFilter>('todos');
  const [activePortfolioCase, setActivePortfolioCase] =
    useState<PortfolioCase | null>(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [selectedService, setSelectedService] = useState<string>('');
  const [formMessage, setFormMessage] = useState('');
  const [highlightServiceSelect, setHighlightServiceSelect] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const serviceSelectRef = useRef<HTMLSelectElement | null>(null);
  const highlightTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current !== null) {
        window.clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

  const scrollToSection = (id: string) => {
    setIsMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const triggerServicePreselect = (
    serviceId: string,
    focusTarget: 'select' | 'name',
  ) => {
    setSelectedService(serviceId);
    setHighlightServiceSelect(true);

    if (highlightTimeoutRef.current !== null) {
      window.clearTimeout(highlightTimeoutRef.current);
    }
    highlightTimeoutRef.current = window.setTimeout(() => {
      setHighlightServiceSelect(false);
    }, 1800);

    window.setTimeout(() => {
      const contactEl = document.getElementById('contacto');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth' });
      }
      if (focusTarget === 'name') {
        nameInputRef.current?.focus({ preventScroll: true });
      } else {
        serviceSelectRef.current?.focus({ preventScroll: true });
      }
    }, 160);
  };

  const handleSelectForQuote = (service: ServiceItem) => {
    setActiveService(null);
    triggerServicePreselect(service.id, 'select');
    toast.info(`Servicio "${service.title}" preseleccionado en el formulario.`);
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const serviceLabel = selectedService
      ? SERVICE_LABELS[selectedService]
      : null;

    setFormName('');
    setFormEmail('');
    setSelectedService('');
    setFormMessage('');

    toast.success(
      serviceLabel
        ? `¡Solicitud enviada para "${serviceLabel}"! Nos pondremos en contacto contigo pronto.`
        : '¡Solicitud enviada! Nos pondremos en contacto contigo pronto.',
    );
  };

  const filteredPortfolioCases =
    portfolioFilter === 'todos'
      ? PORTFOLIO_CASES
      : PORTFOLIO_CASES.filter((c) => c.filterKey === portfolioFilter);

  const handleOpenServiceDemoFromCase = (serviceId: ServiceId) => {
    setActivePortfolioCase(null);
    const targetService = SERVICES.find((s) => s.id === serviceId);
    if (!targetService) return;
    window.setTimeout(() => {
      setActiveService(targetService);
    }, 150);
  };

  const handleRequestSimilarProject = (caseItem: PortfolioCase) => {
    setActivePortfolioCase(null);
    setFormMessage(caseItem.quoteDraft);
    triggerServicePreselect(caseItem.serviceId, 'name');
    toast.info(
      `Formulario prellenado con referencia a "${caseItem.title}".`,
    );
  };

  return (
    <div className="min-h-screen bg-neutral-50 font-sans text-neutral-900 selection:bg-blue-200 selection:text-blue-900">
      <Toaster position="top-center" />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2 cursor-pointer" onClick={() => scrollToSection('home')}>
              <MapIcon className="w-8 h-8 text-blue-600" />
              <span className="text-xl font-bold tracking-tight text-neutral-900">GeoSolutions</span>
            </div>
            
            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              <button onClick={() => scrollToSection('servicios')} className="text-sm font-medium text-neutral-600 hover:text-blue-600 transition-colors">Servicios</button>
              <button onClick={() => scrollToSection('portafolio')} className="text-sm font-medium text-neutral-600 hover:text-blue-600 transition-colors">Ejemplos</button>
              <button onClick={() => scrollToSection('contacto')} className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                Cotizar Proyecto
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-neutral-600 hover:text-neutral-900 focus:outline-none">
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-neutral-200">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 shadow-lg">
              <button onClick={() => scrollToSection('servicios')} className="block w-full text-left px-3 py-2 text-base font-medium text-neutral-600 hover:text-blue-600 hover:bg-neutral-50 rounded-md">Servicios</button>
              <button onClick={() => scrollToSection('portafolio')} className="block w-full text-left px-3 py-2 text-base font-medium text-neutral-600 hover:text-blue-600 hover:bg-neutral-50 rounded-md">Ejemplos</button>
              <button onClick={() => scrollToSection('contacto')} className="block w-full text-left px-3 py-2 text-base font-medium text-blue-600 hover:bg-blue-50 rounded-md">Cotizar Proyecto</button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="pt-24 pb-16 md:pt-32 md:pb-24 lg:pt-40 lg:pb-32 relative overflow-hidden">
        {/* Background Decorative Map Image */}
        <div className="absolute inset-0 z-0 opacity-20">
          <img 
            src="https://images.unsplash.com/photo-1584972191378-d70853fc47fc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwbWFwJTIwdmlld3xlbnwxfHx8fDE3ODA0MTEyODV8MA&ixlib=rb-4.1.0&q=80&w=1080" 
            alt="Map Background" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-neutral-50 via-neutral-50/80 to-neutral-50"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center space-x-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold mb-6"
            >
              <span className="flex h-2 w-2 rounded-full bg-blue-600"></span>
              <span>Servicios Cartográficos Especializados</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-neutral-900 tracking-tight leading-tight mb-6"
            >
              Transformamos Datos en <span className="text-blue-600">Decisiones Estratégicas</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-neutral-600 mb-8 max-w-2xl leading-relaxed"
            >
              Ofrecemos estudios y servicios de mapas adaptados a las necesidades únicas de tu negocio. Desde análisis de ubicación hasta optimización de rutas y modelos 3D.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <button 
                onClick={() => scrollToSection('contacto')}
                className="px-8 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
              >
                <span>Cotizar mi Proyecto</span>
                <ChevronRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => scrollToSection('portafolio')}
                className="px-8 py-4 bg-white text-neutral-700 border border-neutral-300 rounded-lg font-semibold hover:bg-neutral-50 transition-colors flex items-center justify-center"
              >
                Ver Ejemplos
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="servicios" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">Nuestros Servicios de Mapas</h2>
            <p className="text-lg text-neutral-600">
              Analizamos y visualizamos tu información en múltiples formatos para brindarte herramientas precisas y eficientes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SERVICES.map((service) => (
              <motion.div
                key={service.id}
                role="button"
                tabIndex={0}
                onClick={() => setActiveService(service)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveService(service);
                  }
                }}
                whileHover={{ y: -5 }}
                className="group cursor-pointer bg-neutral-50 rounded-2xl p-8 border border-neutral-100 hover:border-blue-200 hover:bg-white hover:shadow-lg transition-all flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-6">
                    <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      {SERVICE_ICONS[service.id]}
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide ${
                        service.id === '3d'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-blue-50 text-blue-700 border border-blue-100'
                      }`}
                    >
                      {service.id === '3d' ? 'WebGL API · 3D' : 'Leaflet'}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-neutral-900 mb-3 group-hover:text-blue-600 transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-neutral-600 leading-relaxed">
                    {service.shortDescription}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-200/70 flex items-center justify-between text-sm font-semibold text-blue-600">
                  <span>Ver demo y casos de uso</span>
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio / Examples Section */}
      <section id="portafolio" className="py-20 bg-neutral-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Ejemplos de Servicios</h2>
              <p className="text-neutral-400 text-lg">
                Explora cómo otros clientes han aprovechado nuestras visualizaciones para mejorar su toma de decisiones comerciales y logísticas.
              </p>
            </div>
            <button 
              onClick={() => scrollToSection('contacto')}
              className="mt-6 md:mt-0 px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors flex items-center shrink-0"
            >
              Quiero uno para mi negocio <ChevronRight className="w-5 h-5 ml-2" />
            </button>
          </div>

          {/* Animated Category Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-10">
            {PORTFOLIO_FILTERS.map((filter) => {
              const count =
                filter.id === 'todos'
                  ? PORTFOLIO_CASES.length
                  : PORTFOLIO_CASES.filter((c) => c.filterKey === filter.id).length;
              const isActive = portfolioFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setPortfolioFilter(filter.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                      : 'bg-white/10 text-neutral-300 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-black/30 text-neutral-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredPortfolioCases.map((item) => (
                <PortfolioCard
                  key={item.id}
                  caseItem={item}
                  onSelect={() => setActivePortfolioCase(item)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Footer / Contact Section */}
      <footer id="contacto" className="bg-neutral-50 border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            
            {/* Contact Info */}
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-6">Cuéntanos tus necesidades</h2>
              <p className="text-lg text-neutral-600 mb-8 leading-relaxed">
                Cada negocio es distinto. Entendemos que tus requerimientos son únicos, por lo que adaptamos nuestros estudios y mapas a tu industria, formato y objetivos. Escríbenos para una consultoría gratuita.
              </p>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-white rounded-full border border-neutral-200 flex items-center justify-center text-blue-600 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900">Correo Electrónico</h4>
                    <p className="text-neutral-600">contacto@geosolutions.com</p>
                    <p className="text-neutral-500 text-sm mt-1">Te responderemos en menos de 24 horas.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-white rounded-full border border-neutral-200 flex items-center justify-center text-blue-600 shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900">Teléfono</h4>
                    <p className="text-neutral-600">+52 (55) 1234 5678</p>
                    <p className="text-neutral-500 text-sm mt-1">Lunes a Viernes, 9:00 AM - 6:00 PM.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-white rounded-full border border-neutral-200 flex items-center justify-center text-blue-600 shrink-0">
                    <MapIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900">Ubicación</h4>
                    <p className="text-neutral-600">Av. Reforma 222, CDMX, México</p>
                    <p className="text-neutral-500 text-sm mt-1">Atención nacional e internacional.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-white rounded-2xl p-8 border border-neutral-200 shadow-sm">
              <h3 className="text-2xl font-bold text-neutral-900 mb-6">Solicita una propuesta</h3>
              <form onSubmit={handleFormSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium text-neutral-700">Nombre completo</label>
                    <input 
                      ref={nameInputRef}
                      type="text" 
                      id="name" 
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-neutral-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors bg-neutral-50 focus:bg-white outline-none" 
                      placeholder="Ej. Juan Pérez"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium text-neutral-700">Correo electrónico</label>
                    <input 
                      type="email" 
                      id="email" 
                      required
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-neutral-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors bg-neutral-50 focus:bg-white outline-none" 
                      placeholder="tu@empresa.com"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="service" className="text-sm font-medium text-neutral-700">Servicio de interés principal</label>
                  <select 
                    ref={serviceSelectRef}
                    id="service" 
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border transition-all outline-none appearance-none ${
                      highlightServiceSelect
                        ? 'border-blue-600 ring-4 ring-blue-200 bg-blue-50/40'
                        : 'border-neutral-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-neutral-50 focus:bg-white'
                    }`}
                  >
                    <option value="">Selecciona una opción...</option>
                    <option value="puntos">Mapas de Puntos</option>
                    <option value="poligonos">Mapas de Polígonos</option>
                    <option value="3d">Servicios 3D</option>
                    <option value="calor">Mapas de Calor</option>
                    <option value="rutas">Rutas de Servicios</option>
                    <option value="catastro">Catastro</option>
                    <option value="otro">Consultoría integral / Varios</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="message" className="text-sm font-medium text-neutral-700">Describe las necesidades de tu proyecto</label>
                  <textarea 
                    id="message" 
                    rows={4} 
                    required
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-neutral-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors bg-neutral-50 focus:bg-white outline-none resize-none" 
                    placeholder="Cuéntanos qué datos quieres visualizar, qué problema quieres resolver o cómo te gustaría que se viera tu mapa..."
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg flex items-center justify-center space-x-2"
                >
                  <Send className="w-5 h-5" />
                  <span>Enviar Solicitud</span>
                </button>
              </form>
            </div>
          </div>
          
          <div className="mt-16 pt-8 border-t border-neutral-200 flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <MapIcon className="w-6 h-6 text-neutral-400" />
              <span className="text-xl font-bold tracking-tight text-neutral-400">GeoSolutions</span>
            </div>
            <p className="text-neutral-500 text-sm text-center md:text-right">
              &copy; {new Date().getFullYear()} GeoSolutions. Todos los derechos reservados. <br className="md:hidden" />Diseñado para potenciar tus datos.
            </p>
          </div>
        </div>
      </footer>

      <ServiceDetailModal
        service={activeService}
        icon={activeService ? SERVICE_ICONS[activeService.id] : null}
        onClose={() => setActiveService(null)}
        onSelectForQuote={handleSelectForQuote}
      />

      <PortfolioCaseModal
        caseItem={activePortfolioCase}
        onClose={() => setActivePortfolioCase(null)}
        onOpenServiceDemo={handleOpenServiceDemoFromCase}
        onRequestSimilar={handleRequestSimilarProject}
      />
    </div>
  );
}

// --- Data & Subcomponents ---

const PortfolioCard = React.forwardRef<
  HTMLDivElement,
  { caseItem: PortfolioCase; onSelect: () => void }
>(function PortfolioCard({ caseItem, onSelect }, ref) {
  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.24 }}
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      whileHover={{ y: -4 }}
      className="group relative rounded-2xl overflow-hidden cursor-pointer h-80 bg-neutral-800 border border-white/10 hover:border-blue-500/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <ImageWithFallback
        src={caseItem.image}
        alt={caseItem.title}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-75 group-hover:opacity-95"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/20" />

      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
        <span className="inline-block px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full tracking-wide shadow-sm">
          {caseItem.categoryLabel}
        </span>
        <span className="inline-block px-2.5 py-1 bg-emerald-500/90 backdrop-blur-xs text-white text-[11px] font-bold rounded-full shadow-sm">
          {caseItem.highlightMetric}
        </span>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6">
        <p className="text-xs font-medium text-neutral-300 mb-1">
          {caseItem.clientSector} · {caseItem.location}
        </p>
        <h3 className="text-xl font-bold text-white mb-3 leading-snug group-hover:text-blue-300 transition-colors">
          {caseItem.title}
        </h3>
        <div className="flex items-center justify-between text-xs font-semibold text-blue-400 pt-3 border-t border-white/15">
          <span>Explorar caso y métricas</span>
          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </motion.div>
  );
});

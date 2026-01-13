import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Wrench, Smartphone, Laptop, Gamepad2, Shield, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  icon: typeof Wrench;
  gradient: string;
  accentColor: string;
}

const slides: Slide[] = [
  {
    id: 1,
    title: "Assistência Técnica",
    subtitle: "Conserto especializado em eletrônicos",
    icon: Wrench,
    gradient: "from-blue-600/20 via-blue-500/10 to-transparent",
    accentColor: "text-blue-400",
  },
  {
    id: 2,
    title: "Smartphones & Tablets",
    subtitle: "Troca de tela, bateria e componentes",
    icon: Smartphone,
    gradient: "from-cyan-600/20 via-cyan-500/10 to-transparent",
    accentColor: "text-cyan-400",
  },
  {
    id: 3,
    title: "Notebooks & PCs",
    subtitle: "Manutenção, upgrade e formatação",
    icon: Laptop,
    gradient: "from-purple-600/20 via-purple-500/10 to-transparent",
    accentColor: "text-purple-400",
  },
  {
    id: 4,
    title: "Video Games",
    subtitle: "Consoles e controles de todas as marcas",
    icon: Gamepad2,
    gradient: "from-emerald-600/20 via-emerald-500/10 to-transparent",
    accentColor: "text-emerald-400",
  },
  {
    id: 5,
    title: "Garantia de Qualidade",
    subtitle: "Serviço confiável com garantia",
    icon: Shield,
    gradient: "from-amber-600/20 via-amber-500/10 to-transparent",
    accentColor: "text-amber-400",
  },
  {
    id: 6,
    title: "Atendimento Rápido",
    subtitle: "Orçamento grátis e sem compromisso",
    icon: Zap,
    gradient: "from-rose-600/20 via-rose-500/10 to-transparent",
    accentColor: "text-rose-400",
  },
];

export default function Model3DViewer() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  const goToSlide = (index: number) => {
    setDirection(index > currentIndex ? 1 : -1);
    setCurrentIndex(index);
  };

  useEffect(() => {
    if (isPaused) return;
    
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [isPaused, nextSlide]);

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
    }),
  };

  const currentSlide = slides[currentIndex];
  const Icon = currentSlide.icon;

  return (
    <div 
      className="relative w-full h-[280px] md:h-[350px] overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background glow effect */}
      <div className={`absolute inset-0 bg-gradient-to-br ${currentSlide.gradient} transition-all duration-700 rounded-2xl`} />
      
      {/* Glass container */}
      <div className="absolute inset-0 bg-white/[0.02] backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden">
        {/* Animated grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]">
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                               linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
              backgroundSize: '40px 40px',
            }}
          />
        </div>

        {/* Slide content */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.3 },
              scale: { duration: 0.3 },
            }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6"
          >
            {/* Icon with glow */}
            <motion.div 
              className="relative mb-4"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
            >
              {/* Glow effect */}
              <div className={`absolute inset-0 ${currentSlide.accentColor} blur-2xl opacity-30 scale-150`} />
              
              {/* Icon container */}
              <div className={`relative w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-br ${currentSlide.gradient} border border-white/20 flex items-center justify-center backdrop-blur-sm`}>
                <Icon className={`w-10 h-10 md:w-12 md:h-12 ${currentSlide.accentColor}`} strokeWidth={1.5} />
              </div>
              
              {/* Floating particles */}
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className={`absolute w-1.5 h-1.5 rounded-full ${currentSlide.accentColor.replace('text-', 'bg-')}`}
                  style={{
                    top: `${20 + i * 30}%`,
                    left: `${-10 + i * 60}%`,
                  }}
                  animate={{
                    y: [0, -10, 0],
                    opacity: [0.3, 0.7, 0.3],
                  }}
                  transition={{
                    duration: 2 + i * 0.5,
                    repeat: Infinity,
                    delay: i * 0.3,
                  }}
                />
              ))}
            </motion.div>

            {/* Title */}
            <motion.h3 
              className="text-xl md:text-2xl font-bold text-white text-center mb-2"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              {currentSlide.title}
            </motion.h3>

            {/* Subtitle */}
            <motion.p 
              className="text-sm md:text-base text-white/60 text-center max-w-[250px]"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              {currentSlide.subtitle}
            </motion.p>
          </motion.div>
        </AnimatePresence>

        {/* Navigation arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-300 group"
          data-testid="button-prev-slide"
        >
          <ChevronLeft className="w-4 h-4 md:w-5 md:h-5 text-white/60 group-hover:text-white transition-colors" />
        </button>
        
        <button
          onClick={nextSlide}
          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-300 group"
          data-testid="button-next-slide"
        >
          <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-white/60 group-hover:text-white transition-colors" />
        </button>

        {/* Slide indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? `w-6 ${currentSlide.accentColor.replace('text-', 'bg-')}` 
                  : 'w-1.5 bg-white/20 hover:bg-white/40'
              }`}
              data-testid={`button-slide-indicator-${index}`}
            />
          ))}
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/5">
          <motion.div
            className={`h-full ${currentSlide.accentColor.replace('text-', 'bg-')}`}
            initial={{ width: "0%" }}
            animate={{ width: isPaused ? `${((currentIndex + 1) / slides.length) * 100}%` : "100%" }}
            transition={{ 
              duration: isPaused ? 0.3 : 5,
              ease: "linear"
            }}
            key={`progress-${currentIndex}-${isPaused}`}
          />
        </div>
      </div>

      {/* Corner decorations */}
      <div className="absolute top-0 left-0 w-16 h-16 border-l-2 border-t-2 border-white/5 rounded-tl-2xl pointer-events-none" />
      <div className="absolute top-0 right-0 w-16 h-16 border-r-2 border-t-2 border-white/5 rounded-tr-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-16 h-16 border-l-2 border-b-2 border-white/5 rounded-bl-2xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-16 h-16 border-r-2 border-b-2 border-white/5 rounded-br-2xl pointer-events-none" />
    </div>
  );
}

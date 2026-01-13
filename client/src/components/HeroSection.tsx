import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { ArrowRight, Wrench, Shield, Truck, Award, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import Model3DViewer from "./Model3DViewer";

export default function HeroSection() {
  const { playClick } = useSoundEffects();
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section ref={containerRef} className="relative overflow-hidden bg-[#0a0a0a] min-h-[85vh]" style={{ position: 'relative' }}>
      {/* Animated Background Gradient */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute top-0 left-0 w-[800px] h-[800px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%)",
            x: mousePosition.x * 2,
            y: mousePosition.y * 2,
          }}
        />
        <motion.div
          className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)",
            x: mousePosition.x * -1.5,
            y: mousePosition.y * -1.5,
          }}
        />
      </div>
      {/* Animated Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                             linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>
      {/* Floating Particles - Otimizado para performance */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/40 rounded-full will-change-transform"
            style={{
              left: `${(i * 8) + 5}%`,
              top: `${(i * 7) + 10}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.2, 0.6, 0.2],
            }}
            transition={{
              duration: 5 + (i % 3),
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      {/* Main Content */}
      <motion.div 
        className="max-w-7xl mx-auto px-4 py-16 md:py-24 relative z-10"
        style={{ opacity }}
      >
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[60vh]">
          {/* Left Content */}
          <motion.div 
            className="space-y-8"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Badge */}
            <motion.div 
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <motion.span
                className="w-2 h-2 bg-emerald-500 rounded-full"
                animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <span className="text-sm font-medium text-emerald-400">LOJA OFICIAL GRAUTEK</span>
            </motion.div>

            {/* Main Title */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black text-white leading-[1.1]">
                A TECNOLOGIA
                <br />
                QUE VOCÊ
                <br />
                <motion.span 
                  className="text-primary relative inline-block"
                  animate={{ 
                    textShadow: [
                      "0 0 20px rgba(37,99,235,0.5)",
                      "0 0 40px rgba(37,99,235,0.8)",
                      "0 0 20px rgba(37,99,235,0.5)"
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  PRECISA.
                  <motion.div
                    className="absolute -bottom-2 left-0 h-1 bg-primary rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ delay: 1, duration: 0.8 }}
                  />
                </motion.span>
              </h1>
            </motion.div>

            {/* Description */}
            <motion.p
              className="text-lg text-white/60 max-w-md"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              Consoles, PC Gamer, Manutenção e Acessórios. Tudo com a garantia e expertise de quem entende do assunto.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              className="flex flex-wrap gap-4 pt-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Link href="/produtos">
                <motion.div
                  whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(37,99,235,0.4)" }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button 
                    size="lg"
                    className="gap-3 bg-primary hover:bg-primary/90 text-white font-semibold h-14 px-8 rounded-xl shadow-lg shadow-primary/30"
                    data-testid="button-hero-offers"
                    onClick={() => playClick()}
                  >
                    Ver Ofertas
                    <motion.div
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <ArrowRight className="w-5 h-5" />
                    </motion.div>
                  </Button>
                </motion.div>
              </Link>

              <Link href="/servicos">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    size="lg"
                    variant="outline"
                    className="gap-3 border-white/20 text-white hover:bg-white/5 font-semibold h-14 px-8 rounded-xl backdrop-blur-sm"
                    data-testid="button-hero-services"
                    onClick={() => playClick()}
                  >
                    <Wrench className="w-5 h-5" />
                    Assistência
                  </Button>
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>

          {/* Right Content - Interactive 3D Model */}
          <motion.div
            className="relative flex items-center justify-center"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <Model3DViewer />
            
            {/* Decorative Elements */}
            <motion.div
              className="absolute -bottom-6 -left-6 w-32 h-32 bg-primary/20 rounded-full blur-3xl"
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.2, 0.5, 0.2],
              }}
              transition={{ duration: 4, repeat: Infinity }}
            />
            <motion.div
              className="absolute top-0 -right-6 w-24 h-24 bg-purple-500/20 rounded-full blur-2xl"
              animate={{
                scale: [1.2, 1, 1.2],
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <motion.div
              className="absolute bottom-1/4 right-0 w-20 h-20 bg-cyan-500/15 rounded-full blur-2xl"
              animate={{
                scale: [1, 1.4, 1],
                opacity: [0.2, 0.4, 0.2],
              }}
              transition={{ duration: 5, repeat: Infinity }}
            />
          </motion.div>
        </div>
      </motion.div>
      {/* Benefits Bar */}
      <motion.div
        className="relative z-10 bg-[#0f0f0f] border-t border-white/5"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      >
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {[
              {
                icon: Shield,
                title: "Garantia Garantida",
                description: "3 meses em todos os itens",
                color: "text-emerald-400",
                bgColor: "bg-emerald-500/10",
              },
              {
                icon: Truck,
                title: "Envio Rápido",
                description: "Motoboy ou Correios",
                color: "text-blue-400",
                bgColor: "bg-blue-500/10",
              },
              {
                icon: Award,
                title: "Pagamento Seguro",
                description: "Pix ou Cartão",
                color: "text-purple-400",
                bgColor: "bg-purple-500/10",
              },
              {
                icon: Users,
                title: "Laboratório Próprio",
                description: "Técnicos certificados",
                color: "text-orange-400",
                bgColor: "bg-orange-500/10",
              },
            ].map((benefit, index) => (
              <motion.div
                key={benefit.title}
                className="flex items-center gap-4 group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 + index * 0.1 }}
                whileHover={{ x: 5 }}
              >
                <motion.div
                  className={`p-3 ${benefit.bgColor} rounded-xl group-hover:scale-110 transition-transform`}
                  whileHover={{ rotate: 5 }}
                >
                  <benefit.icon className={`w-6 h-6 ${benefit.color}`} />
                </motion.div>
                <div>
                  <h3 className="font-semibold text-white text-sm md:text-base">{benefit.title}</h3>
                  <p className="text-white/50 text-xs md:text-sm">{benefit.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

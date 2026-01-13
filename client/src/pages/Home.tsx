import { useEffect, useState, useCallback } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Package, Sparkles, Gamepad2, Laptop, Smartphone, Cpu, Monitor, Headphones, Mouse, Keyboard, ChevronLeft, ChevronRight } from "lucide-react";
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import ProductCard from "@/components/ProductCard";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useCart } from "@/contexts/CartContext";
import type { Product } from "@shared/schema";

const categories = [
  { id: "videogames", label: "Consoles", icon: Gamepad2, color: "from-blue-500 to-blue-600" },
  { id: "notebooks", label: "Notebooks", icon: Laptop, color: "from-purple-500 to-purple-600" },
  { id: "celulares", label: "Celulares", icon: Smartphone, color: "from-green-500 to-green-600" },
  { id: "pcs", label: "PC Gamer", icon: Monitor, color: "from-red-500 to-red-600" },
  { id: "pecas", label: "Peças", icon: Cpu, color: "from-orange-500 to-orange-600" },
  { id: "acessorios", label: "Acessórios", icon: Headphones, color: "from-pink-500 to-pink-600" },
];

export default function Home() {
  const { setProducts } = useCart();
  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    align: 'start',
    containScroll: 'trimSnaps',
    slidesToScroll: 1,
    loop: true
  }, [Autoplay({ delay: 4000, stopOnInteraction: false })]);

  const { data: featuredProducts, isLoading: isLoadingFeatured } = useQuery<Product[]>({
    queryKey: ["/api/products/featured"],
  });

  const { data: allProducts, isLoading: isLoadingAll } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const isLoading = isLoadingFeatured || isLoadingAll;

  useEffect(() => {
    if (allProducts) {
      setProducts(allProducts);
    }
  }, [allProducts, setProducts]);

  // Filter for PC Gamer specifically and limit to 16
  const displayProducts = (featuredProducts || [])
    .filter(p => p.category === 'pcs' || p.name.toLowerCase().includes('pc gamer'))
    .slice(0, 16);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a]">
      <SEOHead />
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection />

        {/* Featured Products - Primeiro */}
        <section className="py-20 bg-gradient-to-b from-[#0a0a0a] to-[#0f0f0f] relative overflow-hidden">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px]" />
          
          <div className="max-w-7xl mx-auto px-4 relative">
            <motion.div
              className="flex items-center justify-between mb-12 flex-wrap gap-4"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="w-5 h-5 text-primary" />
                  </motion.div>
                  <span className="text-sm font-medium text-primary uppercase tracking-wider">Destaques</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-white">PCs Gamers em Destaque</h2>
                <p className="text-white/50 mt-2">Confira nossas melhores máquinas e setups completos</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={scrollPrev}
                    className="rounded-full border-white/10 hover:bg-white/5 text-white"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={scrollNext}
                    className="rounded-full border-white/10 hover:bg-white/5 text-white"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
                <Link href="/produtos?category=pcs">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button 
                      className="gap-2 bg-primary hover:bg-primary/90" 
                      data-testid="link-view-all-products"
                    >
                      Ver Todos
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </motion.div>
                </Link>
              </div>
            </motion.div>

            {isLoading ? (
              <div className="embla overflow-hidden" ref={emblaRef}>
                <div className="embla__container flex gap-6">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <div 
                      key={i} 
                      className="embla__slide flex-[0_0_100%] sm:flex-[0_0_calc(50%-12px)] md:flex-[0_0_calc(33.333%-16px)] lg:flex-[0_0_calc(25%-18px)] min-w-0"
                    >
                      <div className="space-y-3 p-4 bg-white/5 rounded-xl border border-white/10 h-full">
                        <Skeleton className="aspect-square rounded-lg bg-white/10" />
                        <Skeleton className="h-4 w-3/4 bg-white/10" />
                        <Skeleton className="h-4 w-1/2 bg-white/10" />
                        <Skeleton className="h-10 w-full bg-white/10" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : displayProducts.length > 0 ? (
              <div className="embla overflow-hidden" ref={emblaRef}>
                <div className="embla__container flex gap-6">
                  {displayProducts.map((product, index) => (
                    <div 
                      key={product.id} 
                      className="embla__slide flex-[0_0_100%] sm:flex-[0_0_calc(50%-12px)] md:flex-[0_0_calc(33.333%-16px)] lg:flex-[0_0_calc(25%-18px)] min-w-0"
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-16 bg-white/5 rounded-xl border border-white/10">
                <Package className="w-20 h-20 mx-auto text-white/20 mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">Nenhum PC Gamer em destaque</h3>
                <p className="text-white/50">
                  Novos produtos serão adicionados em breve
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Categories Section - Depois de Produtos em Destaque */}
        <section className="py-16 bg-[#0a0a0a] relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.02]">
            <div 
              className="absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
                backgroundSize: '40px 40px',
              }}
            />
          </div>

          <div className="max-w-7xl mx-auto px-4 relative">
            <motion.div
              className="text-center mb-12"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Navegue por Categorias
              </h2>
              <p className="text-white/60">Encontre exatamente o que você precisa</p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((cat, index) => (
                <Link key={cat.id} href={`/produtos?category=${cat.id}`}>
                  <motion.div
                    className="group relative bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-6 text-center cursor-pointer transition-all overflow-hidden"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -5 }}
                    data-testid={`link-category-${cat.id}`}
                  >
                    <motion.div
                      className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-0 group-hover:opacity-10 transition-opacity`}
                    />
                    <motion.div
                      className={`w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center group-hover:scale-110 transition-transform`}
                      whileHover={{ rotate: 5 }}
                    >
                      <cat.icon className="w-7 h-7 text-white" />
                    </motion.div>
                    <h3 className="font-semibold text-white group-hover:text-primary transition-colors">
                      {cat.label}
                    </h3>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Brands Section */}
        <section className="py-16 bg-[#0a0a0a] border-t border-white/5">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              className="text-center mb-12"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-2xl font-bold text-white mb-4">Marcas que Trabalhamos</h2>
              <p className="text-white/50">Assistência técnica autorizada para as principais marcas</p>
            </motion.div>

            <motion.div
              className="flex flex-wrap justify-center items-center gap-8 md:gap-12"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              {["PlayStation", "Xbox", "Nintendo", "Apple", "Samsung", "LG", "Lenovo", "Dell", "HP", "ASUS"].map((brand, index) => (
                <motion.div
                  key={brand}
                  className="text-white/30 hover:text-white/60 transition-colors text-lg font-semibold"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.1 }}
                >
                  {brand}
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-primary/20 via-[#0a0a0a] to-blue-600/20 relative overflow-hidden">
          <motion.div
            className="absolute inset-0"
            animate={{
              background: [
                "radial-gradient(circle at 20% 50%, rgba(37,99,235,0.1) 0%, transparent 50%)",
                "radial-gradient(circle at 80% 50%, rgba(37,99,235,0.1) 0%, transparent 50%)",
                "radial-gradient(circle at 20% 50%, rgba(37,99,235,0.1) 0%, transparent 50%)",
              ]
            }}
            transition={{ duration: 10, repeat: Infinity }}
          />

          <div className="max-w-4xl mx-auto px-4 text-center relative">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
                Precisa de Assistência Técnica?
              </h2>
              <p className="text-xl text-white/60 mb-8 max-w-2xl mx-auto">
                Nossa equipe especializada está pronta para resolver qualquer problema com seus dispositivos eletrônicos.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/servicos">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button 
                      size="lg" 
                      className="bg-primary hover:bg-primary/90 h-14 px-8 text-lg"
                      data-testid="button-cta-services"
                    >
                      Solicitar Orçamento
                    </Button>
                  </motion.div>
                </Link>
                <Link href="/contato">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button 
                      size="lg" 
                      variant="outline"
                      className="border-white/20 text-white hover:bg-white/5 h-14 px-8 text-lg"
                      data-testid="button-cta-contact"
                    >
                      Fale Conosco
                    </Button>
                  </motion.div>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ShoppingCart, Menu, X, Phone, MapPin, User, ChevronDown, Headphones, Package, Sun, Moon, Layers, MonitorSmartphone } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/contexts/CartContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { businessInfo } from "@shared/schema";
import CartDrawer from "./CartDrawer";

interface HeaderProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
}

export default function Header({ onSearch, searchQuery = "" }: HeaderProps) {
  const [location, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [isScrolled, setIsScrolled] = useState(false);
  const { itemCount, cartTotal } = useCart();
  const { theme, toggleTheme } = useTheme();
  const { playClick } = useSoundEffects();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (localSearch.trim()) {
      navigate(`/produtos?search=${encodeURIComponent(localSearch.trim())}`);
    }
  };

  const navItems = [
    { href: "/produtos", label: "Produtos", external: false },
    { href: "/monte-seu-pc", label: "Monte seu PC", external: false, highlight: true },
    { href: "/servicos", label: "Assistência Técnica", external: false },
    { href: "https://karadomal-meubyte.static.hf.space/", label: "Aluguel", external: true },
    { href: "/teste-equipamento", label: "Teste seu Equipamento", external: false },
  ];

  return (
    <>
      {/* Top Bar - Black */}
      <div className="bg-black text-white py-2 text-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a
              href={businessInfo.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-primary transition-colors"
              data-testid="link-phone-top"
            >
              <Phone className="w-4 h-4" />
              <span className="hidden sm:inline">(21) 97376-6522</span>
            </a>
            <Link href="/mapa">
              <div className="hidden md:flex items-center gap-2 hover:text-primary transition-colors cursor-pointer" data-testid="link-address-top">
                <MapPin className="w-4 h-4" />
                <span>Como Chegar</span>
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-6">
            <a 
              href="#" 
              className="hidden sm:flex items-center gap-2 hover:text-primary transition-colors"
              data-testid="link-track-order"
            >
              <Package className="w-4 h-4" />
              <span>Rastrear Pedido</span>
            </a>
            <a
              href={businessInfo.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-primary transition-colors"
              data-testid="link-support-top"
            >
              <Headphones className="w-4 h-4" />
              <span className="hidden sm:inline">Atendimento</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <motion.header 
        className={`sticky top-0 z-50 bg-[#0a0a0a] border-b border-white/5 transition-all duration-300 ${
          isScrolled ? 'shadow-xl shadow-black/50' : ''
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 py-2.5">
          <div className="flex items-center justify-between gap-2 md:gap-4">
            {/* Mobile: Departamentos Button (Left) */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  className="lg:hidden flex items-center gap-1.5 text-white hover:bg-white/10 px-2"
                  data-testid="button-mobile-menu"
                >
                  <Layers className="w-5 h-5" />
                  <span className="text-xs font-medium">Departamentos</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-[#0a0a0a] border-white/10">
                <nav className="flex flex-col gap-1 mt-6">
                  <Link href="/">
                    <Button
                      variant={location === "/" ? "secondary" : "ghost"}
                      className="w-full justify-start text-white h-10"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Início
                    </Button>
                  </Link>

                  {navItems.map((item) => (
                    item.external ? (
                      <a 
                        key={item.href} 
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-white h-10"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {item.label}
                        </Button>
                      </a>
                    ) : (
                      <Link key={item.href} href={item.href}>
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-white h-10"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {item.label}
                        </Button>
                      </Link>
                    )
                  ))}

                  <Link href="/mapa">
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-white h-10 gap-2"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="link-mapa-mobile"
                    >
                      <MapPin className="w-4 h-4" />
                      Como Chegar
                    </Button>
                  </Link>

                  <Link href="/teste-equipamento">
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-white h-10 gap-2"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="link-teste-equipamento-mobile"
                    >
                      <MonitorSmartphone className="w-4 h-4" />
                      Teste seu Equipamento
                    </Button>
                  </Link>

                  <div className="border-t border-white/10 pt-3 mt-3">
                    <a
                      href={businessInfo.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 p-2 text-green-500 hover:bg-white/5 rounded-md transition-colors"
                    >
                      <SiWhatsapp className="w-5 h-5" />
                      <span className="text-sm font-medium">(21) 97376-6522</span>
                    </a>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>

            {/* Desktop: Logo */}
            <Link href="/" data-testid="link-logo" className="hidden lg:block">
              <motion.div 
                className="flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="relative">
                  <div className="w-9 h-9 bg-gradient-to-br from-primary to-blue-600 rounded-md flex items-center justify-center">
                    <span className="text-white font-black text-sm">GT</span>
                  </div>
                </div>
                <div>
                  <h1 className="font-bold text-base text-white tracking-tight leading-none">GRAUTEK</h1>
                  <p className="text-[10px] text-primary font-medium tracking-wider">TECNOLOGIA</p>
                </div>
              </motion.div>
            </Link>

            {/* Search Bar - Center on Mobile, Normal on Desktop */}
            <form
              onSubmit={handleSearch}
              className="flex flex-1 max-w-xl"
            >
              <div className="relative w-full flex">
                <Input
                  type="search"
                  placeholder="Buscar produtos..."
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="w-full h-9 pl-3 pr-3 bg-white/5 border-white/10 text-white placeholder:text-white/40 rounded-l-md rounded-r-none border-r-0 focus:bg-white/10 focus:border-primary transition-all text-sm"
                  data-testid="input-search"
                />
                <Button
                  type="submit"
                  size="icon"
                  className="h-9 w-10 bg-primary hover:bg-primary/90 rounded-l-none rounded-r-md shrink-0"
                  data-testid="button-search"
                  onClick={() => playClick()}
                >
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  playClick();
                  toggleTheme();
                }}
                className="h-9 w-9 text-white/70 hover:text-white hover:bg-white/10"
                data-testid="button-theme-toggle"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </Button>

              {/* Account - Small Icon Only */}
              <Link href="/admin">
                <Button
                  variant="ghost"
                  size="icon"
                  className="hidden sm:flex h-9 w-9 text-white/70 hover:text-white hover:bg-white/10"
                  data-testid="link-account"
                >
                  <User className="w-4 h-4" />
                </Button>
              </Link>

              {/* Cart */}
              <motion.button
                onClick={() => {
                  playClick();
                  setCartOpen(true);
                }}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-md transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                data-testid="button-cart"
              >
                <div className="relative">
                  <ShoppingCart className="w-5 h-5 text-white" />
                  {itemCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                    >
                      {itemCount > 99 ? "99+" : itemCount}
                    </motion.span>
                  )}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-white/50 text-[10px] leading-none">Carrinho</p>
                  <p className="text-white font-semibold text-xs">
                    R$ {(cartTotal || 0).toFixed(2).replace('.', ',')}
                  </p>
                </div>
              </motion.button>

            </div>
          </div>
        </div>

        {/* Navigation Bar - Compact */}
        <div className="hidden lg:block border-t border-white/5 bg-[#0a0a0a]">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between">
              <nav className="flex items-center">
                {navItems.map((item, index) => (
                  item.external ? (
                    <a 
                      key={item.href} 
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        variant="ghost"
                        className={`text-white/80 hover:text-white hover:bg-white/5 h-10 px-5 text-sm font-medium ${
                          index > 0 ? 'border-l border-white/10' : ''
                        }`}
                        data-testid={`link-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {item.label}
                      </Button>
                    </a>
                  ) : (
                    <Link key={item.href} href={item.href}>
                      <Button
                        variant="ghost"
                        className={`text-white/80 hover:text-white hover:bg-white/5 h-10 px-5 text-sm font-medium ${
                          index > 0 ? 'border-l border-white/10' : ''
                        } ${(item as any).highlight ? 'text-primary hover:text-primary' : ''}`}
                        data-testid={`link-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {item.label}
                      </Button>
                    </Link>
                  )
                ))}
              </nav>

              {/* WhatsApp */}
              <a
                href={businessInfo.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-green-500 hover:text-green-400 transition-colors text-sm"
                data-testid="link-whatsapp"
              >
                <SiWhatsapp className="w-4 h-4" />
                <span className="font-medium">WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Cart Drawer */}
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
}

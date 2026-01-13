import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ShoppingCart, Eye, Package, Check, Sparkles } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCart } from "@/contexts/CartContext";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { type Product, businessInfo, categoryLabels } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price);
};

const conditionLabels = {
  novo: "Novo",
  seminovo: "Seminovo",
  usado: "Usado",
};

const conditionColors = {
  novo: "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0",
  seminovo: "bg-gradient-to-r from-blue-500 to-cyan-500 text-white border-0",
  usado: "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-0",
};

export default function ProductCard({ product }: ProductCardProps) {
  const [showQuickView, setShowQuickView] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [, navigate] = useLocation();
  const { addItem } = useCart();
  const { playAddToCart, playClick, playHover } = useSoundEffects();
  
  const cardRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { damping: 20, stiffness: 300 });
  const mouseYSpring = useSpring(y, { damping: 20, stiffness: 300 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["8deg", "-8deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-8deg", "8deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleAddToCart = () => {
    addItem(product.id);
    playAddToCart();
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleWhatsAppBuy = () => {
    playClick();
    const message = encodeURIComponent(
      `Olá! Tenho interesse no produto:\n\n*${product.name}*\nPreço: ${formatPrice(product.price)}\nCondição: ${conditionLabels[product.condition]}\n\nPoderia me dar mais informações?`
    );
    window.open(`${businessInfo.whatsappLink}?text=${message}`, "_blank");
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <>
      <motion.div
        ref={cardRef}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={() => playHover()}
        className="perspective-1000"
      >
        <Card
          className="group overflow-visible product-card-gradient float-shadow rounded-md transition-all duration-300"
          data-testid={`product-card-${product.id}`}
        >
          <CardContent className="p-0">
            {/* Image Container */}
            <div className="relative aspect-square bg-gradient-to-b from-white/5 to-transparent overflow-hidden rounded-t-md">
              <motion.div
                className="w-full h-full"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.3 }}
              >
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    width={300}
                    height={300}
                    className="w-full h-full object-contain p-4"
                    loading="lazy"
                    decoding="async"
                    style={{ transform: "translateZ(30px)" }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-muted/20">
                    <Package className="w-16 h-16 text-muted-foreground/30" />
                  </div>
                )}
              </motion.div>

              {/* Badges */}
              <motion.div 
                className="absolute top-2 left-2 flex flex-col gap-1.5"
                initial={{ x: -20, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {discount && (
                  <Badge className="text-xs bg-gradient-to-r from-red-500 to-rose-500 text-white border-0 shadow-lg">
                    -{discount}%
                  </Badge>
                )}
                {product.featured && (
                  <Badge className="text-xs badge-gradient text-white border-0 shadow-lg gap-1">
                    <Sparkles className="w-3 h-3" />
                    Destaque
                  </Badge>
                )}
              </motion.div>

              {/* Quick View Button */}
              <motion.div
                className="absolute top-2 right-2"
                initial={{ opacity: 0, scale: 0.8 }}
                whileHover={{ scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Button
                  variant="secondary"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-all duration-200 glass-strong shadow-lg"
                  onClick={() => {
                    playClick();
                    setShowQuickView(true);
                  }}
                  data-testid={`button-quick-view-${product.id}`}
                >
                  <Eye className="w-4 h-4" />
                </Button>
              </motion.div>

              {/* Stock Badge */}
              {product.stock <= 0 && (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
                  <Badge variant="secondary" className="text-sm">
                    Indisponível
                  </Badge>
                </div>
              )}

              {/* Shine effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </div>
            </div>

            {/* Content */}
            <motion.div 
              className="p-4 space-y-3"
              style={{ transform: "translateZ(20px)" }}
            >
              {/* Category */}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="text-xs">
                  {categoryLabels[product.category]}
                </Badge>
              </div>

              {/* Title - Clickable */}
              <button
                onClick={() => {
                  playClick();
                  navigate(`/produto/${product.id}`);
                }}
                className="text-left font-semibold text-sm line-clamp-2 min-h-[2.5rem] hover:text-primary transition-colors"
                data-testid={`link-product-${product.id}`}
              >
                {product.name}
              </button>

              {/* Price */}
              <div className="space-y-0.5">
                {product.originalPrice && (
                  <p className="text-xs text-muted-foreground line-through">
                    {formatPrice(product.originalPrice)}
                  </p>
                )}
                <motion.p 
                  className="text-xl font-bold text-gradient"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  {formatPrice(product.price)}
                </motion.p>
                <p className="text-xs text-muted-foreground">
                  à vista no PIX
                </p>
              </div>

              {/* Stock Info - Fixed height container to prevent layout shift */}
              <div className="h-4">
                {product.stock > 0 && product.stock <= 3 && (
                  <motion.p 
                    className="text-xs text-orange-500 font-medium flex items-center gap-1"
                    initial={{ opacity: 0.5 }}
                    animate={{ opacity: 1 }}
                    transition={{ repeat: Infinity, repeatType: "reverse", duration: 1 }}
                  >
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
                    Apenas {product.stock} em estoque!
                  </motion.p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    className="w-full text-xs gradient-primary border-0"
                    size="sm"
                    onClick={handleAddToCart}
                    disabled={product.stock <= 0 || addedToCart}
                    data-testid={`button-add-cart-${product.id}`}
                  >
                    {addedToCart ? (
                      <>
                        <Check className="w-3 h-3 mr-1" />
                        Adicionado
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-3 h-3 mr-1" />
                        Carrinho
                      </>
                    )}
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="whatsapp-btn border-0 text-white"
                    onClick={handleWhatsAppBuy}
                    data-testid={`button-whatsapp-${product.id}`}
                  >
                    <SiWhatsapp className="w-4 h-4" />
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick View Dialog */}
      <Dialog open={showQuickView} onOpenChange={setShowQuickView}>
        <DialogContent className="max-w-2xl glass-strong overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-xl">{product.name}</DialogTitle>
          </DialogHeader>
          <motion.div 
            className="grid md:grid-cols-2 gap-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="aspect-square bg-gradient-to-b from-white/5 to-transparent rounded-md overflow-hidden">
              {product.imageUrl ? (
                <motion.img
                  src={product.imageUrl}
                  alt={product.name}
                  width={400}
                  height={400}
                  className="w-full h-full object-contain p-4"
                  loading="lazy"
                  decoding="async"
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3 }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-24 h-24 text-muted-foreground/40" />
                </div>
              )}
            </div>
            <div className="space-y-4 min-w-0">
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">
                  {categoryLabels[product.category]}
                </Badge>
              </div>

              {product.brand && (
                <p className="text-sm">
                  <span className="text-muted-foreground">Marca:</span>{" "}
                  <span className="font-medium">{product.brand}</span>
                </p>
              )}

              {product.model && (
                <p className="text-sm">
                  <span className="text-muted-foreground">Modelo:</span>{" "}
                  <span className="font-medium">{product.model}</span>
                </p>
              )}

              {product.description && (
                <p className="text-sm text-muted-foreground">
                  {product.description}
                </p>
              )}

              <div className="space-y-1 p-4 glass rounded-md">
                {product.originalPrice && (
                  <p className="text-sm text-muted-foreground line-through">
                    De: {formatPrice(product.originalPrice)}
                  </p>
                )}
                <p className="text-3xl font-bold text-gradient">
                  {formatPrice(product.price)}
                </p>
                <p className="text-sm text-muted-foreground">
                  à vista no PIX ou em até 12x no cartão
                </p>
              </div>

              <p className="text-sm">
                <span className="text-muted-foreground">Estoque:</span>{" "}
                {product.stock > 0 ? (
                  <span className="text-green-500 font-medium">{product.stock} disponíveis</span>
                ) : (
                  <span className="text-destructive font-medium">Indisponível</span>
                )}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-4">
                <Button
                  className="gradient-primary border-0 w-full"
                  onClick={() => {
                    handleAddToCart();
                    setShowQuickView(false);
                  }}
                  disabled={product.stock <= 0}
                  data-testid="button-add-cart-dialog"
                >
                  <ShoppingCart className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span className="truncate">Carrinho</span>
                </Button>
                <Button
                  className="whatsapp-btn border-0 text-white w-full"
                  onClick={handleWhatsAppBuy}
                  data-testid="button-whatsapp-dialog"
                >
                  <SiWhatsapp className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span className="truncate">WhatsApp</span>
                </Button>
              </div>
            </div>
          </motion.div>
        </DialogContent>
      </Dialog>
    </>
  );
}

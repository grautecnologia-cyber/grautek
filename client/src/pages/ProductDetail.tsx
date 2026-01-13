import { useQuery } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { useState } from "react";
import { ShoppingCart, ArrowLeft, Package, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { type Product, businessInfo, categoryLabels } from "@shared/schema";
import { useCart } from "@/contexts/CartContext";

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price);
};

export default function ProductDetail() {
  const [, navigate] = useLocation();
  const [match, params] = useRoute("/produto/:id");
  const [addedToCart, setAddedToCart] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { addItem } = useCart();

  const { data: product, isLoading, error } = useQuery<Product>({
    queryKey: [`/api/products/${params?.id}`],
    enabled: !!params?.id,
  });

  if (!match) return null;
  if (isLoading) return <div className="p-8 text-center">Carregando...</div>;
  if (error || !product) return <div className="p-8 text-center">Produto não encontrado</div>;

  const handleAddToCart = () => {
    addItem(product.id);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleWhatsAppBuy = () => {
    const message = encodeURIComponent(
      `Olá! Tenho interesse no produto:\n\n*${product.name}*\nPreço: ${formatPrice(product.price)}\n\nPoderia me dar mais informações?`
    );
    window.open(`${businessInfo.whatsappLink}?text=${message}`, "_blank");
  };

  const images = [...(product.imageUrls || []), product.imageUrl].filter(Boolean);
  const hasMultipleImages = images.length > 1;
  const currentImage = images[currentImageIndex] || product.imageUrl;

  const goToPreviousImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToNextImage = () => {
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20 pt-24 pb-12">
      <div className="container max-w-6xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate("/produtos")}
          className="inline-flex items-center gap-2 mb-8 text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-back-to-products"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para produtos
        </button>

        <Card className="glass-strong overflow-hidden">
          <CardContent className="p-8">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Image Gallery */}
              <div className="relative">
                <div className="flex items-center justify-center aspect-square bg-gradient-to-b from-white/5 to-transparent rounded-lg overflow-hidden">
                  {currentImage ? (
                    <img
                      src={currentImage}
                      alt={product.name}
                      width={500}
                      height={500}
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Package className="w-32 h-32 text-muted-foreground/30" />
                    </div>
                  )}
                </div>
                
                {/* Navigation Controls */}
                {hasMultipleImages && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
                      onClick={goToPreviousImage}
                      data-testid="button-prev-image"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
                      onClick={goToNextImage}
                      data-testid="button-next-image"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                    
                    {/* Image Counter */}
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
                      {currentImageIndex + 1} / {images.length}
                    </div>
                  </>
                )}
              </div>

              {/* Details */}
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <Badge variant="outline">{categoryLabels[product.category]}</Badge>
                  </div>
                  <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
                  <p className="text-lg text-muted-foreground">{product.description}</p>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {product.brand && (
                    <div className="p-4 glass rounded-lg">
                      <p className="text-xs text-muted-foreground mb-1">Marca</p>
                      <p className="font-semibold">{product.brand}</p>
                    </div>
                  )}
                  <div className="p-4 glass rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Estoque</p>
                    <p className={`font-semibold ${product.stock > 0 ? 'text-green-500' : 'text-destructive'}`}>
                      {product.stock > 0 ? `${product.stock} disponíveis` : 'Indisponível'}
                    </p>
                  </div>
                </div>

                {/* Price */}
                <div className="p-6 glass rounded-lg space-y-2">
                  <p className="text-3xl font-bold text-gradient">{formatPrice(product.price)}</p>
                  <p className="text-sm text-muted-foreground">à vista no PIX ou em até 12x no cartão</p>
                  {product.stock <= 3 && product.stock > 0 && (
                    <p className="text-xs text-orange-500 font-medium">Apenas {product.stock} em estoque!</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <Button
                    className="flex-1 gradient-primary border-0 text-base h-12"
                    onClick={handleAddToCart}
                    disabled={product.stock <= 0 || addedToCart}
                    data-testid="button-add-to-cart"
                  >
                    {addedToCart ? (
                      <>
                        <Check className="w-5 h-5 mr-2" />
                        Adicionado ao Carrinho
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-5 h-5 mr-2" />
                        Adicionar ao Carrinho
                      </>
                    )}
                  </Button>
                  <Button
                    className="whatsapp-btn border-0 text-white h-12 px-6"
                    onClick={handleWhatsAppBuy}
                    data-testid="button-whatsapp-buy"
                  >
                    <SiWhatsapp className="w-5 h-5 mr-2" />
                    WhatsApp
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

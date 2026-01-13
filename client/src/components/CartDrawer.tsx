import { useState } from "react";
import { Minus, Plus, Trash2, Package, Truck, MapPin } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/contexts/CartContext";
import { businessInfo, type ShippingOption } from "@shared/schema";

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price);
};

export default function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const { cartProducts, updateQuantity, removeItem, subtotal, clearCart } = useCart();
  const [cep, setCep] = useState("");
  const [shippingOption, setShippingOption] = useState<string>("retirada");
  const [customerName, setCustomerName] = useState("");
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);

  const shippingOptions: ShippingOption[] = [
    {
      type: "retirada",
      label: "Retirar na Loja",
      price: 0,
      estimatedDays: "Disponível após confirmação",
      available: true,
    },
    {
      type: "correios",
      label: "PAC - Correios",
      price: cep ? 25.90 : 0,
      estimatedDays: "8-15 dias úteis",
      available: !!cep,
    },
    {
      type: "sedex",
      label: "SEDEX",
      price: cep ? 45.90 : 0,
      estimatedDays: "3-7 dias úteis",
      available: !!cep,
    },
  ];

  const selectedShipping = shippingOptions.find((o) => o.type === shippingOption);
  const total = subtotal + (selectedShipping?.price || 0);

  const handleCalculateShipping = () => {
    if (cep.length >= 8) {
      setIsCalculatingShipping(true);
      setTimeout(() => {
        setIsCalculatingShipping(false);
      }, 1000);
    }
  };

  const generateWhatsAppMessage = () => {
    let message = `*Pedido Grautek*\n\n`;
    
    if (customerName) {
      message += `*Cliente:* ${customerName}\n\n`;
    }
    
    message += `*Itens do Pedido:*\n`;
    cartProducts.forEach((item) => {
      message += `- ${item.product.name} (${item.quantity}x) - ${formatPrice(item.product.price * item.quantity)}\n`;
    });
    
    message += `\n*Subtotal:* ${formatPrice(subtotal)}`;
    
    if (selectedShipping) {
      message += `\n*Frete (${selectedShipping.label}):* ${selectedShipping.price === 0 ? "Grátis" : formatPrice(selectedShipping.price)}`;
      if (shippingOption !== "retirada" && cep) {
        message += `\n*CEP:* ${cep}`;
      }
    }
    
    message += `\n\n*TOTAL:* ${formatPrice(total)}`;
    
    if (shippingOption === "retirada") {
      message += `\n\n*Forma de Retirada:* Na Loja`;
      message += `\n*Endereço:* ${businessInfo.address}`;
      message += `\n*Opções de Pagamento:* PIX, Cartão ou Dinheiro`;
    } else {
      message += `\n\n*Forma de Entrega:* ${selectedShipping?.label}`;
      message += `\n*Prazo:* ${selectedShipping?.estimatedDays}`;
      message += `\n*Pagamento:* PIX (antes do envio)`;
    }
    
    return encodeURIComponent(message);
  };

  const handleWhatsAppCheckout = () => {
    const message = generateWhatsAppMessage();
    window.open(`${businessInfo.whatsappLink}?text=${message}`, "_blank");
  };

  if (cartProducts.length === 0) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-md flex flex-col">
          <SheetHeader>
            <SheetTitle>Carrinho</SheetTitle>
          </SheetHeader>
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <Package className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Seu carrinho está vazio</h3>
            <p className="text-muted-foreground mb-4">
              Adicione produtos para continuar comprando
            </p>
            <Button onClick={() => onOpenChange(false)} data-testid="button-continue-shopping">
              Ver Produtos
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="p-4 border-b">
          <SheetTitle>Carrinho ({cartProducts.length} itens)</SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-4">
            {/* Cart Items */}
            {cartProducts.map((item) => (
              <div
                key={item.product.id}
                className="flex gap-3 p-3 bg-card rounded-md border"
                data-testid={`cart-item-${item.product.id}`}
              >
                <div className="w-16 h-16 bg-muted rounded-md flex items-center justify-center overflow-hidden">
                  {item.product.imageUrl ? (
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      width={64}
                      height={64}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Package className="w-8 h-8 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm line-clamp-2">
                    {item.product.name}
                  </h4>
                  <p className="text-primary font-bold mt-1">
                    {formatPrice(item.product.price)}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity - 1)
                      }
                      data-testid={`button-decrease-${item.product.id}`}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity + 1)
                      }
                      data-testid={`button-increase-${item.product.id}`}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 ml-auto text-destructive"
                      onClick={() => removeItem(item.product.id)}
                      data-testid={`button-remove-${item.product.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            <Separator />

            {/* Customer Name */}
            <div className="space-y-2">
              <Label htmlFor="customerName">Seu Nome (opcional)</Label>
              <Input
                id="customerName"
                placeholder="Digite seu nome"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                data-testid="input-customer-name"
              />
            </div>

            {/* Shipping Calculator */}
            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <Truck className="w-4 h-4" />
                Calcular Frete
              </h4>
              <div className="flex gap-2">
                <Input
                  placeholder="Digite seu CEP"
                  value={cep}
                  onChange={(e) => setCep(e.target.value.replace(/\D/g, "").slice(0, 8))}
                  maxLength={8}
                  data-testid="input-cep"
                />
                <Button
                  variant="secondary"
                  onClick={handleCalculateShipping}
                  disabled={cep.length < 8 || isCalculatingShipping}
                  data-testid="button-calculate-shipping"
                >
                  {isCalculatingShipping ? "..." : "Calcular"}
                </Button>
              </div>

              <RadioGroup
                value={shippingOption}
                onValueChange={setShippingOption}
                className="space-y-2"
              >
                {shippingOptions.map((option) => (
                  <div
                    key={option.type}
                    className={`flex items-center space-x-3 p-3 rounded-md border ${
                      option.available
                        ? "cursor-pointer hover:bg-muted/50"
                        : "opacity-50 cursor-not-allowed"
                    } ${shippingOption === option.type ? "border-primary bg-primary/5" : ""}`}
                  >
                    <RadioGroupItem
                      value={option.type}
                      id={option.type}
                      disabled={!option.available}
                      data-testid={`radio-shipping-${option.type}`}
                    />
                    <Label
                      htmlFor={option.type}
                      className="flex-1 cursor-pointer flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        {option.type === "retirada" ? (
                          <MapPin className="w-4 h-4 text-primary" />
                        ) : (
                          <Truck className="w-4 h-4" />
                        )}
                        <div>
                          <p className="font-medium text-sm">{option.label}</p>
                          <p className="text-xs text-muted-foreground">
                            {option.estimatedDays}
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold">
                        {option.price === 0 ? "Grátis" : formatPrice(option.price)}
                      </span>
                    </Label>
                  </div>
                ))}
              </RadioGroup>

              {shippingOption === "retirada" && (
                <div className="bg-muted/50 p-3 rounded-md text-sm">
                  <p className="font-medium mb-1">Endereço para Retirada:</p>
                  <p className="text-muted-foreground">{businessInfo.address}</p>
                  <p className="text-muted-foreground mt-1">{businessInfo.hours.weekdays}</p>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="border-t p-4 space-y-4 bg-card">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Frete</span>
              <span>
                {selectedShipping?.price === 0
                  ? "Grátis"
                  : formatPrice(selectedShipping?.price || 0)}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">{formatPrice(total)}</span>
            </div>
          </div>

          <div className="text-xs text-muted-foreground text-center">
            {shippingOption === "retirada" ? (
              <p>Pagamento na retirada: PIX, Cartão ou Dinheiro</p>
            ) : (
              <p>Pagamento via PIX antes do envio</p>
            )}
          </div>

          <Button
            className="w-full bg-[hsl(145,65%,42%)] hover:bg-[hsl(145,65%,38%)] text-white"
            size="lg"
            onClick={handleWhatsAppCheckout}
            data-testid="button-whatsapp-checkout"
          >
            <SiWhatsapp className="w-5 h-5 mr-2" />
            Finalizar no WhatsApp
          </Button>

          <Button
            variant="ghost"
            className="w-full text-destructive"
            onClick={clearCart}
            data-testid="button-clear-cart"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Limpar Carrinho
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

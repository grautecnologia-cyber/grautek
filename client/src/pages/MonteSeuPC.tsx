import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useSearch } from "wouter";
import { 
  Cpu, CircuitBoard, MemoryStick, HardDrive, MonitorPlay, Zap, Box, Monitor,
  Check, AlertTriangle, ChevronRight, ChevronLeft, ShoppingCart, MessageCircle,
  ArrowLeft, Info, Shield, Wrench, Sparkles, Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PCComponentsAdmin from "@/components/PCComponentsAdmin";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { businessInfo, type PCComponent, type PCBuild, type PCPlatform } from "@shared/schema";
import { 
  calculateRequiredWattage,
  platformInfo 
} from "@/lib/pcComponents";

// Compatibility helper functions adapted for dynamic data
const getCompatibleMotherboards = (allComponents: PCComponent[], cpu: PCComponent) => {
  return allComponents.filter(c => 
    c.type === "motherboard" && 
    c.socket === cpu.socket && 
    c.platform === cpu.platform &&
    c.stock > 0
  );
};

const getCompatibleRAM = (allComponents: PCComponent[], motherboard: PCComponent) => {
  return allComponents.filter(c => 
    c.type === "ram" && 
    c.memoryType === motherboard.memoryType &&
    c.stock > 0
  );
};

const getCompatibleCases = (allComponents: PCComponent[], motherboard: PCComponent, gpu?: PCComponent) => {
  const formFactorCompatibility: Record<string, string[]> = {
    "ATX": ["ATX", "E-ATX"],
    "Micro-ATX": ["ATX", "Micro-ATX", "E-ATX"],
    "Mini-ITX": ["ATX", "Micro-ATX", "Mini-ITX", "E-ATX"]
  };
  
  const compatibleFormFactors = formFactorCompatibility[motherboard.formFactor || "ATX"] || ["ATX"];
  
  return allComponents.filter(c => {
    if (c.type !== "case" || c.stock === 0) return false;
    if (!compatibleFormFactors.includes(c.formFactor || "ATX")) return false;
    if (gpu && c.maxGpuLength && gpu.gpuLength && gpu.gpuLength > c.maxGpuLength) return false;
    return true;
  });
};

const getCompatiblePSUs = (allComponents: PCComponent[], cpu?: PCComponent, gpu?: PCComponent) => {
  const requiredWattage = calculateRequiredWattage(cpu, gpu);
  
  return allComponents.filter(c => 
    c.type === "psu" && 
    c.wattage && 
    c.wattage >= requiredWattage &&
    c.stock > 0
  ).sort((a, b) => (a.wattage || 0) - (b.wattage || 0));
};

const steps = [
  { id: "platform", label: "Plataforma", icon: Sparkles },
  { id: "cpu", label: "Processador", icon: Cpu },
  { id: "motherboard", label: "Placa-Mãe", icon: CircuitBoard },
  { id: "ram", label: "Memória RAM", icon: MemoryStick },
  { id: "storage", label: "Armazenamento", icon: HardDrive },
  { id: "gpu", label: "Placa de Vídeo", icon: MonitorPlay },
  { id: "psu", label: "Fonte", icon: Zap },
  { id: "case", label: "Gabinete", icon: Box },
  { id: "os", label: "Sistema", icon: Monitor },
] as const;

type StepId = typeof steps[number]["id"];

export default function MonteSeuPC() {
  const [currentStep, setCurrentStep] = useState<StepId>("platform");
  const [build, setBuild] = useState<PCBuild>({});
  const [showAdmin, setShowAdmin] = useState(false);
  const { toast } = useToast();
  const searchString = useSearch();
  
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    if (params.get("admin") === "true") {
      setShowAdmin(true);
    }
  }, [searchString]);

  useEffect(() => {
    document.title = "Monte seu PC Gaming | Configurador de PC | Grautek";
    
    const metaTags = [
      { name: "description", content: "Monte seu PC Gaming personalizado na Grautek. Configurador com compatibilidade verificada para Intel, AMD e Xeon. Montagem profissional em Belford Roxo." },
      { property: "og:title", content: "Monte seu PC Gaming | Grautek" },
      { property: "og:description", content: "Configure seu computador personalizado com garantia de compatibilidade. Intel, AMD ou Xeon com montagem profissional." },
      { property: "og:type", content: "product" },
      { property: "og:locale", content: "pt_BR" }
    ];
    
    metaTags.forEach(tag => {
      const selector = tag.name ? `meta[name="${tag.name}"]` : `meta[property="${tag.property}"]`;
      let meta = document.querySelector(selector);
      if (meta) {
        meta.setAttribute("content", tag.content);
      } else {
        meta = document.createElement("meta");
        if (tag.name) meta.setAttribute("name", tag.name);
        if (tag.property) meta.setAttribute("property", tag.property);
        meta.setAttribute("content", tag.content);
        document.head.appendChild(meta);
      }
    });
    
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      "name": "PC Gaming Personalizado",
      "description": "Monte seu PC Gaming com compatibilidade verificada",
      "brand": { "@type": "Brand", "name": "Grautek" },
      "offers": {
        "@type": "AggregateOffer",
        "priceCurrency": "BRL",
        "lowPrice": "2000",
        "highPrice": "15000"
      }
    });
    document.head.appendChild(script);
    
    return () => {
      const existingScript = document.querySelector('script[type="application/ld+json"]');
      if (existingScript) existingScript.remove();
    };
  }, []);

  const currentStepIndex = steps.findIndex(s => s.id === currentStep);

  const totalPrice = useMemo(() => {
    return Object.values(build).reduce((sum, component) => {
      if (component && typeof component === "object" && "price" in component) {
        return sum + (component as PCComponent).price;
      }
      return sum;
    }, 0);
  }, [build]);

  const requiredWattage = useMemo(() => {
    return calculateRequiredWattage(build.cpu, build.gpu);
  }, [build.cpu, build.gpu]);

  const { data: dbComponents = [] } = useQuery<PCComponent[]>({
    queryKey: ["/api/pc-components"]
  });

  const getAvailableComponents = (type: StepId): PCComponent[] => {
    switch (type) {
      case "cpu":
        if (!build.platform) return [];
        return dbComponents.filter(c => 
          c.type === "cpu" && 
          c.platform === build.platform && 
          c.stock > 0
        );
      case "motherboard":
        if (!build.cpu) return [];
        return getCompatibleMotherboards(dbComponents, build.cpu);
      case "ram":
        if (!build.motherboard) return [];
        return getCompatibleRAM(dbComponents, build.motherboard);
      case "storage":
        return dbComponents.filter(c => c.type === "storage" && c.stock > 0);
      case "gpu":
        return dbComponents.filter(c => c.type === "gpu" && c.stock > 0);
      case "psu":
        return getCompatiblePSUs(dbComponents, build.cpu, build.gpu);
      case "case":
        if (!build.motherboard) return dbComponents.filter(c => c.type === "case" && c.stock > 0);
        return getCompatibleCases(dbComponents, build.motherboard, build.gpu);
      case "os":
        return dbComponents.filter(c => c.type === "os" && c.stock > 0);
      default:
        return [];
    }
  };

  const selectComponent = (component: PCComponent) => {
    const type = component.type as keyof PCBuild;
    
    if (type === "cpu" && build.cpu?.socket !== component.socket) {
      setBuild(prev => ({
        ...prev,
        cpu: component,
        motherboard: undefined,
        ram: undefined
      }));
    } else if (type === "motherboard" && build.motherboard?.memoryType !== component.memoryType) {
      setBuild(prev => ({
        ...prev,
        motherboard: component,
        ram: undefined
      }));
    } else {
      setBuild(prev => ({ ...prev, [type]: component }));
    }
    
    const nextStepIndex = currentStepIndex + 1;
    if (nextStepIndex < steps.length) {
      setTimeout(() => setCurrentStep(steps[nextStepIndex].id), 300);
    }
  };

  const selectPlatform = (platform: PCPlatform) => {
    setBuild({ platform });
    setCurrentStep("cpu");
  };

  const clearComponent = (type: keyof PCBuild) => {
    if (type === "platform") {
      setBuild({});
      setCurrentStep("platform");
    } else if (type === "cpu") {
      setBuild(prev => ({ platform: prev.platform }));
      setCurrentStep("cpu");
    } else if (type === "motherboard") {
      setBuild(prev => ({ platform: prev.platform, cpu: prev.cpu }));
      setCurrentStep("motherboard");
    } else {
      setBuild(prev => {
        const newBuild = { ...prev };
        delete newBuild[type];
        return newBuild;
      });
    }
  };

  const isComplete = build.cpu && build.motherboard && build.ram && build.storage && build.psu && build.case;

  const generateWhatsAppMessage = () => {
    let message = "🖥️ *MONTE SEU PC - GRAUTEK*\n\n";
    message += "Olá! Gostaria de montar o seguinte PC:\n\n";
    
    if (build.cpu) message += `🔹 *Processador:* ${build.cpu.name} - R$ ${build.cpu.price.toFixed(2)}\n`;
    if (build.motherboard) message += `🔹 *Placa-Mãe:* ${build.motherboard.name} - R$ ${build.motherboard.price.toFixed(2)}\n`;
    if (build.ram) message += `🔹 *Memória RAM:* ${build.ram.name} - R$ ${build.ram.price.toFixed(2)}\n`;
    if (build.storage) message += `🔹 *Armazenamento:* ${build.storage.name} - R$ ${build.storage.price.toFixed(2)}\n`;
    if (build.gpu) message += `🔹 *Placa de Vídeo:* ${build.gpu.name} - R$ ${build.gpu.price.toFixed(2)}\n`;
    if (build.psu) message += `🔹 *Fonte:* ${build.psu.name} - R$ ${build.psu.price.toFixed(2)}\n`;
    if (build.case) message += `🔹 *Gabinete:* ${build.case.name} - R$ ${build.case.price.toFixed(2)}\n`;
    if (build.os && build.os.price > 0) message += `🔹 *Sistema:* ${build.os.name} - R$ ${build.os.price.toFixed(2)}\n`;
    
    message += `\n💰 *TOTAL: R$ ${totalPrice.toFixed(2)}*\n\n`;
    message += "Aguardo retorno com disponibilidade e prazo de montagem!";
    
    return encodeURIComponent(message);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4" data-testid="breadcrumb">
            <Link href="/" className="hover:text-primary transition-colors">Início</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground">Monte seu PC</span>
          </nav>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-bold mb-3" data-testid="title-monte-pc">
              Monte seu <span className="text-primary">PC Gaming</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Configure seu computador personalizado com garantia de compatibilidade. 
              Montagem profissional pela equipe Grautek.
            </p>
          </motion.div>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
            <Badge variant="outline" className="gap-2 py-2 px-4">
              <Shield className="w-4 h-4 text-green-500" />
              Compatibilidade Verificada
            </Badge>
            <Badge variant="outline" className="gap-2 py-2 px-4">
              <Wrench className="w-4 h-4 text-blue-500" />
              Montagem Testada
            </Badge>
            <Badge variant="outline" className="gap-2 py-2 px-4">
              <Check className="w-4 h-4 text-primary" />
              Garantia Grautek
            </Badge>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 min-w-0">
            <div className="hidden md:flex items-center justify-between mb-6 overflow-x-auto pb-4">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = step.id === currentStep;
                const isCompleted = index < currentStepIndex || 
                  (step.id !== "platform" && build[step.id as keyof PCBuild]);
                const isPlatformSelected = step.id === "platform" && build.platform;
                
                return (
                  <div key={step.id} className="flex items-center">
                    <button
                      onClick={() => {
                        if (step.id === "platform" || isCompleted || index <= currentStepIndex) {
                          setCurrentStep(step.id);
                        }
                      }}
                      className={`flex flex-col items-center gap-2 p-2 rounded-lg transition-all ${
                        isActive ? "bg-primary/10" : 
                        isCompleted || isPlatformSelected ? "opacity-100" : "opacity-50"
                      }`}
                      disabled={!isCompleted && !isActive && index > currentStepIndex && step.id !== "platform"}
                      data-testid={`step-${step.id}`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isCompleted || isPlatformSelected ? "bg-green-500 text-white" :
                        isActive ? "bg-primary text-primary-foreground" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {isCompleted || isPlatformSelected ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                      </div>
                      <span className={`text-xs font-medium whitespace-nowrap ${
                        isActive ? "text-primary" : "text-muted-foreground"
                      }`}>
                        {step.label}
                      </span>
                    </button>
                    {index < steps.length - 1 && (
                      <div className={`w-8 h-0.5 mx-1 ${
                        isCompleted ? "bg-green-500" : "bg-muted"
                      }`} />
                    )}
                  </div>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {currentStep === "platform" ? (
                  <div className="grid gap-4 md:grid-cols-3">
                    {(["intel", "amd", "xeon"] as const).map((platform) => (
                      <Card
                        key={platform}
                        className={`cursor-pointer transition-all hover:border-primary hover:shadow-lg ${
                          build.platform === platform ? "border-primary ring-2 ring-primary/20" : ""
                        }`}
                        onClick={() => selectPlatform(platform)}
                        data-testid={`platform-${platform}`}
                      >
                        <CardHeader className="text-center pb-2">
                          <div 
                            className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-2"
                            style={{ backgroundColor: platformInfo[platform].color + "20" }}
                          >
                            <Cpu className="w-8 h-8" style={{ color: platformInfo[platform].color }} />
                          </div>
                          <CardTitle className="text-xl">{platformInfo[platform].name}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center">
                          <p className="text-sm text-muted-foreground">
                            {platformInfo[platform].description}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-semibold flex items-center gap-2">
                        {(() => {
                          const StepIcon = steps.find(s => s.id === currentStep)?.icon || Cpu;
                          return <StepIcon className="w-5 h-5 text-primary" />;
                        })()}
                        Selecione {steps.find(s => s.id === currentStep)?.label}
                      </h2>
                      {currentStep === "psu" && requiredWattage > 0 && (
                        <Badge variant="secondary" className="gap-1">
                          <Zap className="w-3 h-3" />
                          Mínimo recomendado: {requiredWattage}W
                        </Badge>
                      )}
                    </div>

                    {currentStep === "motherboard" && build.platform === "xeon" && (
                      <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 mb-4">
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-medium text-amber-500">Atenção: Plataforma Xeon</p>
                            <p className="text-sm text-muted-foreground mt-1">
                              Processadores Xeon E5 v1/v2 requerem placas X79 com memória DDR3 ECC. 
                              Xeon E5 v3/v4 requerem placas X99 com DDR4 ECC. 
                              Verifique a versão da BIOS antes da instalação.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <ScrollArea className="h-[400px] pr-4">
                      <div className="grid gap-3">
                        {getAvailableComponents(currentStep).map((component) => (
                          <Card
                            key={component.id}
                            className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
                            onClick={() => selectComponent(component)}
                            data-testid={`component-${component.id}`}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium truncate">{component.name}</span>
                                    {component.specs?.ecc && (
                                      <Badge variant="outline" className="text-xs">ECC</Badge>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                                    {component.socket && <span>{component.socket}</span>}
                                    {component.memoryType && <span>{component.memoryType}</span>}
                                    {component.tdp && <span>{component.tdp}W TDP</span>}
                                    {component.wattage && <span>{component.wattage}W</span>}
                                    {component.specs?.capacity && <span>{component.specs.capacity}</span>}
                                    {component.specs?.vram && <span>{component.specs.vram}</span>}
                                    {component.formFactor && <span>{component.formFactor}</span>}
                                  </div>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <span className="text-lg font-bold text-primary">
                                    {formatPrice(component.price)}
                                  </span>
                                  {component.stock <= 3 && (
                                    <p className="text-xs text-amber-500">Últimas {component.stock} unidades</p>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                        
                        {getAvailableComponents(currentStep).length === 0 && (
                          <div className="text-center py-12 text-muted-foreground">
                            <Info className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>Selecione os componentes anteriores primeiro</p>
                          </div>
                        )}
                      </div>
                    </ScrollArea>

                    <div className="flex items-center justify-between mt-6 pt-4 border-t">
                      <Button
                        variant="outline"
                        onClick={() => {
                          if (currentStepIndex > 0) {
                            setCurrentStep(steps[currentStepIndex - 1].id);
                          }
                        }}
                        disabled={currentStepIndex === 0}
                        data-testid="button-prev-step"
                      >
                        <ChevronLeft className="w-4 h-4 mr-2" />
                        Voltar
                      </Button>
                      
                      {currentStep !== "os" && (
                        <Button
                          variant="ghost"
                          onClick={() => {
                            if (currentStepIndex < steps.length - 1) {
                              setCurrentStep(steps[currentStepIndex + 1].id);
                            }
                          }}
                          data-testid="button-skip-step"
                        >
                          Pular
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="lg:w-80 xl:w-96">
            <div className="sticky top-24">
              <Card className="border-primary/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Sua Configuração</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {build.platform && (
                    <div className="flex items-center justify-between py-2 border-b">
                      <span className="text-sm text-muted-foreground">Plataforma</span>
                      <div className="flex items-center gap-2">
                        <Badge 
                          style={{ backgroundColor: platformInfo[build.platform].color }}
                          className="text-white"
                        >
                          {platformInfo[build.platform].name}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => clearComponent("platform")}
                          data-testid="clear-platform"
                        >
                          ×
                        </Button>
                      </div>
                    </div>
                  )}

                  {(["cpu", "motherboard", "ram", "storage", "gpu", "psu", "case", "os"] as const).map((type) => {
                    const component = build[type];
                    const stepInfo = steps.find(s => s.id === type);
                    const Icon = stepInfo?.icon || Cpu;
                    
                    return (
                      <div key={type} className="flex items-center justify-between py-2 border-b last:border-0">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{stepInfo?.label}</span>
                        </div>
                        {component ? (
                          <div className="flex items-center gap-2 text-right">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="text-sm font-medium truncate max-w-28 cursor-help">
                                  {component.name.split(" ").slice(0, 3).join(" ")}
                                </span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{component.name}</p>
                                <p className="text-primary font-medium">{formatPrice(component.price)}</p>
                              </TooltipContent>
                            </Tooltip>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => clearComponent(type)}
                              data-testid={`clear-${type}`}
                            >
                              ×
                            </Button>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground/50">—</span>
                        )}
                      </div>
                    );
                  })}

                  <Separator className="my-4" />

                  <div className="flex items-center justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary" data-testid="total-price">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>

                  {requiredWattage > 0 && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg p-2">
                      <Zap className="w-4 h-4" />
                      <span>Consumo estimado: {requiredWattage}W</span>
                    </div>
                  )}

                  <div className="space-y-2 pt-4">
                    <a
                      href={`${businessInfo.whatsappLink}?text=${generateWhatsAppMessage()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full ${!isComplete ? "pointer-events-none" : ""}`}
                    >
                      <Button 
                        className="w-full gap-2" 
                        size="lg"
                        disabled={!isComplete}
                        data-testid="button-whatsapp-checkout"
                      >
                        <MessageCircle className="w-5 h-5" />
                        Falar com Especialista
                      </Button>
                    </a>
                    
                    <Button 
                      variant="outline" 
                      className="w-full gap-2"
                      disabled={!isComplete}
                      onClick={() => {
                        toast({
                          title: "Em breve!",
                          description: "Sistema de carrinho para PCs personalizados em desenvolvimento.",
                        });
                      }}
                      data-testid="button-add-cart"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      Adicionar ao Carrinho
                    </Button>
                  </div>

                  {isComplete && (
                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 mt-4">
                      <div className="flex items-center gap-2 text-green-500">
                        <Shield className="w-4 h-4" />
                        <span className="text-sm font-medium">Compatibilidade verificada!</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Todos os componentes são compatíveis entre si.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="mt-4">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Wrench className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Montagem Profissional</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        PC montado e testado pela equipe técnica Grautek. 
                        Entrega em até 7 dias úteis.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <section className="mt-16 mb-8">
          <h2 className="text-2xl font-bold mb-6 text-center">Por que montar seu PC na Grautek?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Garantia Completa</h3>
                <p className="text-sm text-muted-foreground">
                  Garantia em todos os componentes e na montagem. Suporte técnico especializado.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Wrench className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Montagem Testada</h3>
                <p className="text-sm text-muted-foreground">
                  Cada PC passa por testes de estresse e verificação completa antes da entrega.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Cpu className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Custo-Benefício Xeon</h3>
                <p className="text-sm text-muted-foreground">
                  PCs com processadores Xeon oferecem desempenho profissional a preços acessíveis.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
      
      <button
        onClick={() => setShowAdmin(true)}
        className="fixed bottom-20 right-4 w-12 h-12 bg-primary/90 hover:bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all z-50"
        title="Gerenciar Componentes"
        data-testid="button-open-admin"
      >
        <Settings className="w-5 h-5" />
      </button>
      
      <PCComponentsAdmin isOpen={showAdmin} onClose={() => setShowAdmin(false)} />
    </div>
  );
}

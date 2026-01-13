import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Package, 
  Search,
  Upload,
  Save,
  X,
  Image,
  ImageOff,
  MoreHorizontal,
  Lock,
  LogOut,
  User,
  Eye,
  EyeOff,
  ChevronRight,
  ChevronDown,
  FolderOpen,
  Layers,
  Filter,
  LayoutGrid,
  List,
  Sparkles,
  Loader2,
  Wand2,
  CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ImageUpload from "@/components/ImageUpload";
import AIImageSearch from "@/components/AIImageSearch";
import {
  type Product,
  type InsertProduct,
  type ProductCategory,
  productCategories,
  categoryLabels,
  categorySubcategories,
} from "@shared/schema";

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

const emptyProduct: Partial<InsertProduct> = {
  name: "",
  description: "",
  price: 0,
  originalPrice: undefined,
  category: "videogames",
  subcategory: "",
  brand: "",
  model: "",
  condition: "seminovo",
  stock: 1,
  imageUrl: "",
  imageUrls: [],
  featured: false,
};

const categoryIcons: Record<ProductCategory, string> = {
  videogames: "🎮",
  controles: "🕹️",
  notebooks: "💻",
  pcs: "🖥️",
  pecas: "⚙️",
  impressoras: "🖨️",
  celulares: "📱",
  tablets: "📲",
  acessorios: "🔌",
  outros: "📦"
};

function LoginForm() {
  const { login } = useAuth();
  const { toast } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      const success = login(username, password);
      setIsLoading(false);
      
      if (success) {
        toast({ title: "Login realizado com sucesso!" });
      } else {
        toast({ 
          title: "Credenciais inválidas", 
          description: "Verifique seu usuário e senha.",
          variant: "destructive" 
        });
      }
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-primary/20">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-primary to-primary/60 rounded-2xl flex items-center justify-center shadow-lg">
            <Lock className="w-10 h-10 text-primary-foreground" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">Área Administrativa</CardTitle>
            <CardDescription className="text-muted-foreground mt-2">
              Digite suas credenciais para acessar o painel
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium">
                Usuário
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="username"
                  type="text"
                  placeholder="Digite seu usuário"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10 h-12"
                  data-testid="input-username"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Senha
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 h-12"
                  data-testid="input-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="button-toggle-password"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-base font-semibold"
              disabled={isLoading}
              data-testid="button-login"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Entrando...
                </div>
              ) : (
                "Entrar"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

interface CategorySidebarProps {
  products: Product[];
  selectedCategory: ProductCategory | null;
  selectedSubcategory: string | null;
  onSelectCategory: (category: ProductCategory | null) => void;
  onSelectSubcategory: (subcategory: string | null) => void;
}

function CategorySidebar({ 
  products, 
  selectedCategory, 
  selectedSubcategory,
  onSelectCategory, 
  onSelectSubcategory 
}: CategorySidebarProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<ProductCategory>>(new Set());

  const categoryCounts = useMemo(() => {
    const counts: Record<ProductCategory, number> = {} as Record<ProductCategory, number>;
    productCategories.forEach(cat => {
      counts[cat] = products.filter(p => p.category === cat).length;
    });
    return counts;
  }, [products]);

  const subcategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach(p => {
      if (p.subcategory) {
        const key = `${p.category}:${p.subcategory}`;
        counts[key] = (counts[key] || 0) + 1;
      }
    });
    return counts;
  }, [products]);

  const toggleCategory = (category: ProductCategory) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const handleCategoryClick = (category: ProductCategory) => {
    if (selectedCategory === category && !selectedSubcategory) {
      onSelectCategory(null);
    } else {
      onSelectCategory(category);
      onSelectSubcategory(null);
    }
    if (!expandedCategories.has(category)) {
      toggleCategory(category);
    }
  };

  const handleSubcategoryClick = (category: ProductCategory, subcategory: string) => {
    if (selectedCategory === category && selectedSubcategory === subcategory) {
      onSelectSubcategory(null);
    } else {
      onSelectCategory(category);
      onSelectSubcategory(subcategory);
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Layers className="w-4 h-4" />
          Categorias
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-380px)]">
          <div className="px-4 pb-4 space-y-1">
            <Button
              variant={selectedCategory === null ? "secondary" : "ghost"}
              className="w-full justify-start gap-2 h-9"
              onClick={() => {
                onSelectCategory(null);
                onSelectSubcategory(null);
              }}
              data-testid="button-all-categories"
            >
              <FolderOpen className="w-4 h-4" />
              <span className="flex-1 text-left">Todos os Produtos</span>
              <Badge variant="outline" className="ml-auto text-xs">
                {products.length}
              </Badge>
            </Button>

            {productCategories.map((category) => {
              const count = categoryCounts[category];
              const isExpanded = expandedCategories.has(category);
              const isSelected = selectedCategory === category && !selectedSubcategory;
              const subcategories = categorySubcategories[category];
              const hasSubcategories = subcategories.length > 0;

              return (
                <div key={category}>
                  <div className="flex items-center">
                    {hasSubcategories && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 mr-1"
                        onClick={() => toggleCategory(category)}
                        data-testid={`button-expand-${category}`}
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-3 h-3" />
                        ) : (
                          <ChevronRight className="w-3 h-3" />
                        )}
                      </Button>
                    )}
                    <Button
                      variant={isSelected ? "secondary" : "ghost"}
                      className={`flex-1 justify-start gap-2 h-9 ${!hasSubcategories ? 'ml-8' : ''}`}
                      onClick={() => handleCategoryClick(category)}
                      data-testid={`button-category-${category}`}
                    >
                      <span className="text-base">{categoryIcons[category]}</span>
                      <span className="flex-1 text-left text-sm">{categoryLabels[category]}</span>
                      <Badge variant="outline" className="text-xs">
                        {count}
                      </Badge>
                    </Button>
                  </div>

                  {hasSubcategories && isExpanded && (
                    <div className="ml-8 mt-1 space-y-0.5">
                      {subcategories.map((sub) => {
                        const subCount = subcategoryCounts[`${category}:${sub}`] || 0;
                        const isSubSelected = selectedCategory === category && selectedSubcategory === sub;

                        return (
                          <Button
                            key={sub}
                            variant={isSubSelected ? "secondary" : "ghost"}
                            className="w-full justify-start gap-2 h-8 text-xs"
                            onClick={() => handleSubcategoryClick(category, sub)}
                            data-testid={`button-subcategory-${category}-${sub}`}
                          >
                            <span className="flex-1 text-left truncate">{sub}</span>
                            {subCount > 0 && (
                              <Badge variant="outline" className="text-xs h-5">
                                {subCount}
                              </Badge>
                            )}
                          </Button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export default function Admin() {
  const { isAuthenticated, logout } = useAuth();
  
  if (!isAuthenticated) {
    return <LoginForm />;
  }
  
  return <AdminDashboard logout={logout} />;
}

function AdminDashboard({ logout }: { logout: () => void }) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<Partial<InsertProduct>>(emptyProduct);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [productImages, setProductImages] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [showNoImage, setShowNoImage] = useState(false);
  const [autofillStatus, setAutofillStatus] = useState<"idle" | "loading" | "success">("idle");
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastAutofillQuery = useRef<string>("");

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertProduct) => apiRequest("POST", "/api/products", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setDialogOpen(false);
      resetForm();
      toast({ title: "Produto criado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao criar produto", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertProduct> }) =>
      apiRequest("PATCH", `/api/products/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setDialogOpen(false);
      resetForm();
      toast({ title: "Produto atualizado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao atualizar produto", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setDeleteConfirmId(null);
      toast({ title: "Produto excluído com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao excluir produto", variant: "destructive" });
    },
  });

  const aiGenerateMutation = useMutation({
    mutationFn: async (productName: string) => {
      const response = await apiRequest("POST", "/api/autofill", { query: productName });
      return response.json();
    },
    onSuccess: (data: any) => {
      setFormData(prev => ({
        ...prev,
        description: data.description || prev.description,
        brand: data.brand || prev.brand,
        model: data.model || prev.model,
        category: data.category || prev.category,
        subcategory: data.subcategory || prev.subcategory,
        condition: data.condition || prev.condition,
        price: data.market_price || prev.price,
      }));
      if (data.images && data.images.length > 0) {
        setProductImages(data.images);
      }
      toast({ title: "Informações geradas com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao gerar informações", variant: "destructive" });
    },
  });

  const autofillMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await apiRequest("POST", "/api/autofill", { query });
      return response.json();
    },
    onSuccess: (data: any) => {
      setFormData(prev => ({
        ...prev,
        description: data.description || prev.description,
        brand: data.brand || prev.brand,
        model: data.model || prev.model,
        category: data.category || prev.category,
        subcategory: data.subcategory || prev.subcategory,
        condition: data.condition || prev.condition,
        price: data.market_price || prev.price,
      }));
      if (data.images && data.images.length > 0) {
        setProductImages(data.images);
      }
      setAutofillStatus("success");
      toast({ 
        title: "Preenchimento automático concluído!",
        description: `${data.brand || ''} ${data.model || ''} - Todos os campos foram preenchidos`
      });
      setTimeout(() => setAutofillStatus("idle"), 3000);
    },
    onError: () => {
      setAutofillStatus("idle");
    },
  });

  const triggerAutofill = useCallback((query: string) => {
    if (query.trim().length < 3) return;
    if (query.trim().toLowerCase() === lastAutofillQuery.current.toLowerCase()) return;
    
    lastAutofillQuery.current = query.trim();
    setAutofillStatus("loading");
    autofillMutation.mutate(query);
  }, [autofillMutation]);

  const handleNameChange = useCallback((value: string) => {
    setFormData(prev => ({ ...prev, name: value }));
    
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    if (value.trim().length >= 3) {
      debounceTimerRef.current = setTimeout(() => {
        triggerAutofill(value);
      }, 800);
    } else {
      setAutofillStatus("idle");
    }
  }, [triggerAutofill]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const resetForm = () => {
    setEditingProduct(null);
    setFormData(emptyProduct);
    setAutofillStatus("idle");
    lastAutofillQuery.current = "";
  };

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    
    return products.filter((p) => {
      const matchesSearch = !searchQuery || 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.model?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = !selectedCategory || p.category === selectedCategory;
      const matchesSubcategory = !selectedSubcategory || p.subcategory === selectedSubcategory;
      const matchesNoImage = !showNoImage || !p.imageUrl || p.imageUrl === '';
      
      return matchesSearch && matchesCategory && matchesSubcategory && matchesNoImage;
    });
  }, [products, searchQuery, selectedCategory, selectedSubcategory, showNoImage]);

  const stats = useMemo(() => ({
    total: products?.length || 0,
    featured: products?.filter((p) => p.featured).length || 0,
    outOfStock: products?.filter((p) => p.stock <= 0).length || 0,
    noImage: products?.filter((p) => !p.imageUrl || p.imageUrl === '').length || 0,
  }), [products]);

  const currentSubcategories = useMemo(() => 
    selectedCategory ? categorySubcategories[selectedCategory] : [],
  [selectedCategory]);

  const handleGenerateWithAI = () => {
    if (formData.name && formData.name.trim().length >= 3) {
      aiGenerateMutation.mutate(formData.name);
    } else {
      toast({ title: "Digite pelo menos 3 caracteres no nome", variant: "destructive" });
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || "",
      price: product.price,
      originalPrice: product.originalPrice,
      category: product.category,
      subcategory: product.subcategory || "",
      brand: product.brand || "",
      model: product.model || "",
      condition: product.condition,
      stock: product.stock,
      imageUrl: product.imageUrl || "",
      imageUrls: product.imageUrls || [],
      featured: product.featured,
    });
    setProductImages(product.imageUrls || []);
    setDialogOpen(true);
  };

  const handleCreate = () => {
    resetForm();
    if (selectedCategory) {
      setFormData(prev => ({ ...prev, category: selectedCategory, subcategory: selectedSubcategory || "" }));
    }
    setProductImages([]);
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.price || formData.price <= 0) {
      toast({ title: "Preencha nome e preço corretamente", variant: "destructive" });
      return;
    }

    const productData: InsertProduct = {
      name: formData.name!,
      description: formData.description,
      price: Number(formData.price),
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
      category: formData.category || "outros",
      subcategory: formData.subcategory,
      brand: formData.brand,
      model: formData.model,
      condition: formData.condition || "seminovo",
      stock: Number(formData.stock) || 1,
      imageUrl: formData.imageUrl,
      imageUrls: productImages,
      featured: formData.featured || false,
      active: formData.active !== false,
    };

    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data: productData });
    } else {
      createMutation.mutate(productData);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Header />

      <main className="flex-1 py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Painel Admin</h1>
              <p className="text-muted-foreground">Gerencie seus produtos</p>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={handleCreate} data-testid="button-add-product">
                <Plus className="w-4 h-4 mr-2" />
                Novo Produto
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  logout();
                  toast({ title: "Logout realizado com sucesso!" });
                }}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-md">
                    <Package className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.total}</p>
                    <p className="text-xs text-muted-foreground">Total</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/10 rounded-md">
                    <Package className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.active}</p>
                    <p className="text-xs text-muted-foreground">Ativos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-500/10 rounded-md">
                    <Package className="w-5 h-5 text-yellow-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.featured}</p>
                    <p className="text-xs text-muted-foreground">Destaques</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-500/10 rounded-md">
                    <Package className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.outOfStock}</p>
                    <p className="text-xs text-muted-foreground">Sem Estoque</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card 
              className={`cursor-pointer transition-all ${showNoImage ? 'ring-2 ring-orange-500' : 'hover:bg-muted/50'}`}
              onClick={() => setShowNoImage(!showNoImage)}
              data-testid="card-no-image-filter"
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-500/10 rounded-md">
                    <ImageOff className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.noImage}</p>
                    <p className="text-xs text-muted-foreground">Sem Imagem</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-6">
            <div className="hidden md:block w-64 flex-shrink-0">
              <CategorySidebar
                products={products || []}
                selectedCategory={selectedCategory}
                selectedSubcategory={selectedSubcategory}
                onSelectCategory={setSelectedCategory}
                onSelectSubcategory={setSelectedSubcategory}
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="mb-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Input
                    type="search"
                    placeholder="Buscar produtos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-10"
                    data-testid="input-admin-search"
                  />
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                </div>

                <div className="md:hidden">
                  <Select
                    value={selectedCategory || "all"}
                    onValueChange={(value) => {
                      setSelectedCategory(value === "all" ? null : value as ProductCategory);
                      setSelectedSubcategory(null);
                    }}
                  >
                    <SelectTrigger className="w-full" data-testid="select-mobile-category">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as Categorias</SelectItem>
                      {productCategories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {categoryIcons[cat]} {categoryLabels[cat]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedCategory && currentSubcategories.length > 0 && (
                  <div className="md:hidden">
                    <Select
                      value={selectedSubcategory || "all"}
                      onValueChange={(value) => setSelectedSubcategory(value === "all" ? null : value)}
                    >
                      <SelectTrigger className="w-full" data-testid="select-mobile-subcategory">
                        <SelectValue placeholder="Subcategoria" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todas as Subcategorias</SelectItem>
                        {currentSubcategories.map((sub) => (
                          <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="flex gap-1 border rounded-md p-1">
                  <Button
                    variant={viewMode === "table" ? "secondary" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setViewMode("table")}
                    data-testid="button-view-table"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === "grid" ? "secondary" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setViewMode("grid")}
                    data-testid="button-view-grid"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {(selectedCategory || selectedSubcategory || showNoImage) && (
                <div className="mb-4 flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-muted-foreground">Filtros:</span>
                  {showNoImage && (
                    <Badge variant="secondary" className="gap-1 bg-orange-500/20 text-orange-600 dark:text-orange-400">
                      <ImageOff className="w-3 h-3" />
                      Sem Imagem
                      <button
                        onClick={() => setShowNoImage(false)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  )}
                  {selectedCategory && (
                    <Badge variant="secondary" className="gap-1">
                      {categoryIcons[selectedCategory]} {categoryLabels[selectedCategory]}
                      <button
                        onClick={() => {
                          setSelectedCategory(null);
                          setSelectedSubcategory(null);
                        }}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  )}
                  {selectedSubcategory && (
                    <Badge variant="outline" className="gap-1">
                      {selectedSubcategory}
                      <button
                        onClick={() => setSelectedSubcategory(null)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  )}
                  <span className="text-sm text-muted-foreground">
                    ({filteredProducts.length} produto{filteredProducts.length !== 1 ? 's' : ''})
                  </span>
                </div>
              )}

              <Card>
                <CardContent className="p-0">
                  {isLoading ? (
                    <div className="p-6 space-y-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-16 w-full" />
                      ))}
                    </div>
                  ) : filteredProducts && filteredProducts.length > 0 ? (
                    viewMode === "table" ? (
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-12"></TableHead>
                              <TableHead>Produto</TableHead>
                              <TableHead>Categoria</TableHead>
                              <TableHead>Preço</TableHead>
                              <TableHead>Estoque</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="w-12"></TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredProducts.map((product) => (
                              <TableRow key={product.id} data-testid={`admin-product-${product.id}`}>
                                <TableCell>
                                  <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center overflow-hidden">
                                    {product.imageUrl ? (
                                      <img
                                        src={product.imageUrl}
                                        alt={product.name}
                                        className="w-full h-full object-contain"
                                      />
                                    ) : (
                                      <Image className="w-4 h-4 text-muted-foreground" />
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <p className="font-medium line-clamp-1">{product.name}</p>
                                    {product.brand && (
                                      <p className="text-xs text-muted-foreground">
                                        {product.brand} {product.model && `- ${product.model}`}
                                      </p>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="space-y-1">
                                    <Badge variant="outline" className="text-xs">
                                      {categoryLabels[product.category]}
                                    </Badge>
                                    {product.subcategory && (
                                      <p className="text-xs text-muted-foreground">{product.subcategory}</p>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <p className="font-medium">{formatPrice(product.price)}</p>
                                    {product.originalPrice && (
                                      <p className="text-xs text-muted-foreground line-through">
                                        {formatPrice(product.originalPrice)}
                                      </p>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant={product.stock > 0 ? "outline" : "destructive"}
                                    className="text-xs"
                                  >
                                    {product.stock}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  <div className="flex gap-1">
                                    {product.featured && (
                                      <Badge className="text-xs">Destaque</Badge>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon">
                                        <MoreHorizontal className="w-4 h-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem onClick={() => handleEdit(product)}>
                                        <Pencil className="w-4 h-4 mr-2" />
                                        Editar
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        className="text-destructive"
                                        onClick={() => setDeleteConfirmId(product.id)}
                                      >
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        Excluir
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
                        {filteredProducts.map((product) => (
                          <div
                            key={product.id}
                            className="group relative bg-muted/50 rounded-lg overflow-hidden border hover:border-primary/50 transition-colors"
                            data-testid={`admin-product-grid-${product.id}`}
                          >
                            <div className="aspect-square bg-background flex items-center justify-center overflow-hidden">
                              {product.imageUrl ? (
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <Image className="w-8 h-8 text-muted-foreground" />
                              )}
                            </div>
                            <div className="p-3">
                              <p className="font-medium text-sm line-clamp-2 mb-1">{product.name}</p>
                              <p className="text-sm font-bold text-primary">{formatPrice(product.price)}</p>
                              <div className="flex items-center gap-1 mt-2">
                                <Badge variant="outline" className="text-xs">
                                  {categoryLabels[product.category]}
                                </Badge>
                              </div>
                            </div>
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                              <Button
                                size="icon"
                                variant="secondary"
                                className="h-8 w-8"
                                onClick={() => handleEdit(product)}
                              >
                                <Pencil className="w-3 h-3" />
                              </Button>
                              <Button
                                size="icon"
                                variant="destructive"
                                className="h-8 w-8"
                                onClick={() => setDeleteConfirmId(product.id)}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                    <div className="p-12 text-center">
                      <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-semibold mb-2">Nenhum produto encontrado</h3>
                      <p className="text-muted-foreground mb-4">
                        {searchQuery || selectedCategory 
                          ? "Tente outra busca ou remova os filtros" 
                          : "Adicione seu primeiro produto"}
                      </p>
                      <Button onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-2" />
                        Novo Produto
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Editar Produto" : "Novo Produto"}
            </DialogTitle>
            <DialogDescription>
              {editingProduct 
                ? "Altere as informações do produto abaixo" 
                : "Preencha as informações do novo produto"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="name">Nome do Produto *</Label>
                  {autofillStatus === "loading" && (
                    <Badge variant="secondary" className="animate-pulse">
                      <Wand2 className="w-3 h-3 mr-1 animate-spin" />
                      Buscando...
                    </Badge>
                  )}
                  {autofillStatus === "success" && (
                    <Badge variant="default" className="bg-green-500">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Preenchido!
                    </Badge>
                  )}
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="Ex: RX 5700 XT 8GB, PlayStation 4, iPhone 13..."
                      required
                      className={autofillStatus === "loading" ? "pr-8 border-primary/50" : ""}
                      data-testid="input-product-name"
                    />
                    {autofillStatus === "loading" && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                      </div>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleGenerateWithAI}
                    disabled={aiGenerateMutation.isPending || autofillMutation.isPending || !formData.name || formData.name.trim().length < 3}
                    data-testid="button-generate-ai"
                    title="Forçar busca com IA"
                  >
                    {aiGenerateMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span className="ml-2 hidden sm:inline">IA</span>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  <Wand2 className="w-3 h-3 inline mr-1" />
                  Digite o nome do produto e aguarde - o preenchimento automático será ativado em 0.8s
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Categoria *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value as any, subcategory: "" })}
                >
                  <SelectTrigger data-testid="select-product-category">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {productCategories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {categoryIcons[cat]} {categoryLabels[cat]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subcategory">Subcategoria</Label>
                <Select
                  value={formData.subcategory || "none"}
                  onValueChange={(value) => setFormData({ ...formData, subcategory: value === "none" ? "" : value })}
                >
                  <SelectTrigger data-testid="select-product-subcategory">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhuma</SelectItem>
                    {formData.category && categorySubcategories[formData.category as ProductCategory]?.map((sub) => (
                      <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="condition">Condição</Label>
                <Select
                  value={formData.condition}
                  onValueChange={(value) => setFormData({ ...formData, condition: value as any })}
                >
                  <SelectTrigger data-testid="select-product-condition">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="novo">Novo</SelectItem>
                    <SelectItem value="seminovo">Seminovo</SelectItem>
                    <SelectItem value="usado">Usado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand">Marca</Label>
                <Input
                  id="brand"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  placeholder="Ex: Sony, Microsoft..."
                  data-testid="input-product-brand"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="model">Modelo</Label>
                <Input
                  id="model"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  placeholder="Ex: CUH-1001A"
                  data-testid="input-product-model"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Preço *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                  required
                  data-testid="input-product-price"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="originalPrice">Preço Original (opcional)</Label>
                <Input
                  id="originalPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.originalPrice || ""}
                  onChange={(e) => setFormData({ ...formData, originalPrice: parseFloat(e.target.value) || undefined })}
                  placeholder="Para mostrar desconto"
                  data-testid="input-product-original-price"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stock">Estoque</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                  data-testid="input-product-stock"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <AIImageSearch
                  productName={formData.name || ""}
                  currentImage={formData.imageUrl}
                  onImageSelect={(url) => setFormData({ ...formData, imageUrl: url })}
                  productId={editingProduct?.id}
                  autoSearch={!editingProduct && !!formData.name && formData.name.length > 5}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="imageUrl">URL da Imagem (manual)</Label>
                <Input
                  id="imageUrl"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="https://... ou será preenchido automaticamente"
                  data-testid="input-product-image"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descrição do produto..."
                  rows={3}
                  data-testid="input-product-description"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>Galeria de Imagens Adicionais</Label>
                <ImageUpload 
                  images={productImages} 
                  onImagesChange={setProductImages}
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
                <div>
                  <Label htmlFor="featured">Produto em Destaque</Label>
                  <p className="text-xs text-muted-foreground">Exibir na página inicial</p>
                </div>
                <Switch
                  id="featured"
                  checked={formData.featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                  data-testid="switch-product-featured"
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-save-product"
              >
                <Save className="w-4 h-4 mr-2" />
                {createMutation.isPending || updateMutation.isPending
                  ? "Salvando..."
                  : "Salvar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end pt-4">
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && deleteMutation.mutate(deleteConfirmId)}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "Excluindo..." : "Excluir"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}

import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  Package,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Filter,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/contexts/CartContext";
import {
  type Product,
  productCategories,
  categoryLabels,
  categorySubcategories,
  type ProductCategory,
} from "@shared/schema";

// Function to detect subcategory from product name
function detectSubcategory(product: Product): string | null {
  const name = product.name.toLowerCase();
  const category = product.category;

  // Videogames detection
  if (category === "videogames") {
    if (/ps5|playstation 5/i.test(name)) return "PlayStation 5";
    if (/ps4|playstation 4/i.test(name)) return "PlayStation 4";
    if (/ps3|playstation 3/i.test(name)) return "PlayStation 3";
    if (/ps2|playstation 2/i.test(name)) return "PlayStation 2";
    if (/xbox series/i.test(name)) return "Xbox Series X/S";
    if (/xbox one/i.test(name)) return "Xbox One";
    if (/xbox 360/i.test(name)) return "Xbox 360";
    if (/nintendo switch|switch/i.test(name)) return "Nintendo Switch";
    if (/nintendo 3ds|3ds/i.test(name)) return "Nintendo 3DS";
    if (/jogo.*ps5|ps5.*jogo/i.test(name)) return "Jogos PS5";
    if (/jogo.*ps4|ps4.*jogo/i.test(name)) return "Jogos PS4";
    if (/jogo.*ps3|ps3.*jogo/i.test(name)) return "Jogos PS3";
    if (/jogo.*xbox|xbox.*jogo/i.test(name)) return "Jogos Xbox";
    if (/jogo.*nintendo|nintendo.*jogo/i.test(name)) return "Jogos Nintendo";
    if (/cadeira|headset|suporte|cabo.*console/i.test(name))
      return "Acessórios Console";
  }

  // Controles detection
  if (category === "controles") {
    if (/ps5|dualsense/i.test(name)) return "Controle PS5";
    if (/ps4|dualshock 4/i.test(name)) return "Controle PS4";
    if (/ps3|dualshock 3/i.test(name)) return "Controle PS3";
    if (/ps2/i.test(name)) return "Controle PS2";
    if (/xbox series/i.test(name)) return "Controle Xbox Series";
    if (/xbox one/i.test(name)) return "Controle Xbox One";
    if (/xbox 360/i.test(name)) return "Controle Xbox 360";
    if (/nintendo|joy-?con/i.test(name)) return "Controle Nintendo";
    if (/pc|usb/i.test(name)) return "Controle PC";
    if (/volante/i.test(name)) return "Volantes";
    if (/joystick/i.test(name)) return "Joysticks";
    return "Controle Genérico";
  }

  // Notebooks detection
  if (category === "notebooks") {
    if (/gamer|gaming/i.test(name)) return "Notebook Gamer";
    if (/macbook|apple/i.test(name)) return "MacBook";
    if (/chromebook/i.test(name)) return "Chromebook";
    if (/ultrabook|ultra.*slim/i.test(name)) return "Ultrabook";
    if (/empresarial|corporativo|business/i.test(name))
      return "Notebook Empresarial";
    return "Notebook Básico";
  }

  // PCs detection
  if (category === "pcs") {
    if (/gamer|gaming/i.test(name)) return "PC Gamer";
    if (/all.in.one|aio/i.test(name)) return "All-in-One";
    if (/mini.*pc|nuc/i.test(name)) return "Mini PC";
    if (/workstation/i.test(name)) return "Workstation";
    if (/escritório|office/i.test(name)) return "PC Escritório";
    return "PC Básico";
  }

  // Peças detection
  if (category === "pecas") {
    if (/processador|cpu|ryzen|intel.*core|i[357]|i9/i.test(name))
      return "Processadores";
    if (/placa.*video|gpu|rtx|gtx|rx\s?\d|radeon|geforce/i.test(name))
      return "Placas de Vídeo";
    if (/memória|memoria|ram|ddr/i.test(name)) return "Memória RAM";
    if (/ssd|hd|nvme|disco|armazenamento/i.test(name)) return "SSD / HD";
    if (/placa.*mãe|placa.*mae|motherboard|x99|b450|z690/i.test(name))
      return "Placas-Mãe";
    if (/fonte|psu|power.*supply/i.test(name)) return "Fontes";
    if (/gabinete|case|torre/i.test(name)) return "Gabinetes";
    if (/cooler|ventoinha|fan|refrigera/i.test(name)) return "Coolers";
    if (/placa.*rede|ethernet|wifi.*adapter/i.test(name))
      return "Placas de Rede";
    if (/placa.*som|sound.*card/i.test(name)) return "Placas de Som";
  }

  // Impressoras detection
  if (category === "impressoras") {
    if (/jato.*tinta|inkjet/i.test(name)) return "Impressora Jato de Tinta";
    if (/laser/i.test(name)) return "Impressora Laser";
    if (/multifuncional/i.test(name)) return "Multifuncional";
    if (/térmica|termica|thermal/i.test(name)) return "Impressora Térmica";
    if (/cartucho/i.test(name)) return "Cartuchos";
    if (/toner/i.test(name)) return "Toners";
    if (/papel/i.test(name)) return "Papel";
  }

  // Celulares detection
  if (category === "celulares") {
    if (/iphone/i.test(name)) return "iPhone";
    if (/samsung|galaxy/i.test(name)) return "Samsung Galaxy";
    if (/motorola|moto\s?[gez]/i.test(name)) return "Motorola";
    if (/xiaomi|redmi|poco/i.test(name)) return "Xiaomi";
    if (/realme/i.test(name)) return "Realme";
    if (/capa|película|pelicula|case/i.test(name)) return "Capas e Películas";
    if (/suporte/i.test(name)) return "Suportes";
    return "Outros Smartphones";
  }

  // Tablets detection
  if (category === "tablets") {
    if (/ipad/i.test(name)) return "iPad";
    if (/samsung.*tab|galaxy.*tab/i.test(name)) return "Samsung Galaxy Tab";
    if (/windows.*tablet|surface/i.test(name)) return "Tablets Windows";
    if (/capa.*tablet/i.test(name)) return "Capas Tablet";
    if (/caneta|stylus/i.test(name)) return "Canetas Stylus";
    return "Tablets Android";
  }

  // Acessórios detection
  if (category === "acessorios") {
    if (/cabo/i.test(name)) return "Cabos";
    if (/carregador|charger/i.test(name)) return "Carregadores";
    if (/fone|headphone|earphone|headset/i.test(name)) return "Fones de Ouvido";
    if (/caixa.*som|speaker|alto.?falante/i.test(name)) return "Caixas de Som";
    if (/mouse/i.test(name)) return "Mouses";
    if (/teclado|keyboard/i.test(name)) return "Teclados";
    if (/webcam|camera.*web/i.test(name)) return "Webcams";
    if (/microfone|mic/i.test(name)) return "Microfones";
    if (/hub|adaptador.*usb/i.test(name)) return "Hubs USB";
    if (/adaptador/i.test(name)) return "Adaptadores";
    if (/pilha|bateria|battery/i.test(name)) return "Pilhas e Baterias";
    if (/suporte/i.test(name)) return "Suportes";
    if (/mousepad/i.test(name)) return "Mousepads";
  }

  // Outros detection
  if (category === "outros") {
    if (/eletr[oô]nico/i.test(name)) return "Eletrônicos";
    if (/escritório|office/i.test(name)) return "Escritório";
    if (/casa|home/i.test(name)) return "Casa";
    return "Outros";
  }

  return null;
}

const ITEMS_PER_PAGE = 12;

const sortOptions = [
  { value: "name_asc", label: "Nome A-Z" },
  { value: "name_desc", label: "Nome Z-A" },
  { value: "price_asc", label: "Menor Preço" },
  { value: "price_desc", label: "Maior Preço" },
  { value: "newest", label: "Mais Recentes" },
];

export default function Products() {
  const [location] = useLocation();
  const { setProducts } = useCart();

  // State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<
    ProductCategory[]
  >([]);
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>(
    [],
  );
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [sortBy, setSortBy] = useState("name_asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  // Read URL params for initial filter state
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const categoryParam = searchParams.get("category");
    const searchParam = searchParams.get("search");

    if (
      categoryParam &&
      productCategories.includes(categoryParam as ProductCategory)
    ) {
      setSelectedCategories([categoryParam as ProductCategory]);
      setExpandedCategories([categoryParam]);
    }

    if (searchParam) {
      setSearchQuery(searchParam);
    }
  }, [location]);

  const {
    data: products,
    isLoading,
    isFetching,
    error,
    isError,
  } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    queryFn: async () => {
      const res = await fetch("/api/products");

      if (!res.ok) {
        throw new Error("DB_DOWN");
      }

      const data = await res.json();

      // Neon cold start: força retry se vier vazio
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("EMPTY_COLD_START");
      }

      return data as Product[];
    },
    retry: 5,
    retryDelay: (attempt) => Math.min(1500 * attempt, 8000),
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  // Produtos seguros - nunca undefined
  const safeProducts = products ?? [];

  useEffect(() => {
    if (safeProducts.length > 0) {
      setProducts(safeProducts);
    }
  }, [safeProducts, setProducts]);

  // Calculate min and max prices from products
  const { minPrice, maxPrice } = useMemo(() => {
    if (safeProducts.length === 0)
      return { minPrice: 0, maxPrice: 10000 };
    const prices = safeProducts.map((p) => p.price);
    return {
      minPrice: Math.floor(Math.min(...prices)),
      maxPrice: Math.ceil(Math.max(...prices)),
    };
  }, [safeProducts]);

  // Initialize price range with actual min/max
  useEffect(() => {
    if (safeProducts.length > 0) {
      setPriceRange([minPrice, maxPrice]);
    }
  }, [minPrice, maxPrice, safeProducts]);

  // Get available subcategories based on selected categories
  const availableSubcategories = useMemo(() => {
    if (selectedCategories.length === 0) {
      // Return all subcategories grouped by category
      return productCategories.reduce(
        (acc, cat) => {
          acc[cat] = categorySubcategories[cat];
          return acc;
        },
        {} as Record<ProductCategory, string[]>,
      );
    }
    return selectedCategories.reduce(
      (acc, cat) => {
        acc[cat] = categorySubcategories[cat];
        return acc;
      },
      {} as Record<ProductCategory, string[]>,
    );
  }, [selectedCategories]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    if (safeProducts.length === 0) return [];

    let result = [...safeProducts];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query) ||
          p.brand?.toLowerCase().includes(query) ||
          p.model?.toLowerCase().includes(query),
      );
    }

    // Category filter
    if (selectedCategories.length > 0) {
      result = result.filter((p) => selectedCategories.includes(p.category));
    }

    // Subcategory filter - use detected subcategory if product doesn't have one
    if (selectedSubcategories.length > 0) {
      result = result.filter((p) => {
        const productSubcategory = p.subcategory || detectSubcategory(p);
        return (
          productSubcategory &&
          selectedSubcategories.includes(productSubcategory)
        );
      });
    }

    // Price range filter
    result = result.filter(
      (p) => p.price >= priceRange[0] && p.price <= priceRange[1],
    );

    // Only show products with stock
    result = result.filter((p) => p.stock >= 0);

    return result;
  }, [
    safeProducts,
    searchQuery,
    selectedCategories,
    selectedSubcategories,
    priceRange,
  ]);

  // Sort products separately to avoid expensive re-filtering
  const sortedProducts = useMemo(() => {
    let result = [...filteredProducts];
    // Sort
    switch (sortBy) {
      case "name_asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name_desc":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "price_asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        result.reverse();
        break;
    }
    return result;
  }, [filteredProducts, sortBy]);

  // Pagination
  const totalPages = Math.ceil(sortedProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = sortedProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    selectedCategories,
    selectedSubcategories,
    priceRange,
    sortBy,
  ]);

  const handleCategoryToggle = (category: ProductCategory) => {
    setSelectedCategories((prev) => {
      const newCategories = prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category];

      // Clear subcategories that belong to unchecked categories
      if (prev.includes(category)) {
        const subs = categorySubcategories[category];
        setSelectedSubcategories((prevSubs) =>
          prevSubs.filter((s) => !subs.includes(s)),
        );
      }

      return newCategories;
    });
  };

  const handleSubcategoryToggle = (subcategory: string) => {
    setSelectedSubcategories((prev) =>
      prev.includes(subcategory)
        ? prev.filter((s) => s !== subcategory)
        : [...prev, subcategory],
    );
  };

  const toggleCategoryExpand = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category],
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setSelectedSubcategories([]);
    setPriceRange([minPrice, maxPrice]);
    setSortBy("name_asc");
    setExpandedCategories([]);
  };

  const hasActiveFilters =
    searchQuery ||
    selectedCategories.length > 0 ||
    selectedSubcategories.length > 0 ||
    priceRange[0] > minPrice ||
    priceRange[1] < maxPrice;

  const activeFiltersCount =
    selectedCategories.length +
    selectedSubcategories.length +
    (priceRange[0] > minPrice || priceRange[1] < maxPrice ? 1 : 0);

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Price Range */}
      <div>
        <h4 className="font-semibold mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-primary rounded-full" />
          Faixa de Preço
        </h4>
        <div className="px-2">
          <Slider
            value={priceRange}
            onValueChange={(value) => setPriceRange(value as [number, number])}
            min={minPrice}
            max={maxPrice}
            step={10}
            className="mb-4"
            data-testid="slider-price-range"
          />
          <div className="flex items-center justify-between text-sm">
            <div className="bg-muted px-3 py-1.5 rounded-md">
              <span className="text-muted-foreground text-xs">Min</span>
              <p className="font-medium">{formatPrice(priceRange[0])}</p>
            </div>
            <div className="h-px flex-1 bg-border mx-2" />
            <div className="bg-muted px-3 py-1.5 rounded-md text-right">
              <span className="text-muted-foreground text-xs">Max</span>
              <p className="font-medium">{formatPrice(priceRange[1])}</p>
            </div>
          </div>
        </div>
      </div>

      <Separator />

      {/* Categories with Subcategories */}
      <div>
        <h4 className="font-semibold mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-primary rounded-full" />
          Categorias
        </h4>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-2">
            {productCategories.map((category) => {
              const subcategories = categorySubcategories[category];
              const isExpanded = expandedCategories.includes(category);
              const isSelected = selectedCategories.includes(category);
              const selectedSubsInCategory = selectedSubcategories.filter((s) =>
                subcategories.includes(s),
              ).length;

              return (
                <div key={category} className="rounded-md border bg-card/50">
                  <div className="flex items-center">
                    <div className="flex items-center flex-1 p-3">
                      <Checkbox
                        id={`cat-${category}`}
                        checked={isSelected}
                        onCheckedChange={() => handleCategoryToggle(category)}
                        data-testid={`checkbox-category-${category}`}
                      />
                      <Label
                        htmlFor={`cat-${category}`}
                        className="flex-1 text-sm font-medium cursor-pointer ml-3"
                      >
                        {categoryLabels[category]}
                        {selectedSubsInCategory > 0 && (
                          <Badge variant="secondary" className="ml-2 h-5">
                            {selectedSubsInCategory}
                          </Badge>
                        )}
                      </Label>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-full px-3"
                      onClick={() => toggleCategoryExpand(category)}
                      data-testid={`button-expand-${category}`}
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-3 pb-3 pt-1 space-y-1 border-t bg-muted/30">
                          {subcategories.map((sub) => (
                            <div
                              key={sub}
                              className="flex items-center space-x-2 py-1.5 px-2 rounded-md hover:bg-muted/50 transition-colors"
                            >
                              <Checkbox
                                id={`sub-${sub}`}
                                checked={selectedSubcategories.includes(sub)}
                                onCheckedChange={() =>
                                  handleSubcategoryToggle(sub)
                                }
                                data-testid={`checkbox-subcategory-${sub.replace(/\s+/g, "-").toLowerCase()}`}
                              />
                              <Label
                                htmlFor={`sub-${sub}`}
                                className="text-sm cursor-pointer flex-1"
                              >
                                {sub}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      {hasActiveFilters && (
        <>
          <Separator />
          <Button
            variant="outline"
            className="w-full gap-2"
            onClick={clearFilters}
            data-testid="button-clear-filters"
          >
            <RotateCcw className="w-4 h-4" />
            Limpar Todos os Filtros
          </Button>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header onSearch={setSearchQuery} searchQuery={searchQuery} />

      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Produtos</h1>
              <p className="text-muted-foreground">
                {filteredProducts.length} produto(s) encontrado(s)
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {/* Mobile Search */}
              <div className="relative flex-1 md:hidden">
                <Input
                  type="search"
                  placeholder="Buscar..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                  data-testid="input-search-products"
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              </div>

              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40" data-testid="select-sort">
                  <SelectValue placeholder="Ordenar" />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Mobile Filter Button */}
              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="lg:hidden gap-2"
                    data-testid="button-filters-mobile"
                  >
                    <Filter className="w-4 h-4" />
                    Filtros
                    {activeFiltersCount > 0 && (
                      <Badge className="ml-1 h-5 w-5 p-0 flex items-center justify-center">
                        {activeFiltersCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[340px] sm:w-[400px]">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                      <Filter className="w-5 h-5" />
                      Filtros
                    </SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterContent />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* Active Filters */}
          {hasActiveFilters && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-muted/50 rounded-md"
            >
              <span className="text-sm font-medium text-muted-foreground">
                Filtros ativos:
              </span>

              {searchQuery && (
                <Badge variant="secondary" className="gap-1 pr-1">
                  Busca: "{searchQuery}"
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4 ml-1 hover:bg-destructive/20"
                    onClick={() => setSearchQuery("")}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              )}

              {(priceRange[0] > minPrice || priceRange[1] < maxPrice) && (
                <Badge variant="secondary" className="gap-1 pr-1">
                  Preço: {formatPrice(priceRange[0])} -{" "}
                  {formatPrice(priceRange[1])}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4 ml-1 hover:bg-destructive/20"
                    onClick={() => setPriceRange([minPrice, maxPrice])}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              )}

              {selectedCategories.map((cat) => (
                <Badge key={cat} variant="secondary" className="gap-1 pr-1">
                  {categoryLabels[cat]}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4 ml-1 hover:bg-destructive/20"
                    onClick={() => handleCategoryToggle(cat)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              ))}

              {selectedSubcategories.map((sub) => (
                <Badge key={sub} variant="outline" className="gap-1 pr-1">
                  {sub}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4 ml-1 hover:bg-destructive/20"
                    onClick={() => handleSubcategoryToggle(sub)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              ))}

              <Button
                variant="ghost"
                size="sm"
                className="ml-auto text-destructive hover:text-destructive"
                onClick={clearFilters}
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                Limpar
              </Button>
            </motion.div>
          )}

          <div className="flex gap-8">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-72 flex-shrink-0">
              <div className="sticky top-24 bg-card p-5 rounded-md border shadow-sm">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  Filtros
                  {activeFiltersCount > 0 && (
                    <Badge className="ml-auto">{activeFiltersCount}</Badge>
                  )}
                </h3>
                <FilterContent />
              </div>
            </aside>

            {/* Product Grid */}
            <div className="flex-1">
              {/* Estado de erro */}
              {isError && !isFetching ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-16"
                >
                  <Package className="w-16 h-16 mx-auto text-destructive mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    Erro ao carregar produtos
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {error?.message === "EMPTY_COLD_START"
                      ? "Aguarde, estamos preparando os produtos..."
                      : "Não foi possível conectar ao servidor. Tente novamente."}
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => window.location.reload()}
                    className="gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Tentar Novamente
                  </Button>
                </motion.div>
              ) : isLoading || (isFetching && safeProducts.length === 0) ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="space-y-3">
                      <Skeleton className="aspect-square rounded-md" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  ))}
                </div>
              ) : paginatedProducts.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {paginatedProducts.map((product, index) => (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <ProductCard product={product} />
                      </motion.div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-8">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() =>
                          setCurrentPage((p) => Math.max(1, p - 1))
                        }
                        disabled={currentPage === 1}
                        data-testid="button-prev-page"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>

                      <div className="flex items-center gap-1">
                        {Array.from(
                          { length: Math.min(5, totalPages) },
                          (_, i) => {
                            let pageNum;
                            if (totalPages <= 5) {
                              pageNum = i + 1;
                            } else if (currentPage <= 3) {
                              pageNum = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                              pageNum = totalPages - 4 + i;
                            } else {
                              pageNum = currentPage - 2 + i;
                            }
                            return (
                              <Button
                                key={pageNum}
                                variant={
                                  currentPage === pageNum
                                    ? "default"
                                    : "outline"
                                }
                                size="sm"
                                onClick={() => setCurrentPage(pageNum)}
                                data-testid={`button-page-${pageNum}`}
                              >
                                {pageNum}
                              </Button>
                            );
                          },
                        )}
                      </div>

                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() =>
                          setCurrentPage((p) => Math.min(totalPages, p + 1))
                        }
                        disabled={currentPage === totalPages}
                        data-testid="button-next-page"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-16"
                >
                  <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    Nenhum produto encontrado
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Tente ajustar os filtros ou fazer uma nova busca
                  </p>
                  {hasActiveFilters && (
                    <Button
                      variant="outline"
                      onClick={clearFilters}
                      className="gap-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Limpar Filtros
                    </Button>
                  )}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

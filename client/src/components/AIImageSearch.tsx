import { useState, useEffect, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { 
  Search, 
  Loader2, 
  Check, 
  X, 
  ExternalLink,
  Sparkles,
  Upload,
  Image as ImageIcon,
  ZoomIn
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ImageResult {
  id: string;
  thumbnail: string;
  original: string;
  title: string;
  source: string;
  width?: number;
  height?: number;
}

interface AIImageSearchProps {
  productName: string;
  currentImage?: string;
  onImageSelect: (imageUrl: string) => void;
  productId?: string;
  autoSearch?: boolean;
}

export default function AIImageSearch({
  productName,
  currentImage,
  onImageSelect,
  productId,
  autoSearch = false,
}: AIImageSearchProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState(productName);
  const [images, setImages] = useState<ImageResult[]>([]);
  const [selectedImage, setSelectedImage] = useState<ImageResult | null>(null);
  const [previewImage, setPreviewImage] = useState<ImageResult | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const searchMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await apiRequest("POST", "/api/admin/image-search", { query, limit: 12 });
      return response.json();
    },
    onSuccess: (data) => {
      setImages(data.images || []);
      setHasSearched(true);
      if (data.images?.length === 0) {
        toast({ title: "Nenhuma imagem encontrada", description: "Tente outro termo de busca" });
      }
    },
    onError: (error: any) => {
      if (error?.message?.includes("501")) {
        toast({ 
          title: "API não configurada", 
          description: "Configure a chave SERPAPI_KEY para usar busca por IA",
          variant: "destructive" 
        });
      } else {
        toast({ title: "Erro ao buscar imagens", variant: "destructive" });
      }
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async ({ imageUrl, productName }: { imageUrl: string; productName: string }) => {
      const response = await apiRequest("POST", "/api/admin/image-download", {
        imageUrl,
        productName,
        productId,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.path) {
        onImageSelect(data.path);
        setSelectedImage(null);
        toast({ title: "Imagem salva com sucesso!" });
      }
    },
    onError: () => {
      toast({ title: "Erro ao salvar imagem", variant: "destructive" });
    },
  });

  const handleSearch = useCallback(() => {
    if (searchQuery.trim()) {
      searchMutation.mutate(searchQuery.trim());
    }
  }, [searchQuery, searchMutation]);

  useEffect(() => {
    if (autoSearch && productName && productName.length > 3 && !hasSearched) {
      const timer = setTimeout(() => {
        setSearchQuery(productName);
        searchMutation.mutate(productName);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [autoSearch, productName, hasSearched]);

  const handleConfirmSelection = () => {
    if (selectedImage) {
      downloadMutation.mutate({
        imageUrl: selectedImage.original,
        productName: productName || searchQuery,
      });
    }
  };

  const handleSelectFromUrl = () => {
    if (selectedImage) {
      onImageSelect(selectedImage.original);
      setSelectedImage(null);
      toast({ title: "URL da imagem aplicada!" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-5 h-5 text-primary" />
        <Label className="font-semibold">Busca de Imagem por IA</Label>
      </div>

      {currentImage && (
        <div className="flex items-start gap-4 p-3 bg-muted/50 rounded-lg">
          <div className="w-20 h-20 bg-background rounded-md overflow-hidden flex-shrink-0 border">
            <img
              src={currentImage}
              alt="Imagem atual"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">Imagem Atual</p>
            <p className="text-xs text-muted-foreground truncate">{currentImage}</p>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Digite o nome do produto para buscar..."
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            data-testid="input-ai-image-search"
          />
        </div>
        <Button
          type="button"
          onClick={handleSearch}
          disabled={searchMutation.isPending || !searchQuery.trim()}
          data-testid="button-ai-search"
        >
          {searchMutation.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Search className="w-4 h-4 mr-2" />
              Buscar
            </>
          )}
        </Button>
      </div>

      {searchMutation.isPending && (
        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-lg" />
          ))}
        </div>
      )}

      {!searchMutation.isPending && images.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {images.length} imagens encontradas
            </p>
            {selectedImage && (
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleSelectFromUrl}
                  data-testid="button-use-url"
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Usar URL
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleConfirmSelection}
                  disabled={downloadMutation.isPending}
                  data-testid="button-download-image"
                >
                  {downloadMutation.isPending ? (
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                  ) : (
                    <Check className="w-3 h-3 mr-1" />
                  )}
                  Salvar Imagem
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 md:grid-cols-4 gap-3 max-h-[400px] overflow-y-auto p-1">
            {images.map((image) => (
              <Card
                key={image.id}
                className={`cursor-pointer transition-all hover:ring-2 hover:ring-primary/50 overflow-hidden ${
                  selectedImage?.id === image.id ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => setSelectedImage(image)}
                data-testid={`image-result-${image.id}`}
              >
                <CardContent className="p-0 relative group">
                  <div className="aspect-square bg-muted overflow-hidden">
                    <img
                      src={image.thumbnail}
                      alt={image.title}
                      className="w-full h-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  
                  <button
                    type="button"
                    className="absolute top-1 right-1 p-1.5 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewImage(image);
                    }}
                    data-testid={`button-zoom-${image.id}`}
                  >
                    <ZoomIn className="w-3 h-3 text-white" />
                  </button>

                  {selectedImage?.id === image.id && (
                    <div className="absolute top-1 left-1 p-1 bg-primary rounded-full">
                      <Check className="w-3 h-3 text-primary-foreground" />
                    </div>
                  )}

                  <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-gradient-to-t from-black/80 to-transparent">
                    <p className="text-[10px] text-white truncate">{image.source}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {!searchMutation.isPending && hasSearched && images.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>Nenhuma imagem encontrada</p>
          <p className="text-sm">Tente outro termo de busca</p>
        </div>
      )}

      {!hasSearched && !searchMutation.isPending && (
        <div className="text-center py-6 text-muted-foreground border-2 border-dashed rounded-lg">
          <Sparkles className="w-10 h-10 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Digite o nome do produto e clique em Buscar</p>
          <p className="text-xs mt-1">A IA irá encontrar imagens reais da web</p>
        </div>
      )}

      <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
        <DialogContent className="max-w-3xl" data-testid="dialog-image-preview">
          <DialogHeader>
            <DialogTitle className="truncate pr-8">{previewImage?.title}</DialogTitle>
            <DialogDescription>
              Visualização em tamanho completo da imagem selecionada
            </DialogDescription>
          </DialogHeader>
          {previewImage && (
            <div className="space-y-4">
              <div className="bg-muted rounded-lg overflow-hidden flex items-center justify-center min-h-[300px]">
                <img
                  src={previewImage.original}
                  alt={previewImage.title}
                  className="max-w-full max-h-[60vh] object-contain"
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{previewImage.source}</Badge>
                  {previewImage.width && previewImage.height && (
                    <Badge variant="secondary">
                      {previewImage.width} x {previewImage.height}
                    </Badge>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSelectedImage(previewImage);
                      setPreviewImage(null);
                    }}
                    data-testid="button-select-preview"
                  >
                    Selecionar
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setSelectedImage(previewImage);
                      setPreviewImage(null);
                      downloadMutation.mutate({
                        imageUrl: previewImage.original,
                        productName: productName || searchQuery,
                      });
                    }}
                    disabled={downloadMutation.isPending}
                    data-testid="button-save-preview"
                  >
                    {downloadMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4 mr-2" />
                    )}
                    Salvar Imagem
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

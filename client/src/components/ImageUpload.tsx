import { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon, Wand2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface ImageUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
}

export default function ImageUpload({ images, onImagesChange }: ImageUploadProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingIndex, setProcessingIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files) return;

    setIsProcessing(true);
    try {
      const newImages: string[] = [];
      for (const file of Array.from(files)) {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            resolve(event.target?.result as string);
          };
          reader.readAsDataURL(file);
        });
        newImages.push(dataUrl);
      }
      onImagesChange([...images, ...newImages]);
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeBackground = async (index: number) => {
    setProcessingIndex(index);
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      
      const imageUrl = images[index];
      
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      
      const resultBlob = await removeBackground(blob, {
        progress: (key, current, total) => {
          console.log(`Processing ${key}: ${current}/${total}`);
        },
      });
      
      const reader = new FileReader();
      const newDataUrl = await new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(resultBlob);
      });
      
      const newImages = [...images];
      newImages[index] = newDataUrl;
      onImagesChange(newImages);
      
      toast({ title: "Fundo removido com sucesso!" });
    } catch (error) {
      console.error("Error removing background:", error);
      toast({ 
        title: "Erro ao remover fundo", 
        description: "Tente novamente ou use outra imagem",
        variant: "destructive" 
      });
    } finally {
      setProcessingIndex(null);
    }
  };

  const removeImage = (index: number) => {
    onImagesChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
          data-testid="input-image-upload"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="w-full"
          data-testid="button-add-images"
        >
          <Upload className="w-4 h-4 mr-2" />
          {isProcessing ? "Carregando..." : "Adicionar Imagens"}
        </Button>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {images.map((img, idx) => (
            <div key={idx} className="relative group">
              <Card className="overflow-hidden aspect-square bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjZGRkIi8+PHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNkZGQiLz48L3N2Zz4=')]">
                <img
                  src={img}
                  alt={`Imagem ${idx + 1}`}
                  className="w-full h-full object-contain"
                />
                {processingIndex === idx && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                  </div>
                )}
              </Card>
              <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => removeBackground(idx)}
                  disabled={processingIndex !== null}
                  title="Remover fundo"
                  data-testid={`button-remove-bg-${idx}`}
                >
                  <Wand2 className="w-3 h-3" />
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => removeImage(idx)}
                  disabled={processingIndex !== null}
                  data-testid={`button-delete-image-${idx}`}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
              <span className="absolute bottom-1 left-1 text-xs bg-black/60 text-white px-1.5 py-0.5 rounded">
                #{idx + 1}
              </span>
            </div>
          ))}
        </div>
      )}

      {images.length === 0 && (
        <div className="border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground">
          <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Nenhuma imagem adicionada</p>
          <p className="text-xs mt-1">Clique na varinha para remover o fundo</p>
        </div>
      )}
    </div>
  );
}

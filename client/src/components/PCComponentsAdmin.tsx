import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Settings, Plus, Pencil, Trash2, X, Check, Upload, LogOut, 
  Cpu, CircuitBoard, MemoryStick, HardDrive, MonitorPlay, Zap, Box, Monitor,
  Database, AlertTriangle, Search, Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { PCComponent, InsertPCComponent } from "@shared/schema";
import { pcComponents as localComponents } from "@/lib/pcComponents";

const getAuthToken = () => sessionStorage.getItem("pcAdminAuth") || "";

const authFetch = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(url, { ...options, headers });
};

const componentTypes = [
  { value: "cpu", label: "Processador", icon: Cpu },
  { value: "motherboard", label: "Placa-Mãe", icon: CircuitBoard },
  { value: "ram", label: "Memória RAM", icon: MemoryStick },
  { value: "storage", label: "Armazenamento", icon: HardDrive },
  { value: "gpu", label: "Placa de Vídeo", icon: MonitorPlay },
  { value: "psu", label: "Fonte", icon: Zap },
  { value: "case", label: "Gabinete", icon: Box },
  { value: "os", label: "Sistema Operacional", icon: Monitor },
];

const platforms = [
  { value: "intel", label: "Intel" },
  { value: "amd", label: "AMD" },
  { value: "xeon", label: "Xeon" },
];

const sockets = [
  { value: "LGA775", label: "LGA775 (Core 2 Duo/Quad)" },
  { value: "LGA1156", label: "LGA1156 (1ª Ger Intel)" },
  { value: "LGA1155", label: "LGA1155 (2ª/3ª Ger Intel)" },
  { value: "LGA1150", label: "LGA1150 (4ª Ger Intel)" },
  { value: "LGA1151", label: "LGA1151 (6ª/7ª/8ª/9ª Ger Intel)" },
  { value: "LGA1200", label: "LGA1200 (10ª/11ª Ger Intel)" },
  { value: "LGA1700", label: "LGA1700 (12ª/13ª/14ª Ger Intel)" },
  { value: "LGA1366", label: "LGA1366 (Xeon/i7 1ª Ger)" },
  { value: "LGA2011", label: "LGA2011 (Xeon E5 v1/v2)" },
  { value: "LGA2011-3", label: "LGA2011-3 (Xeon E5 v3/v4)" },
  { value: "AM3+", label: "AM3+ (AMD FX)" },
  { value: "AM4", label: "AM4 (AMD Ryzen/APU)" },
  { value: "AM5", label: "AM5 (AMD Ryzen 7000+)" },
  { value: "FM1", label: "FM1 (AMD APU)" },
  { value: "FM2", label: "FM2 (AMD APU)" },
];

const memoryTypes = [
  { value: "DDR3", label: "DDR3" },
  { value: "DDR4", label: "DDR4" },
  { value: "DDR5", label: "DDR5" },
];

const formFactors = [
  { value: "ATX", label: "ATX" },
  { value: "Micro-ATX", label: "Micro-ATX" },
  { value: "Mini-ITX", label: "Mini-ITX" },
  { value: "E-ATX", label: "E-ATX" },
];

interface PCComponentsAdminProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PCComponentsAdmin({ isOpen, onClose }: PCComponentsAdminProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [editingComponent, setEditingComponent] = useState<PCComponent | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [filterType, setFilterType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<Partial<InsertPCComponent>>({
    type: "cpu",
    name: "",
    brand: "",
    price: 0,
    stock: 1,
    specs: {},
  });

  useEffect(() => {
    const savedAuth = sessionStorage.getItem("pcAdminAuth");
    if (savedAuth && savedAuth.startsWith("pc_admin_auth_")) {
      setIsAuthenticated(true);
    }
  }, []);

  const { data: components = [], isLoading, refetch } = useQuery<PCComponent[]>({
    queryKey: ["/api/admin/pc-components"],
    enabled: isAuthenticated && isOpen,
    queryFn: async () => {
      const res = await authFetch("/api/admin/pc-components");
      if (!res.ok) {
        if (res.status === 401) {
          setIsAuthenticated(false);
          sessionStorage.removeItem("pcAdminAuth");
          throw new Error("Sessão expirada");
        }
        throw new Error("Erro ao carregar componentes");
      }
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertPCComponent) => {
      const res = await authFetch("/api/pc-components", {
        method: "POST",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erro ao criar componente");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pc-components"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pc-components"] });
      toast({ title: "Componente criado com sucesso!" });
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Erro ao criar componente", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertPCComponent> }) => {
      const res = await authFetch(`/api/pc-components/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erro ao atualizar componente");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pc-components"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pc-components"] });
      toast({ title: "Componente atualizado com sucesso!" });
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Erro ao atualizar componente", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(`/api/pc-components/${id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 204) {
        const err = await res.json();
        throw new Error(err.error || "Erro ao excluir componente");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pc-components"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pc-components"] });
      toast({ title: "Componente excluído com sucesso!" });
    },
    onError: (error: Error) => {
      toast({ title: "Erro ao excluir componente", description: error.message, variant: "destructive" });
    },
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      const res = await authFetch("/api/admin/pc-components/seed", { 
        method: "POST",
        body: JSON.stringify({
          components: localComponents.map(c => ({
            type: c.type,
            name: c.name,
            brand: c.brand,
            price: c.price,
            imageUrl: c.imageUrl,
            specs: c.specs,
            platform: c.platform,
            socket: c.socket,
            chipset: c.chipset,
            memoryType: c.memoryType,
            formFactor: c.formFactor,
            tdp: c.tdp,
            wattage: c.wattage,
            maxGpuLength: c.maxGpuLength,
            gpuLength: c.gpuLength,
            stock: c.stock,
          }))
        })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erro ao importar dados");
      }
      return res.json();
    },
    onSuccess: (data: { created: number; errors: number; total: number }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pc-components"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pc-components"] });
      toast({ 
        title: "Dados importados!", 
        description: `${data.created} componentes criados, ${data.errors} erros de ${data.total} total.` 
      });
    },
    onError: (error: Error) => {
      toast({ title: "Erro ao importar dados", description: error.message, variant: "destructive" });
    },
  });

  const handleLogin = async () => {
    try {
      const res = await apiRequest("POST", "/api/admin/pc-components/auth", { username, password });
      const data = await res.json();
      
      if (data.success) {
        setIsAuthenticated(true);
        sessionStorage.setItem("pcAdminAuth", data.token);
        setLoginError("");
      } else {
        setLoginError("Credenciais inválidas");
      }
    } catch (error) {
      setLoginError("Credenciais inválidas");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("pcAdminAuth");
    onClose();
  };

  const resetForm = () => {
    setFormData({
      type: "cpu",
      name: "",
      brand: "",
      price: 0,
      stock: 1,
      specs: {},
    });
    setEditingComponent(null);
    setIsCreating(false);
  };

  const handleEdit = (component: PCComponent) => {
    setEditingComponent(component);
    setFormData({
      type: component.type,
      name: component.name,
      brand: component.brand,
      price: component.price,
      imageUrl: component.imageUrl,
      specs: component.specs,
      platform: component.platform,
      socket: component.socket,
      chipset: component.chipset,
      memoryType: component.memoryType,
      formFactor: component.formFactor,
      tdp: component.tdp,
      wattage: component.wattage,
      maxGpuLength: component.maxGpuLength,
      gpuLength: component.gpuLength,
      stock: component.stock,
    });
    setIsCreating(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.brand || !formData.price) {
      toast({ title: "Preencha todos os campos obrigatórios", variant: "destructive" });
      return;
    }

    const data = formData as InsertPCComponent;
    
    try {
      if (editingComponent) {
        await updateMutation.mutateAsync({ id: editingComponent.id, data });
      } else {
        await createMutation.mutateAsync(data);
      }
      resetForm();
    } catch (error) {
      // Error handled by mutation callbacks
    }
  };

  const filteredComponents = components.filter(c => {
    const matchesType = filterType === "all" || c.type === filterType;
    const matchesSearch = !searchQuery || 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.brand.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getTypeIcon = (type: string) => {
    const found = componentTypes.find(t => t.value === type);
    return found ? found.icon : Cpu;
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden p-0">
        <AnimatePresence mode="wait">
          {!isAuthenticated ? (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-6"
            >
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Administração de Componentes
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4 mt-6">
                <div>
                  <Label htmlFor="admin-username">Usuário</Label>
                  <Input
                    id="admin-username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Digite o usuário"
                    data-testid="input-admin-username"
                  />
                </div>
                <div>
                  <Label htmlFor="admin-password">Senha</Label>
                  <Input
                    id="admin-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite a senha"
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    data-testid="input-admin-password"
                  />
                </div>
                {loginError && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    {loginError}
                  </p>
                )}
                <Button onClick={handleLogin} className="w-full" data-testid="button-admin-login">
                  Entrar
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col h-[90vh]"
            >
              <div className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center gap-4">
                  <Settings className="w-5 h-5 text-primary" />
                  <h2 className="text-lg font-semibold">Gerenciar Componentes de PC</h2>
                  <Badge variant="secondary">{components.length} componentes</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => seedMutation.mutate()}
                    disabled={seedMutation.isPending}
                    data-testid="button-seed-components"
                  >
                    <Database className="w-4 h-4 mr-2" />
                    {seedMutation.isPending ? "Importando..." : "Importar Dados Locais"}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleLogout}
                    data-testid="button-admin-logout"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sair
                  </Button>
                </div>
              </div>

              <div className="flex flex-1 overflow-hidden">
                <div className="flex-1 p-4 overflow-auto">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar componentes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                        data-testid="input-search-components"
                      />
                    </div>
                    <Select value={filterType} onValueChange={setFilterType}>
                      <SelectTrigger className="w-48" data-testid="select-filter-type">
                        <Filter className="w-4 h-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos os tipos</SelectItem>
                        {componentTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button onClick={() => setIsCreating(true)} data-testid="button-add-component">
                      <Plus className="w-4 h-4 mr-2" />
                      Novo Componente
                    </Button>
                  </div>

                  {isLoading ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Carregando componentes...
                    </div>
                  ) : filteredComponents.length === 0 ? (
                    <div className="text-center py-8">
                      <Database className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">Nenhum componente encontrado</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Clique em "Importar Dados Locais" para popular o banco de dados
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-3">
                      {filteredComponents.map((component) => {
                        const TypeIcon = getTypeIcon(component.type);
                        return (
                          <Card 
                            key={component.id} 
                          >
                            <CardContent className="p-4 flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                  <TypeIcon className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium">{component.name}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <span>{component.brand}</span>
                                    <span>•</span>
                                    <span>{componentTypes.find(t => t.value === component.type)?.label}</span>
                                    {component.platform && (
                                      <>
                                        <span>•</span>
                                        <span className="uppercase">{component.platform}</span>
                                      </>
                                    )}
                                    <span>•</span>
                                    <span>Estoque: {component.stock}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-4">
                                <span className="font-semibold text-primary">
                                  R$ {component.price.toLocaleString("pt-BR")}
                                </span>
                                <div className="flex items-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleEdit(component)}
                                    data-testid={`button-edit-component-${component.id}`}
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      if (confirm("Excluir este componente?")) {
                                        deleteMutation.mutate(component.id);
                                      }
                                    }}
                                    data-testid={`button-delete-component-${component.id}`}
                                  >
                                    <Trash2 className="w-4 h-4 text-destructive" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </div>

                <AnimatePresence>
                  {isCreating && (
                    <motion.div
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 400, opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      className="border-l bg-card overflow-hidden"
                    >
                      <ScrollArea className="h-full">
                        <div className="p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">
                              {editingComponent ? "Editar Componente" : "Novo Componente"}
                            </h3>
                            <Button variant="ghost" size="icon" onClick={resetForm}>
                              <X className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <Label>Tipo *</Label>
                              <Select 
                                value={formData.type} 
                                onValueChange={(v) => setFormData({ ...formData, type: v as InsertPCComponent["type"] })}
                              >
                                <SelectTrigger data-testid="select-component-type">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {componentTypes.map(type => (
                                    <SelectItem key={type.value} value={type.value}>
                                      {type.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            <div>
                              <Label>Nome *</Label>
                              <Input
                                value={formData.name || ""}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Ex: Intel Core i5-12400F"
                                data-testid="input-component-name"
                              />
                            </div>

                            <div>
                              <Label>Marca *</Label>
                              <Input
                                value={formData.brand || ""}
                                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                placeholder="Ex: Intel, AMD, ASUS"
                                data-testid="input-component-brand"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>Preço (R$) *</Label>
                                <Input
                                  type="number"
                                  value={formData.price || ""}
                                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                                  data-testid="input-component-price"
                                />
                              </div>
                              <div>
                                <Label>Estoque</Label>
                                <Input
                                  type="number"
                                  value={formData.stock || ""}
                                  onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                                  data-testid="input-component-stock"
                                />
                              </div>
                            </div>

                            <div>
                              <Label>URL da Imagem</Label>
                              <Input
                                value={formData.imageUrl || ""}
                                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                placeholder="https://..."
                                data-testid="input-component-image"
                              />
                            </div>

                            {(formData.type === "cpu" || formData.type === "motherboard") && (
                              <>
                                <div>
                                  <Label>Plataforma</Label>
                                  <Select 
                                    value={formData.platform || ""} 
                                    onValueChange={(v) => setFormData({ ...formData, platform: v as InsertPCComponent["platform"] })}
                                  >
                                    <SelectTrigger data-testid="select-component-platform">
                                      <SelectValue placeholder="Selecione..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {platforms.map(p => (
                                        <SelectItem key={p.value} value={p.value}>
                                          {p.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div>
                                  <Label>Socket</Label>
                                  <Select 
                                    value={formData.socket || ""} 
                                    onValueChange={(v) => setFormData({ ...formData, socket: v as InsertPCComponent["socket"] })}
                                  >
                                    <SelectTrigger data-testid="select-component-socket">
                                      <SelectValue placeholder="Selecione..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {sockets.map(s => (
                                        <SelectItem key={s.value} value={s.value}>
                                          {s.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </>
                            )}

                            {formData.type === "motherboard" && (
                              <>
                                <div>
                                  <Label>Tipo de Memória</Label>
                                  <Select 
                                    value={formData.memoryType || ""} 
                                    onValueChange={(v) => setFormData({ ...formData, memoryType: v as InsertPCComponent["memoryType"] })}
                                  >
                                    <SelectTrigger data-testid="select-component-memory">
                                      <SelectValue placeholder="Selecione..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {memoryTypes.map(m => (
                                        <SelectItem key={m.value} value={m.value}>
                                          {m.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div>
                                  <Label>Form Factor</Label>
                                  <Select 
                                    value={formData.formFactor || ""} 
                                    onValueChange={(v) => setFormData({ ...formData, formFactor: v as InsertPCComponent["formFactor"] })}
                                  >
                                    <SelectTrigger data-testid="select-component-formfactor">
                                      <SelectValue placeholder="Selecione..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {formFactors.map(f => (
                                        <SelectItem key={f.value} value={f.value}>
                                          {f.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </>
                            )}

                            {formData.type === "ram" && (
                              <div>
                                <Label>Tipo de Memória</Label>
                                <Select 
                                  value={formData.memoryType || ""} 
                                  onValueChange={(v) => setFormData({ ...formData, memoryType: v as InsertPCComponent["memoryType"] })}
                                >
                                  <SelectTrigger data-testid="select-ram-memory">
                                    <SelectValue placeholder="Selecione..." />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {memoryTypes.map(m => (
                                      <SelectItem key={m.value} value={m.value}>
                                        {m.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}

                            {(formData.type === "cpu" || formData.type === "gpu") && (
                              <div>
                                <Label>TDP (Watts)</Label>
                                <Input
                                  type="number"
                                  value={formData.tdp || ""}
                                  onChange={(e) => setFormData({ ...formData, tdp: parseInt(e.target.value) || undefined })}
                                  data-testid="input-component-tdp"
                                />
                              </div>
                            )}

                            {formData.type === "gpu" && (
                              <div>
                                <Label>Comprimento GPU (mm)</Label>
                                <Input
                                  type="number"
                                  value={formData.gpuLength || ""}
                                  onChange={(e) => setFormData({ ...formData, gpuLength: parseInt(e.target.value) || undefined })}
                                  data-testid="input-component-gpulength"
                                />
                              </div>
                            )}

                            {formData.type === "psu" && (
                              <div>
                                <Label>Potência (Watts)</Label>
                                <Input
                                  type="number"
                                  value={formData.wattage || ""}
                                  onChange={(e) => setFormData({ ...formData, wattage: parseInt(e.target.value) || undefined })}
                                  data-testid="input-component-wattage"
                                />
                              </div>
                            )}

                            {formData.type === "case" && (
                              <>
                                <div>
                                  <Label>Form Factor</Label>
                                  <Select 
                                    value={formData.formFactor || ""} 
                                    onValueChange={(v) => setFormData({ ...formData, formFactor: v as InsertPCComponent["formFactor"] })}
                                  >
                                    <SelectTrigger data-testid="select-case-formfactor">
                                      <SelectValue placeholder="Selecione..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {formFactors.map(f => (
                                        <SelectItem key={f.value} value={f.value}>
                                          {f.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label>Max GPU Length (mm)</Label>
                                  <Input
                                    type="number"
                                    value={formData.maxGpuLength || ""}
                                    onChange={(e) => setFormData({ ...formData, maxGpuLength: parseInt(e.target.value) || undefined })}
                                    data-testid="input-case-maxgpu"
                                  />
                                </div>
                              </>
                            )}

                            <div className="flex gap-2 pt-4">
                              <Button 
                                variant="outline" 
                                className="flex-1" 
                                onClick={resetForm}
                              >
                                Cancelar
                              </Button>
                              <Button 
                                className="flex-1" 
                                onClick={handleSave}
                                disabled={createMutation.isPending || updateMutation.isPending}
                                data-testid="button-save-component"
                              >
                                <Check className="w-4 h-4 mr-2" />
                                {editingComponent ? "Atualizar" : "Criar"}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </ScrollArea>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

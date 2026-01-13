import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Gamepad2, 
  Laptop, 
  Smartphone, 
  Tablet, 
  Printer, 
  Monitor, 
  Cpu, 
  Wrench,
  Clock,
  ArrowRight
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { businessInfo, serviceLabels, serviceEstimates, type ServiceType } from "@shared/schema";

const services = [
  {
    id: "reparo_videogame" as ServiceType,
    icon: Gamepad2,
    title: "Video Games",
    description: "Conserto de PlayStation, Xbox, Nintendo e mais",
    color: "from-purple-500 to-purple-600",
    bgColor: "bg-purple-500/10",
    textColor: "text-purple-400",
  },
  {
    id: "reparo_controle" as ServiceType,
    icon: Gamepad2,
    title: "Controles",
    description: "Reparo de controles de todas as marcas",
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-500/10",
    textColor: "text-blue-400",
  },
  {
    id: "reparo_notebook" as ServiceType,
    icon: Laptop,
    title: "Notebooks",
    description: "Manutenção e reparo de notebooks",
    color: "from-green-500 to-green-600",
    bgColor: "bg-green-500/10",
    textColor: "text-green-400",
  },
  {
    id: "reparo_pc" as ServiceType,
    icon: Monitor,
    title: "Computadores",
    description: "Montagem, reparo e upgrade de PCs",
    color: "from-orange-500 to-orange-600",
    bgColor: "bg-orange-500/10",
    textColor: "text-orange-400",
  },
  {
    id: "reparo_placa" as ServiceType,
    icon: Cpu,
    title: "Placas",
    description: "Reparo de placas-mãe e componentes",
    color: "from-red-500 to-red-600",
    bgColor: "bg-red-500/10",
    textColor: "text-red-400",
  },
  {
    id: "reparo_impressora" as ServiceType,
    icon: Printer,
    title: "Impressoras",
    description: "Manutenção de impressoras",
    color: "from-cyan-500 to-cyan-600",
    bgColor: "bg-cyan-500/10",
    textColor: "text-cyan-400",
  },
  {
    id: "reparo_celular" as ServiceType,
    icon: Smartphone,
    title: "Celulares",
    description: "Troca de tela, bateria e mais",
    color: "from-pink-500 to-pink-600",
    bgColor: "bg-pink-500/10",
    textColor: "text-pink-400",
  },
  {
    id: "reparo_tablet" as ServiceType,
    icon: Tablet,
    title: "Tablets",
    description: "Reparo de tablets e iPads",
    color: "from-indigo-500 to-indigo-600",
    bgColor: "bg-indigo-500/10",
    textColor: "text-indigo-400",
  },
];

export default function ServiceSection() {
  const [selectedService, setSelectedService] = useState<ServiceType | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    device: "",
    problem: "",
  });

  const handleServiceClick = (serviceId: ServiceType) => {
    setSelectedService(serviceId);
    setDialogOpen(true);
  };

  const handleWhatsAppBooking = () => {
    if (!selectedService) return;
    
    const serviceLabel = serviceLabels[selectedService];
    const estimate = serviceEstimates[selectedService];
    
    let message = `*Solicitação de Orçamento - Grautek*\n\n`;
    message += `*Serviço:* ${serviceLabel}\n`;
    message += `*Prazo Estimado:* ${estimate}\n\n`;
    
    if (formData.name) message += `*Nome:* ${formData.name}\n`;
    if (formData.phone) message += `*Telefone:* ${formData.phone}\n`;
    if (formData.device) message += `*Dispositivo:* ${formData.device}\n`;
    if (formData.problem) message += `*Problema:* ${formData.problem}\n`;
    
    message += `\n*Horário de Atendimento:*\n${businessInfo.hours.weekdays}\n${businessInfo.hours.saturday}`;
    
    window.open(`${businessInfo.whatsappLink}?text=${encodeURIComponent(message)}`, "_blank");
    setDialogOpen(false);
    setFormData({ name: "", phone: "", device: "", problem: "" });
  };

  return (
    <section className="py-20 bg-[#0f0f0f] relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 relative">
        <motion.div 
          className="text-center mb-14"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-sm font-medium text-primary mb-6"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Wrench className="w-4 h-4" />
            Assistência Técnica
          </motion.div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Serviços de Reparo
          </h2>
          <p className="text-white/50 max-w-2xl mx-auto">
            Consertamos todos os tipos de equipamentos eletrônicos. 
            Prazo médio de 7 dias para itens complexos. Serviços simples podem ser entregues no mesmo dia.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              className="group bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-6 text-center cursor-pointer transition-all relative overflow-hidden"
              onClick={() => handleServiceClick(service.id)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.02, y: -5 }}
              data-testid={`service-card-${service.id}`}
            >
              <motion.div
                className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-10 transition-opacity`}
              />
              <motion.div 
                className={`inline-flex p-4 rounded-xl ${service.bgColor} mb-4 group-hover:scale-110 transition-transform`}
                whileHover={{ rotate: 5 }}
              >
                <service.icon className={`w-7 h-7 ${service.textColor}`} />
              </motion.div>
              <h3 className="font-semibold text-white mb-2 group-hover:text-primary transition-colors">
                {service.title}
              </h3>
              <p className="text-xs text-white/50 mb-4">
                {service.description}
              </p>
              <div className="flex items-center justify-center gap-2 text-xs text-white/40">
                <Clock className="w-3 h-3" />
                {serviceEstimates[service.id]}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div 
          className="text-center mt-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-sm text-white/40 mb-4">
            Não encontrou o serviço que precisa? Entre em contato!
          </p>
          <a href={businessInfo.whatsappLink} target="_blank" rel="noopener noreferrer">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
                data-testid="button-service-whatsapp"
              >
                <SiWhatsapp className="w-5 h-5" />
                Falar com Técnico
              </Button>
            </motion.div>
          </a>
        </motion.div>
      </div>

      {/* Service Booking Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md bg-[#1a1a1a] border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white">
              Solicitar Orçamento
            </DialogTitle>
            <DialogDescription className="text-white/60">
              {selectedService && (
                <>
                  <span className="font-medium text-white">{serviceLabels[selectedService]}</span>
                  <span> - Prazo: {serviceEstimates[selectedService]}</span>
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-white">Seu Nome</Label>
              <Input
                id="name"
                placeholder="Digite seu nome"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                data-testid="input-service-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-white">WhatsApp</Label>
              <Input
                id="phone"
                placeholder="(21) 99999-9999"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                data-testid="input-service-phone"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="device" className="text-white">Dispositivo/Modelo</Label>
              <Input
                id="device"
                placeholder="Ex: PlayStation 4 Slim, iPhone 12..."
                value={formData.device}
                onChange={(e) => setFormData({ ...formData, device: e.target.value })}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                data-testid="input-service-device"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="problem" className="text-white">Descreva o Problema</Label>
              <Textarea
                id="problem"
                placeholder="Descreva o que está acontecendo com seu equipamento..."
                value={formData.problem}
                onChange={(e) => setFormData({ ...formData, problem: e.target.value })}
                rows={3}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                data-testid="input-service-problem"
              />
            </div>

            <div className="bg-white/5 border border-white/10 p-4 rounded-lg text-sm">
              <p className="font-medium text-white mb-2">Horário de Atendimento:</p>
              <p className="text-white/50">{businessInfo.hours.weekdays}</p>
              <p className="text-white/50">{businessInfo.hours.saturday}</p>
            </div>

            <Button
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white h-12"
              onClick={handleWhatsAppBooking}
              data-testid="button-submit-service"
            >
              <SiWhatsapp className="w-5 h-5 mr-2" />
              Enviar via WhatsApp
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

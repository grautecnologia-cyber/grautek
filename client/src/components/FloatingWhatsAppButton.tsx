import { SiWhatsapp } from "react-icons/si";
import { businessInfo } from "@shared/schema";

export default function FloatingWhatsAppButton() {
  const handleWhatsAppClick = () => {
    const message = encodeURIComponent(
      "Olá! Tenho interesse em produtos da Grautek. Podem me ajudar?"
    );
    window.open(`${businessInfo.whatsappLink}?text=${message}`, "_blank");
  };

  return (
    <button
      onClick={handleWhatsAppClick}
      className="fixed bottom-6 right-6 z-40 group"
      data-testid="button-floating-whatsapp"
      aria-label="Abrir WhatsApp"
    >
      {/* Neon border glow effect */}
      <div className="absolute inset-0 rounded-full bg-green-500/20 group-hover:bg-green-500/40 transition-all duration-300" />
      
      {/* Animated rings */}
      <div className="absolute inset-0 rounded-full border-2 border-green-500/50 animate-pulse" />
      <div className="absolute inset-1 rounded-full border border-green-500/30 animate-pulse" style={{ animationDelay: '0.2s' }} />
      
      {/* Main button */}
      <div className="relative w-14 h-14 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-lg shadow-green-500/50 hover:shadow-green-500/70 transition-all duration-300 hover:scale-110 group-hover:from-green-300 group-hover:to-green-500 transform animate-bounce" style={{ animationDuration: '2.5s' }}>
        <SiWhatsapp className="w-7 h-7 text-white" />
      </div>

      {/* Status indicator - appears online */}
      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full animate-pulse" />
    </button>
  );
}

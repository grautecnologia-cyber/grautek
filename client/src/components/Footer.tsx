import { Link } from "wouter";
import { motion } from "framer-motion";
import { MapPin, Clock, Mail, CreditCard, Banknote } from "lucide-react";
import { SiWhatsapp, SiInstagram, SiPix } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { businessInfo } from "@shared/schema";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0a0a0a] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Logo & About */}
          <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
                <span className="text-white font-black text-xl">GT</span>
              </div>
              <div>
                <h3 className="font-black text-xl text-white">GRAUTEK</h3>
                <p className="text-xs text-primary font-medium tracking-widest">TECNOLOGIA</p>
              </div>
            </div>
            <p className="text-sm text-white/50 leading-relaxed">
              Sua loja de tecnologia em Belford Roxo. Venda e assistência técnica de video games, 
              notebooks, celulares, tablets e mais.
            </p>
            <div className="flex gap-3">
              <a href={businessInfo.whatsappLink} target="_blank" rel="noopener noreferrer">
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outline"
                    size="icon"
                    className="bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300"
                    data-testid="link-footer-whatsapp"
                  >
                    <SiWhatsapp className="w-5 h-5" />
                  </Button>
                </motion.div>
              </a>
              <a href={businessInfo.instagramLink} target="_blank" rel="noopener noreferrer">
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outline"
                    size="icon"
                    className="bg-pink-500/10 border-pink-500/30 text-pink-400 hover:bg-pink-500/20 hover:text-pink-300"
                    data-testid="link-footer-instagram"
                  >
                    <SiInstagram className="w-5 h-5" />
                  </Button>
                </motion.div>
              </a>
              <a href={`mailto:${businessInfo.email}`}>
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outline"
                    size="icon"
                    className="bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white"
                    data-testid="link-footer-email"
                  >
                    <Mail className="w-5 h-5" />
                  </Button>
                </motion.div>
              </a>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <h4 className="font-semibold text-white">Links Rápidos</h4>
            <nav className="flex flex-col gap-3">
              <Link href="/" className="text-sm text-white/50 hover:text-primary transition-colors">
                Início
              </Link>
              <Link href="/produtos" className="text-sm text-white/50 hover:text-primary transition-colors">
                Produtos
              </Link>
              <Link href="/servicos" className="text-sm text-white/50 hover:text-primary transition-colors">
                Serviços
              </Link>
              <Link href="/contato" className="text-sm text-white/50 hover:text-primary transition-colors">
                Contato
              </Link>
              <Link href="/admin" className="text-sm text-white/50 hover:text-primary transition-colors">
                Área Admin
              </Link>
            </nav>
          </motion.div>

          {/* Contact */}
          <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h4 className="font-semibold text-white">Contato</h4>
            <div className="space-y-4">
              <a
                href={businessInfo.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm text-white/50 hover:text-emerald-400 transition-colors"
              >
                <SiWhatsapp className="w-5 h-5 text-emerald-400" />
                (21) 97376-6522
              </a>
              <a
                href={businessInfo.instagramLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm text-white/50 hover:text-pink-400 transition-colors"
              >
                <SiInstagram className="w-5 h-5 text-pink-400" />
                @grautecnologia
              </a>
              <a
                href={`mailto:${businessInfo.email}`}
                className="flex items-center gap-3 text-sm text-white/50 hover:text-white transition-colors"
              >
                <Mail className="w-5 h-5 text-white/40" />
                {businessInfo.email}
              </a>
            </div>
          </motion.div>

          {/* Store Info */}
          <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <h4 className="font-semibold text-white">Loja Física</h4>
            <div className="space-y-4">
              <Link href="/mapa" className="flex items-start gap-3 text-sm text-white/50 hover:text-primary transition-colors cursor-pointer" data-testid="link-footer-address">
                <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0 text-primary" />
                <span>{businessInfo.address}</span>
              </Link>
              <div className="flex items-start gap-3 text-sm text-white/50">
                <Clock className="w-5 h-5 mt-0.5 flex-shrink-0 text-primary" />
                <div>
                  <p>{businessInfo.hours.weekdays}</p>
                  <p>{businessInfo.hours.saturday}</p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-sm font-medium text-white mb-3">Formas de Pagamento</p>
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white/70">
                  <SiPix className="w-4 h-4 text-emerald-400" />
                  PIX
                </div>
                <div className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white/70">
                  <CreditCard className="w-4 h-4 text-blue-400" />
                  Cartão
                </div>
                <div className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white/70">
                  <Banknote className="w-4 h-4 text-green-400" />
                  Dinheiro
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="border-t border-white/5 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/40">
          <p>&copy; {currentYear} Grautek Tecnologia. Todos os direitos reservados.</p>
          <Link href="/mapa" className="flex items-center gap-2 hover:text-primary transition-colors cursor-pointer">
            <MapPin className="w-4 h-4" />
            Belford Roxo - RJ, Brasil
          </Link>
        </div>
      </div>
    </footer>
  );
}

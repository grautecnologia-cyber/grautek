import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { MapPin, Clock, Phone, Mail, ExternalLink } from "lucide-react";
import { SiWhatsapp, SiInstagram } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { businessInfo } from "@shared/schema";

export default function Contact() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-16">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Entre em Contato
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Estamos prontos para atender você. Entre em contato pelo WhatsApp 
              ou visite nossa loja física em Belford Roxo.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Contact Options */}
            <div className="space-y-6">
              {/* WhatsApp Card */}
              <Card className="hover-elevate">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-green-500/10 rounded-md">
                      <SiWhatsapp className="w-6 h-6 text-green-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">WhatsApp</h3>
                      <p className="text-muted-foreground mb-3">(21) 97376-6522</p>
                      <a href={businessInfo.whatsappLink} target="_blank" rel="noopener noreferrer">
                        <Button
                          className="bg-[hsl(145,65%,42%)] hover:bg-[hsl(145,65%,38%)] text-white"
                          data-testid="button-contact-whatsapp"
                        >
                          <SiWhatsapp className="w-4 h-4 mr-2" />
                          Iniciar Conversa
                        </Button>
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Instagram Card */}
              <Card className="hover-elevate">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-pink-500/10 rounded-md">
                      <SiInstagram className="w-6 h-6 text-pink-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">Instagram</h3>
                      <p className="text-muted-foreground mb-3">@grautecnologia</p>
                      <a href={businessInfo.instagramLink} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" data-testid="button-contact-instagram">
                          <SiInstagram className="w-4 h-4 mr-2" />
                          Seguir
                          <ExternalLink className="w-3 h-3 ml-2" />
                        </Button>
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Email Card */}
              <Card className="hover-elevate">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-500/10 rounded-md">
                      <Mail className="w-6 h-6 text-blue-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">Email</h3>
                      <p className="text-muted-foreground mb-3">{businessInfo.email}</p>
                      <a href={`mailto:${businessInfo.email}`}>
                        <Button variant="outline" data-testid="button-contact-email">
                          <Mail className="w-4 h-4 mr-2" />
                          Enviar Email
                        </Button>
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Store Info */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    Loja Física
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-1">Endereço</h4>
                    <p className="text-muted-foreground">{businessInfo.address}</p>
                  </div>

                  <div>
                    <h4 className="font-medium mb-1 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Horário de Funcionamento
                    </h4>
                    <div className="text-muted-foreground space-y-1">
                      <p>{businessInfo.hours.weekdays}</p>
                      <p>{businessInfo.hours.saturday}</p>
                      <p>{businessInfo.hours.sunday}</p>
                    </div>
                  </div>

                  {/* Map Placeholder */}
                  <div className="aspect-video bg-muted rounded-md flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Belford Roxo - RJ
                      </p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(businessInfo.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-2"
                      >
                        <Button variant="link" size="sm" data-testid="button-view-map">
                          Ver no Google Maps
                          <ExternalLink className="w-3 h-3 ml-1" />
                        </Button>
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Info Box */}
              <div className="bg-muted/50 p-6 rounded-md space-y-4">
                <h3 className="font-semibold">Formas de Pagamento</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    <strong>Para envios:</strong> Pagamento via PIX antes do envio
                  </p>
                  <p>
                    <strong>Para retirada:</strong> PIX, Cartão de Crédito/Débito ou Dinheiro
                  </p>
                </div>

                <h3 className="font-semibold pt-2">Entrega</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>Enviamos para todo o Brasil via Correios e Sedex</p>
                  <p>Ou retire na nossa loja em Belford Roxo</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

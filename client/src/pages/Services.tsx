import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Clock, MapPin, Shield, Wrench, CheckCircle, ExternalLink } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { businessInfo } from "@shared/schema";

const processSteps = [
  {
    step: 1,
    title: "Entre em Contato",
    description: "Envie uma mensagem pelo WhatsApp descrevendo o problema do seu equipamento.",
  },
  {
    step: 2,
    title: "Diagnóstico",
    description: "Nossa equipe técnica avalia o equipamento e informa o orçamento.",
  },
  {
    step: 3,
    title: "Aprovação",
    description: "Com o orçamento aprovado, iniciamos o reparo imediatamente.",
  },
  {
    step: 4,
    title: "Entrega",
    description: "Equipamento reparado e pronto para retirada ou envio.",
  },
];

const guarantees = [
  "Peças originais e de qualidade",
  "Técnicos especializados",
  "Garantia em todos os serviços",
  "Orçamento sem compromisso",
  "Prazo médio de 7 dias",
  "Atendimento personalizado",
];

export default function Services() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="py-16 bg-gradient-to-br from-primary/10 via-background to-accent/5">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
              <Wrench className="w-4 h-4" />
              Assistência Técnica Especializada
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              Serviços de Reparo e Manutenção
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Consertamos video games, notebooks, celulares, tablets, impressoras e muito mais. 
              Trabalho com qualidade e garantia.
            </p>
            <a href={businessInfo.whatsappLink} target="_blank" rel="noopener noreferrer">
              <Button
                size="lg"
                className="gap-2 bg-[hsl(145,65%,42%)] hover:bg-[hsl(145,65%,38%)] text-white"
                data-testid="button-services-hero-whatsapp"
              >
                <SiWhatsapp className="w-5 h-5" />
                Solicitar Orçamento
              </Button>
            </a>
          </div>
        </section>

        {/* Process Section */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                Como Funciona
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Processo simples e transparente do início ao fim
              </p>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
              {processSteps.map((item) => (
                <Card key={item.step} className="relative hover-elevate">
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 mx-auto mb-4 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold">
                      {item.step}
                    </div>
                    <h3 className="font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Guarantees Section */}
        <section className="py-16 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
                  <Shield className="w-4 h-4" />
                  Qualidade Garantida
                </div>
                <h2 className="text-2xl md:text-3xl font-bold mb-4">
                  Por que escolher a Grautek?
                </h2>
                <p className="text-muted-foreground mb-6">
                  Com anos de experiência no mercado, oferecemos um serviço de qualidade 
                  com garantia em todos os reparos realizados.
                </p>

                <ul className="space-y-3">
                  {guarantees.map((item, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <Card className="hover-elevate">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-primary/10 rounded-md">
                        <Clock className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Horário de Atendimento</h3>
                        <p className="text-sm text-muted-foreground">{businessInfo.hours.weekdays}</p>
                        <p className="text-sm text-muted-foreground">{businessInfo.hours.saturday}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Link href="/mapa">
                  <Card className="hover-elevate cursor-pointer" data-testid="link-services-location">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-primary/10 rounded-md">
                          <MapPin className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold mb-1 flex items-center gap-2">
                            Localização
                            <ExternalLink className="w-4 h-4 text-primary" />
                          </h3>
                          <p className="text-sm text-muted-foreground">{businessInfo.address}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>

                <a href={businessInfo.whatsappLink} target="_blank" rel="noopener noreferrer" className="block">
                  <Button
                    className="w-full gap-2 bg-[hsl(145,65%,42%)] hover:bg-[hsl(145,65%,38%)] text-white"
                    size="lg"
                    data-testid="button-services-contact-whatsapp"
                  >
                    <SiWhatsapp className="w-5 h-5" />
                    Falar com Técnico
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

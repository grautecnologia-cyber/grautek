import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { MapPin, Navigation, Clock, Phone, ArrowLeft, ExternalLink, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { SiWhatsapp, SiGooglemaps, SiWaze } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { businessInfo } from "@shared/schema";

const STORE_COORDS = {
  lat: -22.738400,
  lng: -43.412082,
  address: "R. Itaboraí, 195 - Heliópolis, Belford Roxo - RJ, 26123-200"
};

type LocationStatus = "idle" | "loading" | "success" | "error" | "denied";

interface UserLocation {
  lat: number;
  lng: number;
}

export default function Map() {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationStatus("error");
      setErrorMessage("Seu navegador não suporta geolocalização.");
      return;
    }

    setLocationStatus("loading");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLocationStatus("success");
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationStatus("denied");
            setErrorMessage("Você negou a permissão de localização. Clique no botão abaixo para usar os apps de navegação.");
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationStatus("error");
            setErrorMessage("Informação de localização indisponível.");
            break;
          case error.TIMEOUT:
            setLocationStatus("error");
            setErrorMessage("Tempo esgotado ao obter localização.");
            break;
          default:
            setLocationStatus("error");
            setErrorMessage("Erro desconhecido ao obter localização.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  const getGoogleMapsRouteUrl = () => {
    if (userLocation) {
      return `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${STORE_COORDS.lat},${STORE_COORDS.lng}`;
    }
    return `https://www.google.com/maps/dir/?api=1&destination=${STORE_COORDS.lat},${STORE_COORDS.lng}`;
  };

  const getWazeRouteUrl = () => {
    return `https://waze.com/ul?ll=${STORE_COORDS.lat},${STORE_COORDS.lng}&navigate=yes`;
  };

  const getOpenStreetMapUrl = () => {
    if (userLocation) {
      return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${userLocation.lat},${userLocation.lng};${STORE_COORDS.lat},${STORE_COORDS.lng}`;
    }
    return `https://www.openstreetmap.org/?mlat=${STORE_COORDS.lat}&mlon=${STORE_COORDS.lng}#map=17/${STORE_COORDS.lat}/${STORE_COORDS.lng}`;
  };

  const mapEmbedUrl = userLocation 
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${Math.min(userLocation.lng, STORE_COORDS.lng) - 0.02},${Math.min(userLocation.lat, STORE_COORDS.lat) - 0.02},${Math.max(userLocation.lng, STORE_COORDS.lng) + 0.02},${Math.max(userLocation.lat, STORE_COORDS.lat) + 0.02}&layer=mapnik&marker=${STORE_COORDS.lat},${STORE_COORDS.lng}`
    : `https://www.openstreetmap.org/export/embed.html?bbox=${STORE_COORDS.lng - 0.01},${STORE_COORDS.lat - 0.01},${STORE_COORDS.lng + 0.01},${STORE_COORDS.lat + 0.01}&layer=mapnik&marker=${STORE_COORDS.lat},${STORE_COORDS.lng}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a]">
      <SEOHead 
        title="Como Chegar | Grautek Tecnologia"
        description="Encontre a rota até a Grautek. R. Itaboraí, 195 - Heliópolis, Belford Roxo - RJ. Assistência técnica e venda de eletrônicos."
      />
      <Header />
      
      <main className="flex-1 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <Link href="/">
            <Button variant="ghost" className="mb-6 text-white/70 hover:text-white gap-2" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Button>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-primary text-sm">
                <MapPin className="w-4 h-4" />
                Como Chegar
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white">Visite Nossa Loja</h1>
              <p className="text-white/60 max-w-2xl mx-auto">
                Localizamos você automaticamente e criamos a melhor rota até a Grautek
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="bg-white/5 border-white/10 overflow-hidden">
                  <CardContent className="p-0">
                    <div className="relative aspect-video lg:aspect-[16/10]">
                      {locationStatus === "loading" ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/5">
                          <div className="text-center space-y-4">
                            <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
                            <p className="text-white/70">Obtendo sua localização...</p>
                          </div>
                        </div>
                      ) : (
                        <iframe
                          title="Mapa da Loja Grautek"
                          src={mapEmbedUrl}
                          className="w-full h-full border-0"
                          loading="lazy"
                          data-testid="map-iframe"
                        />
                      )}
                    </div>
                  </CardContent>
                </Card>

                {locationStatus === "success" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4"
                  >
                    <Alert className="bg-emerald-500/10 border-emerald-500/30 text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <AlertDescription>
                        Localização obtida com sucesso! Use os botões ao lado para iniciar a navegação.
                      </AlertDescription>
                    </Alert>
                  </motion.div>
                )}

                {(locationStatus === "error" || locationStatus === "denied") && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4"
                  >
                    <Alert className="bg-orange-500/10 border-orange-500/30 text-orange-400">
                      <AlertCircle className="w-4 h-4" />
                      <AlertDescription className="flex items-center justify-between flex-wrap gap-4">
                        <span>{errorMessage}</span>
                        {locationStatus === "denied" && (
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={requestLocation}
                            className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10"
                          >
                            Tentar Novamente
                          </Button>
                        )}
                      </AlertDescription>
                    </Alert>
                  </motion.div>
                )}
              </div>

              <div className="space-y-4">
                <Card className="bg-white/5 border-white/10">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-white text-lg flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-primary" />
                      Endereço
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-white/70 text-sm leading-relaxed">
                      {STORE_COORDS.address}
                    </p>
                    <div className="flex items-center gap-2 text-white/50 text-sm">
                      <Clock className="w-4 h-4" />
                      <div>
                        <p>{businessInfo.hours.weekdays}</p>
                        <p>{businessInfo.hours.saturday}</p>
                      </div>
                    </div>
                    <a
                      href={businessInfo.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 text-sm transition-colors"
                    >
                      <SiWhatsapp className="w-4 h-4" />
                      (21) 97376-6522
                    </a>
                  </CardContent>
                </Card>

                <Card className="bg-white/5 border-white/10">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-white text-lg flex items-center gap-2">
                      <Navigation className="w-5 h-5 text-primary" />
                      Iniciar Navegação
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <a 
                      href={getGoogleMapsRouteUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <Button className="w-full justify-start gap-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white" data-testid="button-google-maps">
                        <SiGooglemaps className="w-5 h-5 text-red-500" />
                        Abrir no Google Maps
                        <ExternalLink className="w-4 h-4 ml-auto text-white/40" />
                      </Button>
                    </a>
                    
                    <a 
                      href={getWazeRouteUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <Button className="w-full justify-start gap-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white" data-testid="button-waze">
                        <SiWaze className="w-5 h-5 text-cyan-400" />
                        Abrir no Waze
                        <ExternalLink className="w-4 h-4 ml-auto text-white/40" />
                      </Button>
                    </a>

                    <a 
                      href={getOpenStreetMapUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <Button className="w-full justify-start gap-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white" data-testid="button-openstreetmap">
                        <MapPin className="w-5 h-5 text-green-500" />
                        Abrir no OpenStreetMap
                        <ExternalLink className="w-4 h-4 ml-auto text-white/40" />
                      </Button>
                    </a>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-primary/20 to-blue-600/20 border-primary/30">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                        <Phone className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-white/60 text-xs">Precisa de ajuda?</p>
                        <p className="text-white font-semibold">Fale conosco</p>
                      </div>
                    </div>
                    <a
                      href={businessInfo.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block mt-4"
                    >
                      <Button className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700" data-testid="button-whatsapp-help">
                        <SiWhatsapp className="w-5 h-5" />
                        Chamar no WhatsApp
                      </Button>
                    </a>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

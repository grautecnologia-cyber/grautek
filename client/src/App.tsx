import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/contexts/CartContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Services from "@/pages/Services";
import Contact from "@/pages/Contact";
import Map from "@/pages/Map";
import Admin from "@/pages/Admin";
import EquipmentTest from "@/pages/EquipmentTest";
import MonteSeuPC from "@/pages/MonteSeuPC";
import NotFound from "@/pages/not-found";
import FloatingWhatsAppButton from "@/components/FloatingWhatsAppButton";
import AnimatedBackground from "@/components/AnimatedBackground";
import PageTransition from "@/components/motion/PageTransition";
import LoadingScreen from "@/components/LoadingScreen";

function Router() {
  const [location] = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Switch location={location} key={location}>
        <Route path="/">
          <PageTransition>
            <Home />
          </PageTransition>
        </Route>
        <Route path="/monte-seu-pc">
          <PageTransition>
            <MonteSeuPC />
          </PageTransition>
        </Route>
        <Route path="/produtos">
          <PageTransition>
            <Products />
          </PageTransition>
        </Route>
        <Route path="/produto/:id">
          <PageTransition>
            <ProductDetail />
          </PageTransition>
        </Route>
        <Route path="/servicos">
          <PageTransition>
            <Services />
          </PageTransition>
        </Route>
        <Route path="/contato">
          <PageTransition>
            <Contact />
          </PageTransition>
        </Route>
        <Route path="/mapa">
          <PageTransition>
            <Map />
          </PageTransition>
        </Route>
        <Route path="/admin">
          <PageTransition>
            <Admin />
          </PageTransition>
        </Route>
        <Route path="/teste-equipamento">
          <PageTransition>
            <EquipmentTest />
          </PageTransition>
        </Route>
        <Route>
          <PageTransition>
            <NotFound />
          </PageTransition>
        </Route>
      </Switch>
    </AnimatePresence>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <TooltipProvider>
              <AnimatePresence mode="wait">
                {isLoading && <LoadingScreen key="loading" />}
              </AnimatePresence>
              <AnimatedBackground />
              <div className="relative z-10">
                <Toaster />
                <Router />
                <FloatingWhatsAppButton />
              </div>
            </TooltipProvider>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;

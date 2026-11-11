import { Switch, Route, Router as WouterRouter } from "wouter";
import { MotionConfig } from "framer-motion";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NewsletterPopup } from "@/components/ui/NewsletterPopup";
import { FlashOfferPopup } from "@/components/ui/FlashOfferPopup";
import { MovingAnnouncementModal } from "@/components/ui/MovingAnnouncementModal";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Legal from "@/pages/Legal";
import Studios from "@/pages/Studios";
import Kensington from "@/pages/Kensington";
import Chelsea from "@/pages/Chelsea";
import UsePackage from "@/pages/UsePackage";
import PackageOffer from "@/pages/PackageOffer";
import BookChelsea from "@/pages/BookChelsea";
import AdminPortal from "@/pages/AdminPortal";
import BuyPackage from "@/pages/BuyPackage";
import BuyPackageSuccess from "@/pages/BuyPackageSuccess";
import BookSession from "@/pages/BookSession";
import BookSessionSuccess from "@/pages/BookSessionSuccess";
import HealthCheck from "@/pages/HealthCheck";
import BookAbroad from "@/pages/BookAbroad";

const queryClient = new QueryClient();

// Feature flag : la route /use-package est réellement désactivée (404) tant que
// Google Workspace n'est pas configuré et le lancement pas explicitement validé.
// Activer uniquement via la variable d'environnement Vercel VITE_PACKAGE_BOOKING_ENABLED=true.
const PACKAGE_BOOKING_ENABLED = import.meta.env.VITE_PACKAGE_BOOKING_ENABLED === "true";

// Feature flag séparé pour /offer/:offerId (Phase 2, Étape B — "Proposer un
// forfait") : reste désactivée (404) tant que non testée, indépendamment de
// VITE_PACKAGE_BOOKING_ENABLED. Activer via VITE_PACKAGE_OFFER_ENABLED=true.
const PACKAGE_OFFER_ENABLED = import.meta.env.VITE_PACKAGE_OFFER_ENABLED === "true";

// Feature flag séparé pour /buy-package (achat en ligne d'un forfait publié,
// Stripe Checkout) : reste désactivée (404) tant que non testée et qu'aucun
// modèle de forfait n'est marqué visibilite=public côté Sheet. Activer via
// VITE_PACKAGE_PURCHASE_ENABLED=true.
const PACKAGE_PURCHASE_ENABLED = import.meta.env.VITE_PACKAGE_PURCHASE_ENABLED === "true";

// Feature flag séparé pour /book-session (achat en ligne d'une séance unique
// sans forfait, Stripe Checkout + tarif parrainage) : reste désactivée (404)
// tant que l'onglet Treatment_Prices n'est pas initialisé côté Sheet (menu
// Elysian Admin > Catalogue de forfaits > Initialiser les tarifs des soins à
// l'unité). Activer via VITE_SINGLE_SESSION_BOOKING_ENABLED=true.
const SINGLE_SESSION_BOOKING_ENABLED = import.meta.env.VITE_SINGLE_SESSION_BOOKING_ENABLED === "true";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/studios" component={Studios} />
      <Route path="/kensington" component={Kensington} />
      <Route path="/chelsea" component={Chelsea} />
      <Route path="/book-chelsea" component={BookChelsea} />
      <Route path="/health-check" component={HealthCheck} />
      <Route path="/book-abroad" component={BookAbroad} />
      {PACKAGE_BOOKING_ENABLED && <Route path="/use-package" component={UsePackage} />}
      {PACKAGE_OFFER_ENABLED && <Route path="/offer/:offerId" component={PackageOffer} />}
      {PACKAGE_PURCHASE_ENABLED && <Route path="/buy-package/success" component={BuyPackageSuccess} />}
      {PACKAGE_PURCHASE_ENABLED && <Route path="/buy-package" component={BuyPackage} />}
      {SINGLE_SESSION_BOOKING_ENABLED && <Route path="/book-session/success" component={BookSessionSuccess} />}
      {SINGLE_SESSION_BOOKING_ENABLED && <Route path="/book-session" component={BookSession} />}
      <Route path="/admin" component={AdminPortal} />
      <Route path="/privacy" component={Legal} />
      <Route path="/terms" component={Legal} />
      <Route path="/cookie-policy" component={Legal} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* reducedMotion="user" : respecte prefers-reduced-motion pour toutes
          les animations framer-motion du site (fade/slide des sections au
          scroll, etc.) sans avoir à y toucher une par une. */}
      <MotionConfig reducedMotion="user">
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
            <NewsletterPopup />
            <FlashOfferPopup />
            <MovingAnnouncementModal />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}

export default App;

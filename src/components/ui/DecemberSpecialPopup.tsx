import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { BOOKING_URL } from "../../lib/booking";
import { isFlashOfferActive } from "../../lib/flashOffer";
import { isDecemberSpecialActive } from "../../lib/decemberSpecial";
import { trackEvent, trackBookClick } from "../../lib/analytics";

// Mêmes pages exclues que les autres popups — jamais pendant un parcours
// transactionnel en cours.
const HIDDEN_PATH_PREFIXES = [
  "/use-package",
  "/book-chelsea",
  "/health-check",
  "/buy-package",
  "/book-session",
  "/offer/",
  "/admin",
  "/book-abroad",
];

// sessionStorage (pas localStorage) : comme l'offre flash, réaffichée à
// chaque nouvelle visite pendant sa durée (tout décembre), juste pas
// plusieurs fois au sein de la même visite.
const SESSION_KEY = "elysian_december_special_dismissed";
const DELAY_MS = 4000;

export function DecemberSpecialPopup() {
  const [location] = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isDecemberSpecialActive()) return;
    // Une seule offre affichée à la fois : l'offre flash (ponctuelle,
    // urgente) prend le pas si jamais les deux étaient actives en même temps.
    if (isFlashOfferActive()) return;
    if (HIDDEN_PATH_PREFIXES.some((prefix) => location.startsWith(prefix))) return;
    let alreadyDismissed = false;
    try {
      alreadyDismissed = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      // Stockage indisponible : on se comporte comme si jamais fermée.
    }
    if (alreadyDismissed) return;

    const timer = setTimeout(() => {
      setVisible(true);
      trackEvent("december_special_view");
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, [location]);

  function dismiss() {
    setVisible(false);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Rien à faire : au pire, elle la reverra une fois de plus.
    }
    trackEvent("december_special_dismiss");
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="December special offer"
      className="fixed bottom-6 right-6 left-6 sm:left-auto z-50 sm:w-full sm:max-w-sm bg-[#1A1A1A] text-[#F7F5F2] shadow-2xl border border-[#BF944A]/40 p-6"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Close"
        className="absolute top-4 right-4 text-[#F7F5F2]/40 hover:text-[#F7F5F2] transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>

      <div className="pr-4">
        <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-[#BF944A] mb-2">
          December Special
        </p>
        <p className="font-serif text-2xl text-[#F7F5F2] font-light mb-3">
          10% Off All Treatments
        </p>
        <p className="font-sans text-xs text-[#F7F5F2]/60 font-light leading-relaxed mb-5">
          Celebrate our new home at Westminster Women's Clinic with 10% off all treatments
          throughout December.
        </p>
        <a
          href={BOOKING_URL}
          onClick={() => trackBookClick("december_special_popup")}
          className="block text-center w-full font-sans text-[11px] tracking-[0.15em] uppercase bg-[#BF944A] text-[#1A1A1A] px-5 py-3 hover:bg-[#E2CAA2] transition-colors duration-300"
        >
          Book Now
        </a>
      </div>
    </div>
  );
}

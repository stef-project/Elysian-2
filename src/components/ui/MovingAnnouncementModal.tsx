import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { BOOKING_URL } from "../../lib/booking";
import { isMovingAnnouncementActive } from "../../lib/movingAnnouncement";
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

// sessionStorage (pas localStorage) : réaffichée à chaque nouvelle visite
// tant que l'annonce est active, juste pas plusieurs fois dans la même
// visite.
const SESSION_KEY = "elysian_moving_announcement_dismissed";

const TREATMENTS = [
  "Lymphatic Drainage",
  "Post-Operative Treatments",
  "Prenatal & Postnatal Treatments",
  "Maderotherapy",
  "Cavitation",
  "Radiofrequency",
  "Ultrasound Treatments",
];

export function MovingAnnouncementModal() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isMovingAnnouncementActive()) return;
    if (HIDDEN_PATH_PREFIXES.some((prefix) => location.startsWith(prefix))) return;
    let alreadyDismissed = false;
    try {
      alreadyDismissed = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      // Stockage indisponible : on se comporte comme si jamais fermée.
    }
    if (alreadyDismissed) return;

    setOpen(true);
    trackEvent("moving_announcement_view");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function dismiss() {
    setOpen(false);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Rien à faire : au pire, elle la reverra une fois de plus.
    }
    trackEvent("moving_announcement_dismiss");
  }

  function handleBookClick() {
    trackBookClick("moving_announcement_popup");
    dismiss();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={dismiss}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative bg-[#F7F5F2] w-full max-w-lg max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Elysian Paris is moving to Westminster Women's Clinic"
          >
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close"
              className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center bg-[#1A1A1A]/40 hover:bg-[#1A1A1A]/70 text-[#F7F5F2] transition-colors"
            >
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>

            {/* Masthead */}
            <div className="bg-[#1A1A1A] px-7 py-5 border-b border-[#9C7A42]">
              <p className="font-serif italic text-[#F7F5F2] text-xl">Elysian Paris</p>
              <p className="font-sans text-[9px] tracking-[0.22em] uppercase text-[#F7F5F2]/50 mt-0.5">
                Home of The Elysian Paris Method&trade;
              </p>
            </div>

            {/* Hero */}
            <div className="px-7 pt-8 pb-4 text-center">
              <div className="flex items-center justify-center gap-3 mb-3">
                <span className="w-6 h-px bg-[#9C7A42]" />
                <p className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#1A1A1A]">A New Chapter</p>
                <span className="w-6 h-px bg-[#9C7A42]" />
              </div>
              <h2 className="leading-none">
                <span className="font-sans font-extrabold uppercase text-[#1A1A1A] text-4xl sm:text-5xl tracking-tight">
                  We're{" "}
                </span>
                <span
                  className="font-serif italic font-semibold text-5xl sm:text-6xl"
                  style={{
                    background: "linear-gradient(135deg, #8a6a2e 0%, #d9bc85 25%, #f5e6c4 50%, #d9bc85 75%, #8a6a2e 100%)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  Moving!
                </span>
              </h2>
              <div className="inline-block mt-4 px-6 py-2 border-2 border-[#9C7A42]">
                <p className="font-sans font-bold text-xl sm:text-2xl text-[#1A1A1A]">1 December 2026</p>
              </div>
            </div>

            {/* New location */}
            <div className="px-7 pt-3 pb-3 text-center border-t border-[#1A1A1A]/10">
              <div className="flex items-center justify-center gap-3 mb-2">
                <span className="w-9 h-px bg-[#9C7A42]" />
                <p className="font-sans text-[10px] tracking-[0.25em] uppercase text-[#1A1A1A] font-semibold">New Location</p>
                <span className="w-9 h-px bg-[#9C7A42]" />
              </div>
              <p className="font-sans text-xs text-[#1A1A1A]">Elysian Paris is relocating to</p>
              <p className="font-serif italic text-2xl text-[#1A1A1A] mt-0.5">Westminster Women's Clinic</p>
              <div className="flex items-center justify-center gap-1.5 mt-2">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="#9C7A42" aria-hidden="true">
                  <path d="M12 2C7.58 2 4 5.58 4 10c0 5.25 7 11.5 7.3 11.77a1 1 0 0 0 1.4 0C13 21.5 20 15.25 20 10c0-4.42-3.58-8-8-8zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" />
                </svg>
                <p className="font-sans text-xs text-[#1A1A1A] font-light">10 Redcliffe Street &middot; Chelsea, London SW10 9DT</p>
              </div>
            </div>

            {/* Quote */}
            <div className="px-10 pb-4 text-center">
              <p className="font-serif italic text-sm text-[#1A1A1A]">
                &ldquo;We are delighted to welcome you to our new home.&rdquo;
              </p>
            </div>

            {/* Offer banner */}
            <div className="bg-[#1A1A1A] py-5 text-center border-y border-[#9C7A42]">
              <p
                className="font-serif italic font-bold text-5xl sm:text-6xl leading-none"
                style={{
                  background: "linear-gradient(135deg, #8a6a2e 0%, #d9bc85 25%, #f5e6c4 50%, #d9bc85 75%, #8a6a2e 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                10% Off
              </p>
              <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-[#F7F5F2] mt-2">
                All Treatments Throughout December
              </p>
            </div>

            {/* Treatments */}
            <div className="px-7 pt-5 pb-6">
              <div className="flex items-center justify-center gap-3 mb-3">
                <span className="w-9 h-px bg-[#9C7A42]" />
                <p className="font-sans text-[10px] tracking-[0.22em] uppercase text-[#1A1A1A] font-semibold">
                  Our Signature Treatments
                </p>
                <span className="w-9 h-px bg-[#9C7A42]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                {TREATMENTS.map((t) => (
                  <div key={t} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#9C7A42] shrink-0" />
                    <span className="font-sans text-[13px] text-[#1A1A1A]">{t}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="px-7 pb-7">
              <a
                href={BOOKING_URL}
                onClick={handleBookClick}
                className="block text-center w-full font-sans text-[11px] tracking-[0.15em] uppercase bg-[#1A1A1A] text-[#F7F5F2] px-5 py-3.5 hover:bg-[#9C7A42] hover:text-[#1A1A1A] transition-colors duration-300"
              >
                Book Now
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

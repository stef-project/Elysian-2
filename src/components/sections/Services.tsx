import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { buildHealthCheckUrl } from "../../lib/contraindications";
import { trackBookClick } from "../../lib/analytics";

// Groupées par intention cliente (même logique que WhatBringsYou.tsx,
// juste approfondie ici avec le détail complet de chaque soin) plutôt
// qu'en catalogue numéroté 01–06 — aucune donnée réelle n'a changé, seule
// la présentation est réorganisée.
//
// ⚠️ Un changement de prix ici doit être répercuté ailleurs (site + Sheet) —
// voir PRICING.md à la racine du dépôt pour la liste complète.
const groups = [
  {
    intent: "I want to feel lighter",
    label: "Lymphatic Sculpting",
    treatments: [
      {
        name: "Lymphatic Drainage",
        subtitle: "1 Zone",
        duration: "60 min",
        price: "£150",
        contraindicationKey: "lymphatic-drainage",
        calendarUrl: "https://calendar.app.google/Ev8ZV3UJwHgaE8uE9",
        description:
          "A targeted treatment focusing on either the legs or the abdominal area. Stimulates the lymphatic system, reduces localised swelling, and restores natural balance. Part of The Elysian Paris Method™.",
        benefits: ["Reduces inflammation", "Improves circulation", "Boosts immunity", "Post-op recovery"],
      },
      {
        name: "Lymphatic Drainage",
        subtitle: "2 Zones",
        duration: "90 min",
        price: "£260",
        contraindicationKey: "lymphatic-drainage",
        calendarUrl: "https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ03Mt0KA7xJm4fp59G8i-8132VCCEBaNf6tAUbZ6cf-aHA0WGCe-2eHo1Aq4U4l4c-ezs2igFpq",
        description:
          "Focusing on the legs and abdominal area, including the sides of the back. Delivers immediate lightness, improved contour, and lasting wellness benefits where fluid retention most often accumulates.",
        benefits: ["Reduces inflammation", "Improves circulation", "Boosts immunity", "Post-op recovery"],
      },
    ],
  },
  {
    intent: "I want to refine my silhouette",
    label: "Body Sculpting",
    treatments: [
      {
        name: "Maderotherapy",
        subtitle: null,
        duration: "60 min",
        price: "£110",
        contraindicationKey: "maderotherapy",
        calendarUrl: "https://calendar.app.google/n6jfj1dXiKmJoh6D6",
        description:
          "A sculpting massage using wooden tools to stimulate circulation, contour the body, and refine skin texture. Each session delivers visible results through precision pressure and intentional movement.",
        benefits: ["Smoother-looking skin", "Supports circulation", "Improves the look of skin tone", "Lighter-feeling body"],
      },
      {
        name: "Cavitation Fusion",
        subtitle: null,
        duration: "90 min",
        price: "£150",
        contraindicationKey: "cavitation",
        calendarUrl: "https://calendar.app.google/q5HJGmc1cWBL7wmq5",
        description:
          "A high-performance body contouring treatment combining ultrasound cavitation with manual lymphatic drainage, to visibly refine targeted areas and ease fluid retention. Results vary from person to person.",
        benefits: ["Body contouring", "Reduced fluid retention", "Visibly refined contours", "Lighter-feeling body"],
      },
    ],
  },
  {
    intent: "I'm recovering from surgery",
    label: "Post-Op Care",
    treatments: [
      {
        name: "Post-Op Care",
        subtitle: null,
        duration: "60 min",
        price: "£125",
        packageNote: "Package recommended",
        packageSummary: "10 sessions · £1100",
        packageLink: "/buy-package",
        contraindicationKey: "post-op",
        calendarUrl: "https://calendar.app.google/B9JEmHdYKT9i5AbbA",
        description:
          "A gentle treatment designed to support the body post-op. Specialist techniques encourage circulation, reduce swelling, and restore mobility, always respecting the pace of your recovery.",
        benefits: ["Accelerates recovery", "Relieves discomfort", "Softens scar tissue", "Enhances healing"],
      },
    ],
  },
  {
    intent: "I'm pregnant or postpartum",
    label: "Maternal Care",
    treatments: [
      {
        name: "Prenatal & Postnatal Massage",
        subtitle: null,
        duration: "45 to 60 min",
        price: "£120",
        contraindicationKey: "prenatal-postnatal",
        calendarUrl: "https://calendar.app.google/ZsAmpyZGnuiGTukW6",
        description:
          "A tailored treatment supporting mothers during and after pregnancy. Gentle techniques relieve back tension and reduce swelling before birth; postnatal sessions focus on recovery and restoring vitality.",
        benefits: ["Relieves back tension", "Reduces swelling", "Enhances circulation", "Deep relaxation"],
      },
    ],
  },
];

// Index global stable pour les data-testid et l'état "expanded", peu
// importe le groupe dans lequel se trouve un soin.
const flatTreatments = groups.flatMap((g) => g.treatments);

export function Services() {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <section id="treatments" className="bg-card">
      <div className="max-w-6xl mx-auto px-6 pt-16 md:pt-24 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-6"
        >
          <div>
            <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-primary mb-4">
              Signature Treatments
            </p>
            <h2 className="font-serif text-4xl md:text-5xl text-[#1A1A1A] font-light leading-tight">
              Each treatment is designed<br />
              <span className="italic">with precision.</span>
            </h2>
          </div>
          <p className="font-sans text-sm text-muted-foreground font-light max-w-xs leading-relaxed">
            Thoughtfully crafted to honour your wellness journey. Every session is tailored, never routine.
          </p>
        </motion.div>
      </div>

      <div className="max-w-6xl mx-auto px-6">
        {groups.map((group) => (
          <div key={group.intent} className="mb-4">
            <div className="flex items-baseline gap-4 pt-10 pb-2">
              <p className="font-sans text-[11px] tracking-[0.15em] uppercase text-muted-foreground">
                {group.intent}
              </p>
              <div className="flex-1 h-px bg-border" />
            </div>

            <div className="divide-y divide-border">
              {group.treatments.map((t) => {
                const i = flatTreatments.indexOf(t);
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.7, delay: (i % 2) * 0.08 }}
                    data-testid={`card-treatment-${i}`}
                  >
                    {/* Row header, always visible, clickable to expand */}
                    <button
                      className="w-full text-left py-8 grid grid-cols-12 gap-4 items-center group"
                      onClick={() => setExpanded(expanded === i ? null : i)}
                      aria-expanded={expanded === i}
                      aria-label={`${expanded === i ? "Collapse" : "Expand"} details for ${t.name}${t.subtitle ? " " + t.subtitle : ""}`}
                    >
                      <div className="col-span-9 md:col-span-7">
                        <h3 className="font-serif text-xl md:text-2xl text-[#1A1A1A] leading-tight">
                          {t.name}
                          {t.subtitle && (
                            <span className="italic text-muted-foreground font-light"> · {t.subtitle}</span>
                          )}
                        </h3>
                      </div>
                      <div className="col-span-2 hidden md:flex items-center gap-4">
                        <span className="font-sans text-xs tracking-[0.1em] text-muted-foreground uppercase">
                          {t.duration}
                        </span>
                      </div>
                      <div className="col-span-2 text-right md:text-left">
                        <span className="font-serif text-xl text-[#1A1A1A] px-3 py-1 border border-primary/30 bg-primary/[0.06] inline-block">{t.price}</span>
                        {"packageNote" in t && t.packageNote && (
                          <span className="block mt-1">
                            <span className="block font-sans text-[9px] tracking-[0.1em] uppercase text-primary">
                              {t.packageNote}
                            </span>
                            {"packageSummary" in t && t.packageSummary && (
                              <span className="block font-sans text-[10px] text-muted-foreground">
                                {t.packageSummary}
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                      <div className="col-span-1 flex justify-end">
                        <span className={`font-sans text-[11px] tracking-widest text-muted-foreground transition-transform duration-300 ${expanded === i ? "rotate-180" : ""}`}>
                          ↓
                        </span>
                      </div>
                    </button>

                    {/* Expanded detail */}
                    <AnimatePresence initial={false}>
                      {expanded === i && (
                        <motion.div
                          key="content"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-10">
                            {/* Details */}
                            <div className="flex flex-col gap-6 max-w-3xl">
                              <div>
                                <p className="font-sans text-sm text-muted-foreground font-light leading-[1.9] mb-6">
                                  {t.description}
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                  {t.benefits.map((b, j) => (
                                    <div key={j} className="flex items-center gap-2">
                                      <span className="w-1 h-1 rounded-full bg-primary flex-shrink-0" />
                                      <span className="font-sans text-xs tracking-[0.08em] text-muted-foreground">
                                        {b}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <div className="flex flex-col sm:flex-row sm:items-stretch gap-4 pt-4 border-t border-border">
                                <div className="flex items-center gap-6 flex-1">
                                  <div>
                                    <p className="font-sans text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-1">Duration</p>
                                    <p className="font-sans text-sm text-foreground">{t.duration}</p>
                                  </div>
                                </div>
                                <div className="flex items-stretch gap-3">
                                  <div className="flex flex-col justify-center px-6 py-3 border border-primary/40 bg-primary/[0.08]">
                                    <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-primary mb-0.5">Investment</p>
                                    <p className="font-serif text-2xl text-[#1A1A1A] leading-none">{t.price}</p>
                                  </div>
                                  <a
                                    href={buildHealthCheckUrl(t.contraindicationKey, t.calendarUrl)}
                                    data-testid={`button-reserve-${i}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      trackBookClick(
                                        `treatment_${t.contraindicationKey}${t.subtitle ? "_" + t.subtitle.toLowerCase().replace(/\s+/g, "-") : ""}`
                                      );
                                    }}
                                    className="font-sans text-xs tracking-[0.2em] uppercase bg-[#1A1A1A] text-[#F7F5F2] px-8 py-3 hover:bg-primary transition-colors duration-300 inline-flex items-center"
                                  >
                                    Reserve →
                                  </a>
                                  {"packageLink" in t && t.packageLink && (
                                    <a
                                      href={t.packageLink}
                                      onClick={(e) => e.stopPropagation()}
                                      className="font-sans text-xs tracking-[0.2em] uppercase border border-primary/40 text-[#1A1A1A] px-8 py-3 hover:bg-primary/[0.08] transition-colors duration-300 inline-flex items-center"
                                    >
                                      {t.packageSummary} →
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="h-24" />
    </section>
  );
}

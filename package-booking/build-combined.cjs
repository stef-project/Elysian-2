#!/usr/bin/env node
/**
 * Regenerates TOUT-EN-UN.gs from the individual .gs files in this folder.
 *
 * TOUT-EN-UN.gs is the file pasted into the live Apps Script editor. Until
 * now it was hand-maintained in parallel with the individual files, checked
 * only for matching FUNCTION NAMES (verify.cjs) — two functions with the
 * same name but different bodies would pass that check silently. This
 * script makes TOUT-EN-UN.gs a generated artifact instead: edit an
 * individual file, run this script, commit the result. `--check` (used by
 * verify.cjs) fails if the committed file doesn't match what this script
 * would produce, catching exact content drift, not just name drift.
 *
 * Usage:
 *   node package-booking/build-combined.cjs          # regenerate and write
 *   node package-booking/build-combined.cjs --check   # verify, no write
 */
const fs = require('fs');
const path = require('path');

const dir = __dirname;

// Fixed order + the exact section labels already used in TOUT-EN-UN.gs.
// Add a new file here (end of the list is fine) when adding one to the
// folder — the script refuses to run if a file exists that isn't listed,
// or if a listed file no longer exists.
const SECTIONS = [
  ['Constants.gs', 'CONSTANTS.gs'],
  ['SheetSchema.gs', 'SheetSchema.gs (initialisation, à lancer une seule fois)'],
  ['Settings.gs', 'Settings.gs'],
  ['Security.gs', 'Security.gs (HMAC-SHA256, codes, rate limiting)'],
  ['DataAccess.gs', 'DataAccess.gs'],
  ['Availability.gs', 'Availability.gs'],
  ['Booking.gs', 'Booking.gs (le cœur : workflow transactionnel)'],
  ['PackageVerification.gs', 'PackageVerification.gs'],
  ['AdminMenu.gs', 'AdminMenu.gs'],
  ['Reconciliation.gs', 'Reconciliation.gs'],
  ['WebApp.gs', "WebApp.gs (point d'entrée HTTP)"],
  ['PackageTemplates.gs', 'PackageTemplates.gs (Phase 2, Étape A — catalogue de forfaits)'],
  ['Payments.gs', 'Payments.gs (Phase 2, Étape A — paiements, calcul brut/frais/net)'],
  ['ClientProfile.gs', 'ClientProfile.gs (Phase 2, Étape A — fiche cliente consolidée)'],
  ['PackageOffers.gs', 'PackageOffers.gs (Phase 2, Étape B — "Proposer un forfait")'],
  ['Notifications.gs', 'Notifications.gs (Phase 2, Étape C — confirmation, rappels, alertes)'],
  ['Dashboard.gs', 'Dashboard.gs (Phase 2, Étape C + Reporting — tableau de bord, historique)'],
  ['CRM.gs', 'CRM.gs (tags, historique des notes, recherche de clientes, parrainage)'],
  ['PromoCodes.gs', 'PromoCodes.gs (croissance clientèle — codes promo attachables à une cliente)'],
  ['PromoCodeClaims.gs', 'PromoCodeClaims.gs (validation codes promo côté booking flow client, /book-chelsea)'],
  ['Portal.gs', 'Portal.gs (portail web : vue cliente + vue admin, lecture seule)'],
  ['Stripe.gs', 'Stripe.gs (achat en ligne d\'un forfait publié, Stripe Checkout)'],
  ['PackageClaims.gs', 'PackageClaims.gs (demande de forfait sans email connu, /claim-package)'],
  ['Waitlist.gs', "Waitlist.gs (liste d'attente quand aucun créneau n'est libre)"],
  ['AbroadRequests.gs', 'AbroadRequests.gs (demandes de réservation à l\'étranger, /book-abroad)'],
  ['Newsletter.gs', 'Newsletter.gs (inscription newsletter → contact Brevo)'],
  ['TreatmentPrices.gs', 'TreatmentPrices.gs (Phase 2 — tarifs à l\'unité, parrainage self-service, /book-session)'],
];

const TOP_HEADER = `/**
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║   ELYSIAN PARIS — Réservation par forfait (V1 + Phase 2 Étapes A/B/C) ║
 * ║                                                                       ║
 * ║   👉 UN SEUL fichier à créer et à coller (au lieu de 27).             ║
 * ║      Suis package-booking/README.md pour la suite (Sheet, calendrier ║
 * ║      dédié, déploiement en Web App).                                 ║
 * ║                                                                       ║
 * ║   🔒 Séparé de gmail-automation/ : aucun fichier, aucune donnée,      ║
 * ║      aucune autorisation en commun avec cette autre automatisation.  ║
 * ║                                                                       ║
 * ║   ⚠️ Ne touche à aucun de tes 6 Appointment Schedules payants         ║
 * ║      existants (Stripe via Google Calendar) — parcours totalement    ║
 * ║      séparé.                                                          ║
 * ║                                                                       ║
 * ║   Phase 2 Étape A (catalogue de forfaits, paiements, fiche cliente)  ║
 * ║   reste 100% côté administration (menu Sheet) : aucune nouvelle      ║
 * ║   route publique, aucun nouveau scope Google, rien d'exposé au site. ║
 * ║                                                                       ║
 * ║   Phase 2 Étape B ("Proposer un forfait") ajoute une route publique  ║
 * ║   (/offer/:offerId), gardée derrière VITE_PACKAGE_OFFER_ENABLED=false║
 * ║   tant que non testée — aucun nouveau scope Google non plus.        ║
 * ║                                                                       ║
 * ║   Phase 2 Étape C (confirmation post-achat, rappels de solde/        ║
 * ║   expiration, alertes de renouvellement admin, tableau de bord) —    ║
 * ║   100% côté administration/emails transactionnels, aucune nouvelle  ║
 * ║   route publique, aucun nouveau scope Google.                       ║
 * ║                                                                       ║
 * ║   ⚙️  FICHIER GÉNÉRÉ — ne pas éditer directement. Modifie le fichier  ║
 * ║      individuel correspondant puis relance :                        ║
 * ║      node package-booking/build-combined.cjs                        ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 */

`;

function sectionHeader(n, label) {
  const bar = '═'.repeat(76);
  return `// ${bar}\n//  SECTION ${n} — ${label}\n// ${bar}\n\n`;
}

function build() {
  const actualFiles = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.gs') && f !== 'TOUT-EN-UN.gs');
  const listedFiles = SECTIONS.map(([f]) => f);

  const missing = actualFiles.filter((f) => !listedFiles.includes(f));
  const stale = listedFiles.filter((f) => !actualFiles.includes(f));
  if (missing.length || stale.length) {
    if (missing.length) console.error(`New .gs file(s) not listed in build-combined.cjs's SECTIONS: ${missing.join(', ')}`);
    if (stale.length) console.error(`SECTIONS lists file(s) that no longer exist: ${stale.join(', ')}`);
    process.exit(1);
  }

  let out = TOP_HEADER;
  SECTIONS.forEach(([file, label], i) => {
    const source = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\s+$/, '');
    out += sectionHeader(i + 1, label);
    out += source;
    out += i === SECTIONS.length - 1 ? '\n' : '\n\n\n';
  });
  return out;
}

function main() {
  const generated = build();
  const outPath = path.join(dir, 'TOUT-EN-UN.gs');

  if (process.argv.includes('--check')) {
    const current = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : '';
    if (current !== generated) {
      console.error(
        'TOUT-EN-UN.gs does not match the output of build-combined.cjs.\n' +
        'Run `node package-booking/build-combined.cjs` and commit the result.'
      );
      process.exit(1);
    }
    console.log(`TOUT-EN-UN.gs matches the generated output (${SECTIONS.length} sections).`);
    return;
  }

  fs.writeFileSync(outPath, generated);
  console.log(`Wrote TOUT-EN-UN.gs (${SECTIONS.length} sections).`);
}

main();

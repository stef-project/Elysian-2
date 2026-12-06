// ─────────────────────────────────────────────────────────────────────────
//  Source unique des liens & coordonnées du site.
//  ⚠️ Modifie UNIQUEMENT ici — tout le site lit ces valeurs.
//     (C'est ce qui a manqué quand le lien "Book Now" est devenu obsolète.)
// ─────────────────────────────────────────────────────────────────────────

// Coordonnées
export const PHONE_E164 = "447742091557"; // format international sans "+"
export const PHONE_DISPLAY = "07742 091557";
export const EMAIL = "info@elysian-institute.com";
export const ADDRESS = "10 Redcliffe Street, Chelsea, London SW10 9DT";

// Identité légale de la société (mentions légales — Companies Act 2006 /
// Trading Disclosures Regulations 2015). "Elysian Paris" est le nom
// commercial ; ceci est l'entité juridique qui l'exploite.
export const COMPANY_LEGAL_NAME = "ELYSIAN-PARIS LTD";
export const COMPANY_NUMBER = "15631370";
export const COMPANY_JURISDICTION = "England and Wales";
// ⚠️ Ceci n'est qu'un changement de texte sur le site. Si c'est aussi la
// nouvelle adresse officielle de l'entreprise, un formulaire AD01 doit être
// déposé séparément auprès de Companies House — ce fichier ne fait rien de
// tel.
export const COMPANY_REGISTERED_OFFICE =
  "10 Redcliffe Street, Westminster Women's Clinic, Chelsea, London, England, SW10 9DT";

// WhatsApp (message pré-rempli par défaut)
export const WHATSAPP_URL =
  `https://wa.me/${PHONE_E164}?text=Hello%20I%20want%20to%20know%20more`;

// Construit un lien WhatsApp avec un message personnalisé.
export const whatsappWith = (text: string) =>
  `https://wa.me/${PHONE_E164}?text=${encodeURIComponent(text)}`;

// Construit un lien e-mail (mailto) pré-rempli.
export const mailtoWith = (subject: string, body: string) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

// Le bouton générique « Book Now » envoie vers la liste des traitements (#treatments),
// où chaque soin a son propre lien Google Calendar qui fonctionne (bouton « Reserve »).
// L'ancien lien unique ("...Vdgk5XD1apxPp36U6") avait été supprimé côté Google
// et affichait "Appointment not found".
export const BOOKING_URL = "/#treatments";

// Studio King's Road (Chelsea) : un seul créneau disponible, le vendredi,
// 60 min (Lymphatic Drainage / Post-Op / Pre & Postnatal — sans distinction
// de zone). Lien Google Calendar dédié, distinct des créneaux du studio
// principal (#treatments) — ne jamais réutiliser BOOKING_URL ici.
export const CHELSEA_BOOKING_URL = "https://calendar.app.google/DQcn1788toE6LCUq7";

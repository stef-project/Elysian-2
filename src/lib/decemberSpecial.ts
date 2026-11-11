// Offre "December Special" (popup) — liée à l'ouverture du nouveau cabinet
// Westminster Women's Clinic, 1er décembre 2026. Active tout le mois de
// décembre 2026, désactivée automatiquement ensuite sans intervention
// manuelle. +00:00 = heure d'hiver britannique (GMT), fixe et sans
// ambiguïté quel que soit le fuseau horaire de la visiteuse.
export const DECEMBER_SPECIAL_START = new Date("2026-12-01T00:00:00+00:00");
export const DECEMBER_SPECIAL_END = new Date("2027-01-01T00:00:00+00:00");

export function isDecemberSpecialActive(): boolean {
  const now = new Date();
  return now >= DECEMBER_SPECIAL_START && now < DECEMBER_SPECIAL_END;
}

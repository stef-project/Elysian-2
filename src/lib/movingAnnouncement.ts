// Annonce du déménagement vers Westminster Women's Clinic (Chelsea),
// effectif le 1er décembre 2026. Affichée dès maintenant (annonce à
// l'avance) et jusqu'à la fin de l'offre "10% off" de décembre — ensuite
// désactivée automatiquement, sans intervention manuelle.
export const MOVING_ANNOUNCEMENT_END = new Date("2027-01-01T00:00:00+00:00");

export function isMovingAnnouncementActive(): boolean {
  return new Date() < MOVING_ANNOUNCEMENT_END;
}

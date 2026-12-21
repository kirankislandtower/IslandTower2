const portraits = new Set([
  '/images/project-illustrations/jvt-tank-installation.webp',
  '/images/project-illustrations/difc-trial-pit-excavation.webp',
  '/images/project-illustrations/mep-corridor-interior.webp',
  '/images/project-illustrations/excavation-team-trench.webp',
  '/images/project-illustrations/rooftop-cooling-equipment.webp',
  '/images/project-illustrations/weld-inspection-tecom.webp',
  '/images/project-illustrations/saadiyat-pump-skid.webp',
]);

export function isPortraitIllustration(src: string) {
  return portraits.has(src);
}

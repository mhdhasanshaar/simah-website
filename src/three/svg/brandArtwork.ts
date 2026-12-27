import agency from '../../assets/logos/simah-agency.svg?raw';
import studio from '../../assets/logos/simah-studio.svg?raw';
import training from '../../assets/logos/simah-training.svg?raw';
import podcast from '../../assets/logos/simah-podcast.svg?raw';
import type { DivisionId } from '../../config/universeData';
import { headerIconSvg } from './svgSanitizer';

export const brandArtwork = { agency, studio, training, podcast };
const masks = new Map<DivisionId, string>();

export function iconMask(id: DivisionId) {
  const cached = masks.get(id);
  if (cached) return cached;
  const mask = 'url("data:image/svg+xml,' + encodeURIComponent(headerIconSvg(id, brandArtwork[id])) + '")';
  masks.set(id, mask);
  return mask;
}

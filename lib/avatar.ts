// Système d'avatars — palette, formes, accessoires, expressions.
//
// IMPORTANT : ceci ne touche à rien côté serveur. Les 3 colonnes existantes
// (avatar_color, avatar_eyes, avatar_mouth) restent de simples entiers sans
// contrainte en base ; on encode plusieurs traits dans chacune et on décode
// ici, côté client, uniquement. Aucune migration SQL. Les avatars déjà
// enregistrés restent valides : le décodage par modulo retombe toujours sur
// une combinaison correcte (forme ronde, sans accessoire, dégradé uni).

export interface AvatarConfig {
  color: number;
  eyes: number;
  mouth: number;
}

export interface Palette {
  name: string;
  from: string;
  to: string;
}

export const PALETTES: Palette[] = [
  { name: 'Mangue', from: '#FF7A45', to: '#FFC531' },
  { name: 'Fraise', from: '#FF4D6D', to: '#FF8FA3' },
  { name: 'Raisin', from: '#8E2DE2', to: '#C77DFF' },
  { name: 'Lagon', from: '#00C2D1', to: '#5CFFE1' },
  { name: 'Citron', from: '#B4E600', to: '#FFF176' },
  { name: 'Myrtille', from: '#3A0CA3', to: '#4361EE' },
  { name: 'Pêche', from: '#FF9E9E', to: '#FFD3B0' },
  { name: 'Menthe', from: '#00E39A', to: '#6BFFB8' },
  { name: 'Bubblegum', from: '#F72585', to: '#FF9FE5' },
  { name: 'Braise', from: '#D00000', to: '#FF7B00' },
];

export const GRADIENT_STYLES = ['solid', 'diagonal', 'radial', 'duo'] as const;
export type GradientStyle = (typeof GRADIENT_STYLES)[number];

export const SHAPES = ['blob', 'circle', 'squircle', 'hexagon', 'diamond'] as const;
export type Shape = (typeof SHAPES)[number];

export const ACCESSORIES = ['none', 'headphones', 'cap', 'shades', 'bow', 'party'] as const;
export type Accessory = (typeof ACCESSORIES)[number];

export const EYE_STYLES = ['dot', 'round', 'wink', 'sleepy', 'star', 'heart'] as const;
export type EyeStyle = (typeof EYE_STYLES)[number];

export const MOUTH_STYLES = ['smile', 'grin', 'smirk', 'o', 'cat', 'tongue'] as const;
export type MouthStyle = (typeof MOUTH_STYLES)[number];

const wrap = (n: number, len: number) => ((Math.trunc(n) % len) + len) % len;

export interface DecodedAvatar {
  palette: Palette;
  gradient: GradientStyle;
  shape: Shape;
  accessory: Accessory;
  eye: EyeStyle;
  mouth: MouthStyle;
}

export interface DecodedAvatarIndices {
  paletteIndex: number;
  gradientIndex: number;
  shapeIndex: number;
  eyeIndex: number;
  accessoryIndex: number;
  mouthIndex: number;
}

/** Décodage en indices bruts — base de vérité unique, aucune recherche par référence.
 *  L'encodage utilise un pas de 10 (traitB * 10 + traitA), donc le trait "unité"
 *  DOIT se décoder avec % 10 : tout autre modulo ferait déteindre un trait sur l'autre. */
export function decodeAvatarIndices(cfg: AvatarConfig): DecodedAvatarIndices {
  return {
    paletteIndex: wrap(cfg.color % 10, PALETTES.length),
    gradientIndex: wrap(Math.trunc(cfg.color / 10), GRADIENT_STYLES.length),
    shapeIndex: wrap(Math.trunc(cfg.eyes / 10), SHAPES.length),
    eyeIndex: wrap(cfg.eyes % 10, EYE_STYLES.length),
    accessoryIndex: wrap(Math.trunc(cfg.mouth / 10), ACCESSORIES.length),
    mouthIndex: wrap(cfg.mouth % 10, MOUTH_STYLES.length),
  };
}

export function decodeAvatar(cfg: AvatarConfig): DecodedAvatar {
  const idx = decodeAvatarIndices(cfg);
  return {
    palette: PALETTES[idx.paletteIndex],
    gradient: GRADIENT_STYLES[idx.gradientIndex],
    shape: SHAPES[idx.shapeIndex],
    accessory: ACCESSORIES[idx.accessoryIndex],
    eye: EYE_STYLES[idx.eyeIndex],
    mouth: MOUTH_STYLES[idx.mouthIndex],
  };
}

export function encodeAvatar(parts: {
  paletteIndex: number;
  gradientIndex: number;
  shapeIndex: number;
  eyeIndex: number;
  accessoryIndex: number;
  mouthIndex: number;
}): AvatarConfig {
  return {
    color: parts.paletteIndex + parts.gradientIndex * 10,
    eyes: parts.shapeIndex * 10 + parts.eyeIndex,
    mouth: parts.accessoryIndex * 10 + parts.mouthIndex,
  };
}

export function randomAvatar(): AvatarConfig {
  return encodeAvatar({
    paletteIndex: Math.floor(Math.random() * PALETTES.length),
    gradientIndex: Math.floor(Math.random() * GRADIENT_STYLES.length),
    shapeIndex: Math.floor(Math.random() * SHAPES.length),
    eyeIndex: Math.floor(Math.random() * EYE_STYLES.length),
    accessoryIndex: Math.floor(Math.random() * ACCESSORIES.length),
    mouthIndex: Math.floor(Math.random() * MOUTH_STYLES.length),
  });
}

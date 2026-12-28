export interface QuantumAuraProfile {
  id: string;
  name: string;
  baseHue: number; // 0 - 360 degrees
  saturation: number; // 0 - 100%
  lightness: number; // 20 - 85%
  hex: string;
  chakra: string;
  chakraSanskrit: string;
  frequencyHz: number;
  archetype: string;
  essence: string;
  leftColor: string;
  rightColor: string;
  centerColor: string;
  glowColor: string;
  lastUpdated: number;
}

export interface AuraPreset {
  id: string;
  name: string;
  hue: number;
  saturation: number;
  lightness: number;
  hex: string;
  chakra: string;
  chakraSanskrit: string;
  frequencyHz: number;
  archetype: string;
  essence: string;
  icon: string;
}

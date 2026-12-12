import type { Locale, Product } from '../../types/commerce';

export type ArRoomPreset = 'dining' | 'terrace' | 'studio';
export type RoomAmbiancePreset = 'daylight' | 'dusk' | 'evening' | 'midnight';

export interface AmbianceConfig {
  id: RoomAmbiancePreset;
  labelEn: string;
  labelAr: string;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  keyFillHex: number;
  keyFillIntensity: number;
  envIntensity: number;
  exposure: number;
  causticMultiplier: number;
  wallTintHex: Record<ArRoomPreset, number>;
  floorTintHex: Record<ArRoomPreset, number>;
  bgTintHex: Record<ArRoomPreset, number>;
}

export const ROOM_AMBIANCE_PRESETS: Record<RoomAmbiancePreset, AmbianceConfig> = {
  daylight: {
    id: 'daylight',
    labelEn: 'Daylight',
    labelAr: 'ضوء النهار',
    hemiSkyHex: 0xfff8ee,
    hemiGroundHex: 0x8b7b6b,
    hemiIntensity: 1.25,
    keyFillHex: 0xfff6e5,
    keyFillIntensity: 1.15,
    envIntensity: 1.15,
    exposure: 1.08,
    causticMultiplier: 0.42,
    wallTintHex: { dining: 0xece3d3, terrace: 0xf4eee4, studio: 0x4b4239 },
    floorTintHex: { dining: 0x624f3f, terrace: 0x8c7f70, studio: 0x352e28 },
    bgTintHex: { dining: 0xdfd5c5, terrace: 0xd9d2c5, studio: 0x2c2621 },
  },
  dusk: {
    id: 'dusk',
    labelEn: 'Golden Dusk',
    labelAr: 'الغروب الذهبي',
    hemiSkyHex: 0xf4d2ae,
    hemiGroundHex: 0x4f3e32,
    hemiIntensity: 0.72,
    keyFillHex: 0xffcfa0,
    keyFillIntensity: 0.62,
    envIntensity: 0.9,
    exposure: 1.05,
    causticMultiplier: 0.85,
    wallTintHex: { dining: 0xdccbb4, terrace: 0xe3d4c2, studio: 0x383029 },
    floorTintHex: { dining: 0x4b3c30, terrace: 0x6f6152, studio: 0x28221e },
    bgTintHex: { dining: 0x312620, terrace: 0x382d24, studio: 0x1e1916 },
  },
  evening: {
    id: 'evening',
    labelEn: 'Warm Evening',
    labelAr: 'أمسية دافئة',
    hemiSkyHex: 0xe6d3bc,
    hemiGroundHex: 0x2d241e,
    hemiIntensity: 0.36,
    keyFillHex: 0xffd7ab,
    keyFillIntensity: 0.28,
    envIntensity: 0.72,
    exposure: 1.04,
    causticMultiplier: 1.18,
    wallTintHex: { dining: 0xd4c7b4, terrace: 0xdcd3c4, studio: 0x2e2722 },
    floorTintHex: { dining: 0x3e3228, terrace: 0x5c5045, studio: 0x201b17 },
    bgTintHex: { dining: 0x1e1916, terrace: 0x25201b, studio: 0x151210 },
  },
  midnight: {
    id: 'midnight',
    labelEn: 'Midnight Glow',
    labelAr: 'إضاءة ليلية',
    hemiSkyHex: 0xaab4c4,
    hemiGroundHex: 0x14110f,
    hemiIntensity: 0.16,
    keyFillHex: 0xc2cde0,
    keyFillIntensity: 0.14,
    envIntensity: 0.5,
    exposure: 1.06,
    causticMultiplier: 1.48,
    wallTintHex: { dining: 0xbcae9a, terrace: 0xc4b9a8, studio: 0x231e1a },
    floorTintHex: { dining: 0x2c231c, terrace: 0x3f3730, studio: 0x171411 },
    bgTintHex: { dining: 0x110e0c, terrace: 0x131110, studio: 0x0d0b0a },
  },
};

export const CEILING_HEIGHT_PRESETS: Array<{
  cm: number;
  labelEn: string;
  labelAr: string;
}> = [
  { cm: 270, labelEn: '2.7m Apt', labelAr: '٢.٧ م شقة' },
  { cm: 300, labelEn: '3.0m Living', labelAr: '٣.٠ م معيشة' },
  { cm: 360, labelEn: '3.6m Villa', labelAr: '٣.٦ م فيلا' },
  { cm: 420, labelEn: '4.2m Loft', labelAr: '٤.٢ م مزدوج' },
];

export interface FinishPalette {
  label: string;
  glassPrimaryHex: number;
  glassSecondaryHex: number;
  brassHex: number;
  brassRoughness: number;
  glassOpacity: number;
  emissiveTintHex: number;
}

export interface ProductArDefaults {
  archetype: 'chandelier' | 'pendant_trio' | 'cascade' | 'sconce' | 'lantern';
  defaultDiameterCm: number;
  minDiameterCm: number;
  maxDiameterCm: number;
  defaultDropCm: number;
  minDropCm: number;
  maxDropCm: number;
  defaultCeilingCm: number;
  baseFixtureHeightCm: number;
  defaultRoomPreset: ArRoomPreset;
}

export const KELVIN_PRESETS: Array<{
  kelvin: 2200 | 2700 | 3000;
  labelEn: string;
  labelAr: string;
  hex: number;
  cssHex: string;
}> = [
  {
    kelvin: 2200,
    labelEn: '2200K Candle',
    labelAr: '٢٢٠٠ كلفن دافئ جداً',
    hex: 0xffb15e,
    cssHex: '#FFB15E',
  },
  {
    kelvin: 2700,
    labelEn: '2700K Studio',
    labelAr: '٢٧٠٠ كلفن دافئ',
    hex: 0xffd296,
    cssHex: '#FFD296',
  },
  {
    kelvin: 3000,
    labelEn: '3000K Neutral',
    labelAr: '٣٠٠٠ كلفن معتدل',
    hex: 0xffe8c8,
    cssHex: '#FFE8C8',
  },
];

export function isSuspendedLuminaire(product: Product): boolean {
  return (
    product.category === 'Chandeliers' ||
    product.category === 'Pendant Lighting' ||
    product.category === 'Bespoke Installations'
  );
}

export function supportsLuminaireAR(product: Product): boolean {
  return product.category !== 'Decorative Glassware';
}

export function getArDefaultsForProduct(product: Product): ProductArDefaults {
  if (product.category === 'Bespoke Installations' || product.slug.includes('cascade')) {
    return {
      archetype: 'cascade',
      defaultDiameterCm: 150,
      minDiameterCm: 90,
      maxDiameterCm: 320,
      defaultDropCm: 190,
      minDropCm: 100,
      maxDropCm: 340,
      defaultCeilingCm: 420,
      baseFixtureHeightCm: 140,
      defaultRoomPreset: 'studio',
    };
  }
  if (product.category === 'Pendant Lighting' || product.slug.includes('pendant')) {
    return {
      archetype: 'pendant_trio',
      defaultDiameterCm: 72,
      minDiameterCm: 40,
      maxDiameterCm: 135,
      defaultDropCm: 120,
      minDropCm: 55,
      maxDropCm: 240,
      defaultCeilingCm: 300,
      baseFixtureHeightCm: 48,
      defaultRoomPreset: 'dining',
    };
  }
  if (product.category === 'Wall Lighting' || product.slug.includes('sconce')) {
    return {
      archetype: 'sconce',
      defaultDiameterCm: 28,
      minDiameterCm: 18,
      maxDiameterCm: 55,
      defaultDropCm: 120, // Mounting height offset from ceiling -> used cleanly for sconce elevation
      minDropCm: 70,
      maxDropCm: 200,
      defaultCeilingCm: 300,
      baseFixtureHeightCm: 38,
      defaultRoomPreset: 'terrace',
    };
  }
  if (product.category === 'Decorative Lighting' || product.slug.includes('lantern')) {
    return {
      archetype: 'lantern',
      defaultDiameterCm: 30,
      minDiameterCm: 20,
      maxDiameterCm: 60,
      defaultDropCm: 105,
      minDropCm: 55,
      maxDropCm: 200,
      defaultCeilingCm: 300,
      baseFixtureHeightCm: 42,
      defaultRoomPreset: 'terrace',
    };
  }
  return {
    archetype: 'chandelier',
    defaultDiameterCm: 80,
    minDiameterCm: 50,
    maxDiameterCm: 165,
    defaultDropCm: 110,
    minDropCm: 55,
    maxDropCm: 230,
    defaultCeilingCm: 300,
    baseFixtureHeightCm: 74,
    defaultRoomPreset: 'dining',
  };
}

export function resolveFinishPalette(finishName: string): FinishPalette {
  const f = finishName.toLowerCase();

  if (f.includes('seafoam') || f.includes('cobalt')) {
    return {
      label: finishName,
      glassPrimaryHex: 0x5ca49e,
      glassSecondaryHex: 0x2a5487,
      brassHex: 0xc29855,
      brassRoughness: 0.34,
      glassOpacity: 0.56,
      emissiveTintHex: 0x8be0d4,
    };
  }
  if (f.includes('turquoise') || f.includes('teal')) {
    return {
      label: finishName,
      glassPrimaryHex: 0x2f8583,
      glassSecondaryHex: 0x62b4ad,
      brassHex: 0xb98a49,
      brassRoughness: 0.38,
      glassOpacity: 0.58,
      emissiveTintHex: 0x76d6cf,
    };
  }
  if (f.includes('olive')) {
    return {
      label: finishName,
      glassPrimaryHex: 0xd0893e,
      glassSecondaryHex: 0x6f7b4c,
      brassHex: 0xb58644,
      brassRoughness: 0.4,
      glassOpacity: 0.58,
      emissiveTintHex: 0xf4b668,
    };
  }
  if (f.includes('clear') || f.includes('bespoke')) {
    return {
      label: finishName,
      glassPrimaryHex: 0xeaf0ed,
      glassSecondaryHex: 0xd8a864,
      brassHex: 0xc79e5b,
      brassRoughness: 0.32,
      glassOpacity: 0.48,
      emissiveTintHex: 0xffdfa8,
    };
  }
  if (f.includes('bronze') || f.includes('oxidized')) {
    return {
      label: finishName,
      glassPrimaryHex: 0xd99241,
      glassSecondaryHex: 0xb8702b,
      brassHex: 0x6f5742,
      brassRoughness: 0.52,
      glassOpacity: 0.6,
      emissiveTintHex: 0xffb967,
    };
  }

  return {
    label: finishName,
    glassPrimaryHex: 0xd88d3a,
    glassSecondaryHex: 0xc47b2e,
    brassHex: 0xbd904e,
    brassRoughness: 0.36,
    glassOpacity: 0.58,
    emissiveTintHex: 0xffc070,
  };
}

export function getSuggestedRoomNote(
  diameterCm: number,
  clearanceCm: number,
  ceilingCm: number,
  locale: Locale,
  isWallMounted = false,
): string {
  const minRoomMeters = ((diameterCm / 100) * 3.4).toFixed(1);
  if (isWallMounted) {
    return locale === 'ar'
      ? `ارتفاع التثبيت على الحائط ${clearanceCm} سم من الأرض · مثالي لإبراز الملمس الجداري`
      : `Wall mounting center at ${clearanceCm} cm above floor · Casts upward & downward wall wash`;
  }
  if (locale === 'ar') {
    if (clearanceCm < 195 && clearanceCm >= 145) {
      return `مثالي فوق طاولة طعام (سقف ${(ceilingCm / 100).toFixed(1)} م) · ينصح بغرفة ${minRoomMeters} م+`;
    }
    if (clearanceCm < 145) {
      return `خلوص منخفض (${clearanceCm} سم) — يوصى بتقليل الهبوط أو وضعه فوق طاولة وسط`;
    }
    return `خلوص حركة مريح (${clearanceCm} سم) · مناسب لغرفة ${minRoomMeters}×${minRoomMeters} م`;
  }

  if (clearanceCm < 195 && clearanceCm >= 145) {
    return `Calibrated over dining table (${(ceilingCm / 100).toFixed(1)}m ceiling) · ${minRoomMeters}m+ room`;
  }
  if (clearanceCm < 145) {
    return `Low floor clearance (${clearanceCm} cm) — center directly above table or raise drop`;
  }
  return `Walk-under clearance (${clearanceCm} cm) · Ideal for ${minRoomMeters}m × ${minRoomMeters}m spaces`;
}

/**
 * Fixed asset statuses per spec (001-bank-asset-management-mvp).
 * Status lifecycle: REGISTERED → ASSIGNED → IN_REPAIR → WRITTEN_OFF | LOST.
 */
export const ASSET_STATUSES = [
  'REGISTERED',
  'ASSIGNED',
  'IN_REPAIR',
  'WRITTEN_OFF',
  'LOST',
] as const;

export type AssetStatusValue = (typeof ASSET_STATUSES)[number];

/**
 * Predefined asset categories for bank office assets (fixed options per spec).
 */
export const ASSET_CATEGORIES = [
  'IT Equipment',
  'Furniture',
  'Office Equipment',
  'Vehicle',
  'Security Equipment',
  'Other',
] as const;

export type AssetCategoryValue = (typeof ASSET_CATEGORIES)[number];

/**
 * Predefined asset types for bank office assets (fixed options per spec).
 */
export const ASSET_TYPES = [
  'Laptop',
  'Desktop',
  'Monitor',
  'Phone',
  'Tablet',
  'Desk',
  'Chair',
  'Cabinet',
  'Safe',
  'Other',
] as const;

export type AssetTypeValue = (typeof ASSET_TYPES)[number];

import type { BusinessTypeKey } from '@/lib/businessDocumentation';

/** Shared product/catalog wording that changes by vendor business type. */
export type CatalogCopy = {
  pageTitle: string;
  pageSubtitle: string;
  scanLabel: string;
  uploadLabel: string;
  manualLabel: string;
  scanEmptyLabel: string;
  uploadEmptyLabel: string;
  categoryFieldLabel: string;
  vendorCategoryPlaceholder: string;
  /** Prep / delivery estimate — restaurant only for now. */
  showDurationField: boolean;
  durationFieldLabel: string;
};

const BY_TYPE: Record<BusinessTypeKey, CatalogCopy> = {
  Restaurant: {
    pageTitle: 'Add your menu',
    pageSubtitle: 'Choose the easiest way to get your dishes online.',
    scanLabel: 'Scan menu',
    uploadLabel: 'Upload menu file',
    manualLabel: 'Create manually',
    scanEmptyLabel: 'Click to scan',
    uploadEmptyLabel: 'Click to upload',
    categoryFieldLabel: 'Category',
    vendorCategoryPlaceholder: 'e.g. Swallow, Grill',
    showDurationField: true,
    durationFieldLabel: 'Duration',
  },
  Pharmacy: {
    pageTitle: 'Add your products',
    pageSubtitle: 'Choose the easiest way to get your products online.',
    scanLabel: 'Scan list',
    uploadLabel: 'Upload product file',
    manualLabel: 'Create manually',
    scanEmptyLabel: 'Click to scan',
    uploadEmptyLabel: 'Click to upload',
    categoryFieldLabel: 'Category',
    vendorCategoryPlaceholder: 'e.g. Pain relief, Vitamins',
    showDurationField: false,
    durationFieldLabel: 'Duration',
  },
  Shop: {
    pageTitle: 'Add your inventory',
    pageSubtitle: 'Choose the easiest way to get your products online.',
    scanLabel: 'Scan list',
    uploadLabel: 'Upload inventory file',
    manualLabel: 'Create manually',
    scanEmptyLabel: 'Click to scan',
    uploadEmptyLabel: 'Click to upload',
    categoryFieldLabel: 'Category',
    vendorCategoryPlaceholder: 'e.g. Snacks, Household',
    showDurationField: false,
    durationFieldLabel: 'Duration',
  },
  Market: {
    pageTitle: 'Add your inventory',
    pageSubtitle: 'Choose the easiest way to get your products online.',
    scanLabel: 'Scan list',
    uploadLabel: 'Upload inventory file',
    manualLabel: 'Create manually',
    scanEmptyLabel: 'Click to scan',
    uploadEmptyLabel: 'Click to upload',
    categoryFieldLabel: 'Category',
    vendorCategoryPlaceholder: 'e.g. Tomatoes, Grains',
    showDurationField: false,
    durationFieldLabel: 'Duration',
  },
};

export function catalogCopyFor(businessType: BusinessTypeKey | string | null | undefined): CatalogCopy {
  const key = (businessType || 'Restaurant') as BusinessTypeKey;
  return BY_TYPE[key] ?? BY_TYPE.Restaurant;
}

export type PlatformCategory = {
  id: string;
  business_type: string;
  slug: string;
  name: string;
  sort_order: number;
};

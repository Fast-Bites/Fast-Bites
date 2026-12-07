import type { BusinessRegistrationSummary, VendorProfile } from './api';
import { vendorApi } from './api';
import { hasCatalogSetupBypass } from './menuSetup';

export type VendorVerificationStage =
  | 'registration'
  | 'documentation'
  | 'pending_review'
  | 'verified';

export type VendorPortalPath =
  | '/dashboard'
  | '/verify-business'
  | '/verify-business/documentation'
  | '/verify-business/catalog';

export function isBusinessVerified(profile: VendorProfile | null | undefined): boolean {
  return profile?.business_verified === true || profile?.verification_stage === 'verified';
}

export function vendorVerificationPath(
  _profile: VendorProfile | null | undefined,
  registration?: BusinessRegistrationSummary | null,
): VendorPortalPath {
  if (!registration?.business_type) return '/verify-business';
  if (!registration.business_details_submitted) return '/verify-business';
  if (!registration.documents_submitted) return '/verify-business/documentation';
  if (!registration.catalog_setup_completed) return '/verify-business/catalog';
  return '/dashboard';
}

export async function resolveVendorPortalPath(
  profile: VendorProfile | null | undefined,
): Promise<VendorPortalPath> {
  const registration = await vendorApi.getBusinessRegistration();
  if (registration.data) {
    if (hasCatalogSetupBypass(registration.data.business_id)) return '/dashboard';
    return vendorVerificationPath(profile, registration.data);
  }

  return '/verify-business';
}

/** @deprecated Use vendorVerificationPath(profile) */
export function vendorPortalPath(profile: VendorProfile | null | undefined): VendorPortalPath {
  return vendorVerificationPath(profile);
}

export function isRegistrationComplete(
  stage: VendorVerificationStage | null | undefined,
): boolean {
  return stage === 'documentation' || stage === 'pending_review' || stage === 'verified';
}

export const VENDOR_ROLE = 'vendor';
const ACTIVE_ROLE_KEY = 'fast_bites_active_role';

export function getActiveRole(): string | null {
  return sessionStorage.getItem(ACTIVE_ROLE_KEY);
}

export function setActiveRole(role: string): void {
  sessionStorage.setItem(ACTIVE_ROLE_KEY, role);
}

export function isVendorRole(role: string | null | undefined): boolean {
  return role === VENDOR_ROLE || role === 'restaurant';
}

import { getActiveRole } from '@/lib/roles';

/** Keep active customer sessions in the customer app; otherwise show role selection. */
export function redirectToCustomerVendorSignIn(): void {
  if (getActiveRole() === 'customer') {
    window.location.assign('/home');
    return;
  }

  sessionStorage.setItem('selected_role', 'vendor');
  window.location.assign('/role-selection');
}

/** @deprecated Use redirectToCustomerVendorSignIn */
export const redirectToCustomerRestaurantSignIn = redirectToCustomerVendorSignIn;

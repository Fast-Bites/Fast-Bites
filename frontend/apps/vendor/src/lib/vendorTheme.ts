import { useEffect, useState } from 'react';

const VENDOR_THEME_KEY = 'vendor-theme';

export type VendorTheme = 'light' | 'dark';

export function useVendorTheme(): [VendorTheme, (theme: VendorTheme) => void] {
  const [theme, setTheme] = useState<VendorTheme>(() =>
    window.localStorage.getItem(VENDOR_THEME_KEY) === 'dark' ? 'dark' : 'light',
  );

  useEffect(() => {
    window.localStorage.setItem(VENDOR_THEME_KEY, theme);
  }, [theme]);

  return [theme, setTheme];
}

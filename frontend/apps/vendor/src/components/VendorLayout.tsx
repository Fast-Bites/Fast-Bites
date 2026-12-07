import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  ClipboardList,
  FileText,
  House,
  LogOut,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Star,
  UserRound,
} from 'lucide-react';
import { vendorApi, vendorAuth } from '@/lib/api';
import { redirectToCustomerVendorSignIn } from '@/lib/customerAuthRedirect';
import { clearVendorOnboardingBypasses } from '@/lib/menuSetup';
import VendorThemeToggle from '@/components/VendorThemeToggle';
import { useVendorTheme } from '@/lib/vendorTheme';

const logoSrc = `${import.meta.env.BASE_URL}logo/Fast bite transparent I.png`;
const navItems = [
  { to: '/dashboard', label: 'Home', icon: House, end: true },
  { to: '/orders', label: 'Orders', icon: ClipboardList, end: false },
  { to: '/menu', label: 'Menu', icon: FileText, end: false },
  { to: '/review', label: 'Ratings', icon: Star, end: false },
  { to: '/inbox', label: 'Message', icon: MessageSquareText, end: false },
] as const;

export default function VendorLayout() {
  const [displayName, setDisplayName] = useState('Vendor');
  const [businessName, setBusinessName] = useState('');
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [theme, setTheme] = useVendorTheme();

  useEffect(() => {
    let cancelled = false;
    void vendorApi.getBusinessRegistration().then((result) => {
      if (cancelled || !result.data) return;
      const owner = result.data.business_owner?.trim();
      const business = result.data.business_name?.trim();
      setDisplayName(owner || business || 'Vendor');
      setBusinessName(business || '');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const handleSignOut = async () => {
    clearVendorOnboardingBypasses();
    await vendorAuth.signOut();
    redirectToCustomerVendorSignIn();
  };

  return (
    <div
      className="vendor-app flex min-h-screen bg-vendor-canvas text-vendor-text"
      data-theme={theme}
    >
      <aside
        className={[
          'sticky top-0 flex h-screen w-16 shrink-0 flex-col items-center bg-[#111111] py-4 min-[500px]:w-[88px] min-[700px]:w-[108px]',
        ].join(' ')}
      >
        <button
          type="button"
          onClick={() => setSidebarOpen((open) => !open)}
          title={sidebarOpen ? 'Hide menu' : 'Show menu'}
          aria-label={sidebarOpen ? 'Hide menu' : 'Show menu'}
          className="flex size-12 items-center justify-center rounded-full bg-[#272727] text-white transition hover:bg-[#383838]"
        >
          {sidebarOpen ? <PanelLeftClose size={22} /> : <PanelLeftOpen size={22} />}
        </button>

        {sidebarOpen ? (
          <>
            <img
              src={logoSrc}
              alt="Fast Bites"
              className="mt-6 size-12 object-contain min-[500px]:size-16"
            />

            <nav className="mt-12 flex flex-1 flex-col items-center gap-5 min-[700px]:gap-7">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  title={label}
                  aria-label={label}
                  className={({ isActive }) =>
                    [
                      'flex size-14 shrink-0 flex-col items-center justify-center gap-1 rounded-full transition min-[500px]:size-16 min-[700px]:size-[68px]',
                      isActive
                        ? 'bg-primary text-white hover:bg-primary'
                        : 'text-[#777777] hover:bg-[#272727] hover:text-white',
                    ].join(' ')
                  }
                >
                  <Icon size={22} strokeWidth={1.8} />
                  <span className="text-[10px] font-medium leading-none min-[700px]:text-xs">
                    {label}
                  </span>
                </NavLink>
              ))}
            </nav>

            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="mb-2 flex size-12 items-center justify-center rounded-full text-primary transition hover:bg-primary/15"
            >
              <LogOut size={20} />
            </button>
          </>
        ) : null}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-vendor-border bg-vendor-header px-3 py-3 backdrop-blur-sm sm:px-6">
          <div className="flex items-center justify-end gap-3">
            <label className="relative min-w-0 flex-1 min-[700px]:max-w-[260px]">
              <Search
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#c0c0c0]"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                className="h-11 w-full rounded-full bg-vendor-search pl-10 pr-4 text-base text-vendor-text outline-none placeholder:text-[#c0c0c0]"
              />
            </label>
            <VendorThemeToggle
              theme={theme}
              onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            />
            <div
              className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#252525] text-white"
              aria-label={`Vendor profile: ${displayName}`}
              title={displayName}
            >
              {initials ? (
                <span className="text-sm font-semibold">{initials}</span>
              ) : (
                <UserRound size={20} />
              )}
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-5 max-[380px]:px-2 sm:px-6">
          <Outlet context={{ search, displayName, businessName }} />
        </main>
      </div>
    </div>
  );
}

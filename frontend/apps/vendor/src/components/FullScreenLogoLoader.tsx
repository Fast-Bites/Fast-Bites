import { useVendorTheme } from '@/lib/vendorTheme';

const APP_LOGO_SRC = '/logo/Fast bite transparent I.png';

const FullScreenLogoLoader: React.FC = () => {
  const [theme] = useVendorTheme();

  return (
    <div
      className="vendor-app vendor-registration relative flex min-h-screen w-full flex-col items-center justify-center bg-vendor-canvas px-8"
      data-theme={theme}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <img
        src={APP_LOGO_SRC}
        alt="Fast Bites"
        className="h-1/2 w-1/2 object-contain animate-zoom-pulse"
      />
    </div>
  );
};

export default FullScreenLogoLoader;

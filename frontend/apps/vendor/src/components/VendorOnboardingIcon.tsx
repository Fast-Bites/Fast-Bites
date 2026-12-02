interface VendorOnboardingIconProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  className?: string;
}

const iconSizes = {
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-6',
} as const;

export default function VendorOnboardingIcon({
  name,
  size = 'md',
  inverted = false,
  className = '',
}: VendorOnboardingIconProps) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}assets/Vendor icons/PNG/${name}`}
      alt=""
      aria-hidden="true"
      className={[
        'vendor-onboarding-icon object-contain',
        iconSizes[size],
        inverted ? 'vendor-onboarding-icon--inverted' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    />
  );
}

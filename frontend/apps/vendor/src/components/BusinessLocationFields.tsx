import { useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import Button from '@/components/Button';
import { FormField, FormTextInput } from '@/components/FormField';
import LocationMapOverlay from '@/components/LocationMapOverlay';
import {
  formatCoordinate,
  parseCoordinateInput,
  type SelectedMapLocation,
} from '@/lib/locationGeocoding';

interface BusinessLocationFieldsProps {
  address: string;
  landmark: string;
  latitude: string;
  longitude: string;
  onAddressChange: (value: string) => void;
  onLandmarkChange: (value: string) => void;
  onLatitudeChange: (value: string) => void;
  onLongitudeChange: (value: string) => void;
  showLandmark?: boolean;
  compact?: boolean;
}

/**
 * Address + landmark only in the UI. Lat/lng are filled from the map picker
 * and sent to the API without showing coordinate fields to the vendor.
 */
export default function BusinessLocationFields({
  address,
  landmark,
  latitude,
  longitude,
  onAddressChange,
  onLandmarkChange,
  onLatitudeChange,
  onLongitudeChange,
  showLandmark = true,
  compact = false,
}: BusinessLocationFieldsProps) {
  const [mapOpen, setMapOpen] = useState(false);

  const initialMapLocation = useMemo<SelectedMapLocation | null>(() => {
    const lat = parseCoordinateInput(latitude);
    const lng = parseCoordinateInput(longitude);
    if (lat == null || lng == null) {
      return null;
    }

    return {
      address: address.trim() || `${formatCoordinate(lat)}, ${formatCoordinate(lng)}`,
      lat,
      lng,
    };
  }, [address, latitude, longitude]);

  const handleMapConfirm = (location: SelectedMapLocation) => {
    onAddressChange(location.address);
    onLatitudeChange(formatCoordinate(location.lat));
    onLongitudeChange(formatCoordinate(location.lng));
    setMapOpen(false);
  };

  return (
    <>
      <div className="space-y-3">
        {!compact ? (
          <Button type="button" variant="primary" onClick={() => setMapOpen(true)}>
            <span className="inline-flex items-center justify-center gap-2">
              <MapPin size={16} />
              Select on map
            </span>
          </Button>
        ) : null}

        <FormField label={compact ? 'Pickup address' : 'Address'} required>
          <div className={compact ? 'relative' : undefined}>
            {compact ? (
              <MapPin
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-vendor-muted"
                aria-hidden
              />
            ) : null}
            <FormTextInput
              type="text"
              value={address}
              onChange={(event) => onAddressChange(event.target.value)}
              placeholder={compact ? '123 Nigeria road, Warri' : '#2 Abc street'}
              required
              className={
                compact
                  ? 'rounded-xl border-vendor-border bg-vendor-input py-2.5 pl-12 pr-20 text-vendor-text placeholder:text-vendor-muted max-[500px]:rounded-lg max-[500px]:pl-12'
                  : ''
              }
            />
            {compact ? (
              <button
                type="button"
                onClick={() => setMapOpen(true)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-medium text-primary"
              >
                Use GPS
              </button>
            ) : null}
          </div>
        </FormField>

        {showLandmark ? (
          <FormField label="Nearest landmark" required>
            <FormTextInput
              type="text"
              value={landmark}
              onChange={(event) => onLandmarkChange(event.target.value)}
              placeholder="Beside XYZ building"
              required
            />
          </FormField>
        ) : null}
      </div>

      <LocationMapOverlay
        open={mapOpen}
        initialLocation={initialMapLocation}
        onClose={() => setMapOpen(false)}
        onConfirm={handleMapConfirm}
      />
    </>
  );
}

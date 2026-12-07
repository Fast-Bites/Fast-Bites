import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import RegistrationTransitionLoader from '@/components/RegistrationTransitionLoader';
import { type BusinessRegistrationFormData } from '@/lib/businessRegistration';
import { setCachedBusinessType } from '@/lib/businessDocumentation';
import { vendorApi, vendorAuth } from '@/lib/api';
import { clearStep4AccessBypass } from '@/lib/menuSetup';
import { resolveVendorPortalPath } from '@/lib/verification';

const MIN_DISPLAY_MS = 2200;

interface RegistrationProcessingState {
  registration: BusinessRegistrationFormData;
}

export default function VerifyBusinessProcessing() {
  const navigate = useNavigate();
  const location = useLocation();
  const processingState = location.state as RegistrationProcessingState | null;
  const formData = processingState?.registration ?? null;
  const startedRef = useRef(false);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    const run = async () => {
      if (!formData) {
        const { data: profile } = await vendorAuth.getProfile();
        if (cancelled) {
          return;
        }
        navigate(await resolveVendorPortalPath(profile ?? null), { replace: true });
        return;
      }

      if (startedRef.current) {
        return;
      }

      startedRef.current = true;
      const startedAt = Date.now();

      const submit = async () => {
        let operationError: string | null = null;

        try {
          const result = await vendorApi.submitBusinessRegistration(formData);
          if (result.error) {
            operationError = result.error;
          } else {
            setCachedBusinessType(formData.businessType);
            clearStep4AccessBypass();
          }
        } catch (caught) {
          operationError =
            caught instanceof Error
              ? caught.message
              : 'Could not complete business registration. Try again.';
        }

        const elapsed = Date.now() - startedAt;
        const waitMs = Math.max(0, MIN_DISPLAY_MS - elapsed);

        timer = window.setTimeout(() => {
          if (cancelled) return;
          if (operationError) {
            setError(operationError);
            return;
          }

          navigate('/verify-business/documentation', {
            replace: true,
            state: {
              businessType: formData.businessType,
              registration: formData,
              forceDocumentation: true,
            },
          });
        }, waitMs);
      };

      void submit();
    };

    void run();

    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [formData, navigate]);

  return (
    <RegistrationTransitionLoader
      destination="Documentation"
      error={error}
      onErrorAction={() =>
        navigate('/verify-business', {
          state: { registration: formData, allowRegistrationEdit: true },
        })
      }
      errorActionLabel="Back to form"
    />
  );
}

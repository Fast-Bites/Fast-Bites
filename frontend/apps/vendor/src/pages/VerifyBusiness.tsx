import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Clock, ChevronDown } from 'lucide-react';
import {
  FormField,
  formFieldGroupClassName,
  formTextareaClassName,
  FormTextInput,
} from '@/components/FormField';
import {
  RegistrationPageHeader,
  RegistrationStepFooter,
} from '@/components/RegistrationHeader';
import RegistrationPageShell from '@/components/RegistrationPageShell';
import FullScreenLogoLoader from '@/components/FullScreenLogoLoader';
import UploadField from '@/components/UploadField';
import type { BusinessRegistrationFormData } from '@/lib/businessRegistration';
import {
  BUSINESS_TYPES,
  type BusinessTypeKey,
} from '@/lib/businessDocumentation';
import VendorOnboardingIcon from '@/components/VendorOnboardingIcon';
import { vendorApi, vendorAuth } from '@/lib/api';
import BusinessActiveHoursFields, {
  DEFAULT_ACTIVE_HOURS,
  activeHoursToPayload,
  activeHoursValidationError,
  createEmptyHoursRange,
  type ActiveHoursValue,
  type Meridiem,
  type WeekdayIndex,
} from '@/components/BusinessActiveHoursFields';
import BusinessLocationFields from '@/components/BusinessLocationFields';
import { parseCoordinateInput } from '@/lib/locationGeocoding';
import { MAX_IMAGE_UPLOAD_BYTES } from '@/lib/uploadLimits';
import { UPLOADS_IN_PROGRESS_MESSAGE } from '@fast-bites/shared';
import { markStep4AccessBypass } from '@/lib/menuSetup';

const BUSINESS_TYPE_OPTIONS: Array<{
  type: BusinessTypeKey;
  title: string;
  description: string;
  icon: string;
}> = [
  {
    type: 'Restaurant',
    title: 'Restaurant',
    description: 'Cooked meals, fast food and drinks',
    icon: 'utensils.png',
  },
  {
    type: 'Pharmacy',
    title: 'Pharmacy',
    description: 'Medicines, health and wellness items',
    icon: 'cross.png',
  },
  {
    type: 'Shop',
    title: 'Shop or market',
    description: 'Groceries, provisions and fresh produce',
    icon: 'store.png',
  },
];

interface RegistrationLocationState {
  registration?: BusinessRegistrationFormData;
}

function parseRegistrationTime(value?: string | null): {
  time: string;
  meridiem: Meridiem;
} {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value ?? '');
  if (!match) return { time: '', meridiem: 'am' };

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute > 59) {
    return { time: '', meridiem: 'am' };
  }
  const displayHour = hour % 12 || 12;

  return {
    time: `${String(displayHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    meridiem: hour >= 12 ? 'pm' : 'am',
  };
}

function daysInRange(startDay: number, endDay: number): WeekdayIndex[] {
  const days: WeekdayIndex[] = [];
  let day = startDay;
  for (let count = 0; count < 7; count += 1) {
    if (day < 0 || day > 6) return [];
    days.push(day as WeekdayIndex);
    if (day === endDay) return days;
    day = (day + 1) % 7;
  }
  return days;
}

function initialActiveHours(
  registration?: BusinessRegistrationFormData,
): ActiveHoursValue {
  const savedRanges = registration?.hourRanges?.length
    ? registration.hourRanges
    : registration?.workingDays?.length
      ? registration.workingDays.map((day) => ({
          startDay: day,
          endDay: day,
          openingTime: registration.openingTime ?? '',
          closingTime: registration.closingTime ?? '',
        }))
      : [];

  if (!savedRanges.length) return DEFAULT_ACTIVE_HOURS;

  const groupedRanges = new Map<string, ActiveHoursValue['ranges'][number]>();
  for (const range of savedRanges) {
    const opening = parseRegistrationTime(range.openingTime);
    const closing = parseRegistrationTime(range.closingTime);
    const key = [
      opening.time,
      opening.meridiem,
      closing.time,
      closing.meridiem,
    ].join('-');
    const existing = groupedRanges.get(key);
    const days = daysInRange(range.startDay, range.endDay);

    if (existing) {
      existing.days = [...new Set([...existing.days, ...days])].sort((a, b) => a - b);
    } else {
      groupedRanges.set(key, {
        ...createEmptyHoursRange(),
        days,
        openingTime: opening.time,
        openingMeridiem: opening.meridiem,
        closingTime: closing.time,
        closingMeridiem: closing.meridiem,
      });
    }
  }

  return { ranges: [...groupedRanges.values()] };
}

function isMissingAdditionalDetails(values: {
  businessOwner: string;
  contactPerson: string;
  email: string;
  landmark: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
}) {
  return Object.values(values).some((value) => !value.trim());
}

export default function VerifyBusiness() {
  const navigate = useNavigate();
  const location = useLocation();
  const registrationState = location.state as RegistrationLocationState | null;
  const savedRegistration = registrationState?.registration;
  const [step, setStep] = useState(savedRegistration ? 2 : 1);
  const [registrationLoading, setRegistrationLoading] = useState(!savedRegistration);
  const [savingBusinessType, setSavingBusinessType] = useState(false);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState(savedRegistration?.businessName ?? '');
  const [description, setDescription] = useState(savedRegistration?.description ?? '');
  const [businessOwner, setBusinessOwner] = useState(savedRegistration?.businessOwner ?? '');
  const [businessType, setBusinessType] = useState<BusinessTypeKey | null>(
    (BUSINESS_TYPES.find((type) => type === savedRegistration?.businessType) ?? null),
  );
  const [activeHours, setActiveHours] = useState<ActiveHoursValue>(() =>
    initialActiveHours(savedRegistration),
  );
  const [phone, setPhone] = useState(savedRegistration?.phone ?? '');
  const [contactPerson, setContactPerson] = useState(savedRegistration?.contactPerson ?? '');
  const [email, setEmail] = useState(savedRegistration?.email ?? '');
  const [address, setAddress] = useState(savedRegistration?.address ?? '');
  const [landmark, setLandmark] = useState(savedRegistration?.landmark ?? '');
  const [latitude, setLatitude] = useState(
    savedRegistration?.latitude == null ? '' : String(savedRegistration.latitude),
  );
  const [longitude, setLongitude] = useState(
    savedRegistration?.longitude == null ? '' : String(savedRegistration.longitude),
  );
  const [bankName, setBankName] = useState(savedRegistration?.bankName ?? '');
  const [accountNumber, setAccountNumber] = useState(savedRegistration?.accountNumber ?? '');
  const [accountName, setAccountName] = useState(savedRegistration?.accountName ?? '');
  const [moreDetailsOpen, setMoreDetailsOpen] = useState(Boolean(savedRegistration));
  const [logoUrl, setLogoUrl] = useState<string | null>(savedRegistration?.logoUrl ?? null);
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(
    savedRegistration?.coverImageUrl ?? null,
  );
  const [logoPreview, setLogoPreview] = useState<string | null>(savedRegistration?.logoUrl ?? null);
  const [coverPreview, setCoverPreview] = useState<string | null>(
    savedRegistration?.coverImageUrl ?? null,
  );
  const [logoUploading, setLogoUploading] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadAccountDetails = async () => {
      const [{ data: session }, profileResult] = await Promise.all([
        vendorAuth.getSession(),
        vendorAuth.getProfile(),
      ]);
      if (cancelled) return;

      const accountEmail = session.session?.user?.email?.trim();
      if (accountEmail) setEmail((current) => current || accountEmail);

      const profile = profileResult.data;
      const profileName = [profile?.first_name, profile?.last_name]
        .filter(Boolean)
        .join(' ')
        .trim();
      if (profileName) {
        setBusinessOwner((current) => current || profileName);
        setContactPerson((current) => current || profileName);
      }
    };

    void loadAccountDetails();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (savedRegistration) return;

    let cancelled = false;
    const loadRegistration = async () => {
      const result = await vendorApi.getBusinessRegistration();
      if (cancelled) return;

      const saved = result.data;
      if (saved) {
        setBusinessId(saved.business_id);
        const savedBusinessType =
          BUSINESS_TYPES.find((type) => type === saved.business_type) ?? null;
        setBusinessType(savedBusinessType);
        setStep(savedBusinessType ? 2 : 1);
        setBusinessName(saved.business_name ?? '');
        setDescription(saved.description ?? '');
        setBusinessOwner(saved.business_owner ?? '');
        setPhone(saved.phone ?? '');
        setContactPerson(saved.contact_person ?? '');
        setEmail(saved.email ?? '');
        setAddress(saved.address ?? '');
        setLandmark(saved.landmark ?? '');
        setLatitude(saved.latitude == null ? '' : String(saved.latitude));
        setLongitude(saved.longitude == null ? '' : String(saved.longitude));
        setBankName(saved.bank_name ?? '');
        setAccountNumber(saved.account_number ?? '');
        setAccountName(saved.account_holder_name ?? '');
        setLogoUrl(saved.logo_url ?? null);
        setCoverImageUrl(saved.cover_image_url ?? null);
        setLogoPreview(saved.logo_url ?? null);
        setCoverPreview(saved.cover_image_url ?? null);
        setMoreDetailsOpen(Boolean(saved.business_details_submitted));
        setActiveHours(
          initialActiveHours({
            businessName: saved.business_name ?? '',
            businessOwner: saved.business_owner ?? '',
            businessType: saved.business_type,
            phone: saved.phone ?? '',
            contactPerson: saved.contact_person ?? '',
            email: saved.email ?? '',
            address: saved.address ?? '',
            landmark: saved.landmark ?? '',
            latitude: saved.latitude,
            longitude: saved.longitude,
            openingTime: saved.opening_time,
            closingTime: saved.closing_time,
            workingDays: saved.working_days,
            hourRanges: saved.hour_ranges?.map((range) => ({
              startDay: range.start_day,
              endDay: range.end_day,
              openingTime: range.opening_time,
              closingTime: range.closing_time,
            })),
            bankName: saved.bank_name ?? '',
            accountNumber: saved.account_number ?? '',
            accountName: saved.account_holder_name ?? '',
          }),
        );
      } else if (result.error && result.error !== 'Business registration not found') {
        setStepError(result.error);
      }

      setRegistrationLoading(false);
    };

    void loadRegistration();
    return () => {
      cancelled = true;
    };
  }, [savedRegistration]);

  const uploadImage = async (file: File, kind: 'logo' | 'cover') => {
    const setUploading = kind === 'logo' ? setLogoUploading : setCoverUploading;
    const setError = kind === 'logo' ? setLogoUploadError : setCoverUploadError;
    const setPreview = kind === 'logo' ? setLogoPreview : setCoverPreview;
    const setUrl = kind === 'logo' ? setLogoUrl : setCoverImageUrl;

    if (!businessName.trim()) {
      setError('Enter the business name before uploading images.');
      return;
    }

    setUploading(true);
    setError(null);
    setPreview(URL.createObjectURL(file));

    const result = await vendorApi.uploadVendorImage(file, kind, {
      businessName: businessName.trim(),
    });
    setUploading(false);

    if (result.error || !result.data) {
      setError(result.error ?? 'Upload failed');
      return;
    }

    setUrl(result.data.url);
    setPreview(result.data.url);
  };

  const handleContinue = async () => {
    if (step === 1) {
      if (!businessType) {
        setStepError('Choose the type of business you sell.');
        return;
      }
      setStepError(null);
      setSavingBusinessType(true);
      const result = await vendorApi.saveBusinessType(businessType);
      setSavingBusinessType(false);
      if (result.error || !result.data) {
        setStepError(result.error ?? 'Could not save your business type. Try again.');
        return;
      }
      setBusinessId(result.data.business_id);
      setStep(2);
      return;
    }

    const requiredValues: Array<[string, string]> = [
      [businessName, 'Business name'],
      [phone, 'Business phone'],
      [address, 'Pickup address'],
      [landmark, 'Nearest landmark'],
      [businessOwner, 'Business owner'],
      [contactPerson, 'Contact person'],
      [email, 'Email'],
      [bankName, 'Bank name'],
      [accountNumber, 'Account number'],
      [accountName, 'Account holder name'],
    ];
    const missingValue = requiredValues.find(([value]) => !value.trim());
    const hoursError = activeHoursValidationError(activeHours);
    const additionalDetailsMissing = isMissingAdditionalDetails({
      businessOwner,
      contactPerson,
      email,
      landmark,
      bankName,
      accountNumber,
      accountName,
    });

    if (additionalDetailsMissing) setMoreDetailsOpen(true);
    if (logoUploading || coverUploading) {
      setStepError(UPLOADS_IN_PROGRESS_MESSAGE);
      return;
    }
    if (missingValue || hoursError) {
      setStepError(missingValue ? `${missingValue[1]} is required.` : hoursError);
      return;
    }

    setStepError(null);
    const hours = activeHoursToPayload(activeHours);
    const payload: BusinessRegistrationFormData = {
      businessName,
      description,
      businessOwner,
      businessType: businessType ?? BUSINESS_TYPES[0],
      logoUrl,
      coverImageUrl,
      phone,
      contactPerson,
      email,
      address,
      landmark,
      latitude: parseCoordinateInput(latitude),
      longitude: parseCoordinateInput(longitude),
      openingTime: hours?.opening_time ?? null,
      closingTime: hours?.closing_time ?? null,
      workingDays: hours?.working_days ?? null,
      hourRanges:
        hours?.hour_ranges.map((range) => ({
          startDay: range.start_day,
          endDay: range.end_day,
          openingTime: range.opening_time,
          closingTime: range.closing_time,
        })) ?? null,
      bankName,
      accountNumber,
      accountName,
    };

    navigate('/verify-business/processing', {
      state: {
        registration: payload,
      },
    });
  };

  const handleSkipDetails = () => {
    if (!businessType) {
      setStepError('Choose the type of business you sell first.');
      return;
    }
    if (businessId) markStep4AccessBypass(businessId);
    navigate('/verify-business/documentation', {
      state: {
        businessType,
        allowDetailsLater: true,
      },
    });
  };

  const goBack = () => {
    if (step > 1) {
      setStep((current) => current - 1);
      setStepError(null);
      return;
    }
    navigate(-1);
  };

  if (registrationLoading) {
    return <FullScreenLogoLoader />;
  }

  return (
    <RegistrationPageShell fillViewport>
      <RegistrationPageHeader
        title={step === 1 ? 'What do you sell?' : 'Tell us about your kitchen'}
        subtitle={
          step === 1
            ? 'Pick your business type. You can add more later.'
            : 'This is what customers see when they find you.'
        }
        activeStep={step}
        totalSteps={4}
        onBack={goBack}
      />

      <section className="relative flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto pb-6 [scrollbar-gutter:stable]">
          {step === 1 ? (
            <div className="space-y-2.5">
              {BUSINESS_TYPE_OPTIONS.map((option) => {
                const selected =
                  option.type === 'Shop'
                    ? businessType === 'Shop' || businessType === 'Market'
                    : businessType === option.type;

                return (
                  <div
                    key={option.type}
                    className={[
                      'rounded-2xl border p-3 transition',
                      selected
                        ? 'border-2 border-primary bg-primary/10'
                        : 'border border-vendor-border/80 bg-vendor-subtle/60',
                    ].join(' ')}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setBusinessType(option.type);
                        setStepError(null);
                      }}
                      aria-pressed={selected}
                      className="flex w-full items-center gap-3 text-left"
                    >
                      <span
                        className={[
                          'flex size-11 shrink-0 items-center justify-center rounded-xl',
                          selected ? 'bg-primary' : 'bg-[#292929]',
                        ].join(' ')}
                      >
                        <VendorOnboardingIcon name={option.icon} size="md" inverted />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-vendor-text">
                          {option.title}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-vendor-muted">
                          {option.description}
                        </span>
                      </span>
                      <span
                        className={[
                          'flex size-5 shrink-0 items-center justify-center rounded-full border',
                          selected
                            ? 'border-primary bg-primary text-white'
                            : 'border-vendor-muted text-transparent',
                        ].join(' ')}
                        aria-hidden
                      >
                        {selected ? <Check size={12} strokeWidth={3} /> : null}
                      </span>
                    </button>

                    {/* {selected && option.type === 'Shop' ? (
                      <div className="ml-[3.5rem] mt-2.5 flex gap-2">
                        {(['Shop', 'Market'] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setBusinessType(type)}
                            aria-pressed={businessType === type}
                            className={[
                              'rounded-full px-3 py-1 text-xs font-medium transition',
                              businessType === type
                                ? 'bg-primary text-white'
                                : 'bg-vendor-subtle text-vendor-muted',
                            ].join(' ')}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    ) : null} */}
                  </div>
                );
              })}

              <div className="flex items-center gap-2 rounded-xl bg-primary/15 px-2.5 py-2 text-[9px] text-vendor-text/80">
                <Clock size={14} className="shrink-0 text-primary" aria-hidden />
                <p>Takes about 5 minutes. You can finish setting up your business in a few steps.</p>
              </div>
            </div>
          ) : (
            <div className={formFieldGroupClassName}>
              <FormField label="Business name" required>
                <FormTextInput
                  type="text"
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  placeholder="Enter here"
                  required
                  className="border-vendor-border bg-vendor-input text-vendor-text placeholder:text-vendor-muted"
                />
              </FormField>

              <FormField label="Business description">
                <textarea
                  value={description}
                  onChange={(event) => {
                    const value = event.target.value;
                    const words = value.trim().split(/\s+/).filter(Boolean);
                    setDescription(words.length > 300 ? words.slice(0, 300).join(' ') : value);
                  }}
                  placeholder="Not more than 300 words"
                  rows={1}
                  className={formTextareaClassName}
                />
              </FormField>

              <FormField label="Business phone" required>
                <FormTextInput
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="0000 000 0000"
                  required
                  className="border-vendor-border bg-vendor-input text-vendor-text placeholder:text-vendor-muted"
                />
              </FormField>
              <FormField label="Email" required>
                      <FormTextInput
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Business email"
                        required
                      />
                    </FormField>

              <BusinessLocationFields
                address={address}
                landmark={landmark}
                latitude={latitude}
                longitude={longitude}
                onAddressChange={setAddress}
                onLandmarkChange={setLandmark}
                onLatitudeChange={setLatitude}
                onLongitudeChange={setLongitude}
                compact
              />

              <div>
                <BusinessActiveHoursFields
                  value={activeHours}
                  onChange={setActiveHours}
                />
              </div>

              <div className="overflow-hidden rounded-xl border border-vendor-border bg-vendor-surface">
                <button
                  type="button"
                  onClick={() => setMoreDetailsOpen((open) => !open)}
                  aria-expanded={moreDetailsOpen}
                  className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left"
                >
                  <span>
                    <span className="block text-sm font-semibold text-vendor-text">
                      More business details
                    </span>
                    <span className="mt-0.5 block text-[10px] text-vendor-muted">
                      Owner, contact, payout and optional images
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="text-[9px] font-medium text-primary">Required</span>
                    <ChevronDown
                      size={16}
                      className={[
                        'text-vendor-muted transition-transform',
                        moreDetailsOpen ? 'rotate-180' : '',
                      ].join(' ')}
                    />
                  </span>
                </button>

                {moreDetailsOpen ? (
                  <div className={`border-t border-vendor-border px-3 py-3 ${formFieldGroupClassName}`}>
                    <div className="space-y-3 border-t border-vendor-border pt-3">
                      <p className="text-xs font-semibold text-vendor-text">Payout account</p>
                      <FormField label="Bank name" required>
                        <FormTextInput
                          type="text"
                          value={bankName}
                          onChange={(event) => setBankName(event.target.value)}
                          placeholder="Bank name"
                          required
                        />
                      </FormField>
                      <FormField label="Account number" required>
                        <FormTextInput
                          type="text"
                          inputMode="numeric"
                          value={accountNumber}
                          onChange={(event) => setAccountNumber(event.target.value)}
                          placeholder="Account number"
                          required
                        />
                      </FormField>
                      <FormField label="Account holder name" required>
                        <FormTextInput
                          type="text"
                          value={accountName}
                          onChange={(event) => setAccountName(event.target.value)}
                          placeholder="Name on the account"
                          required
                        />
                      </FormField>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <UploadField
                        label="Business logo (optional)"
                        maxBytes={MAX_IMAGE_UPLOAD_BYTES}
                        previewUrl={logoPreview}
                        uploading={logoUploading}
                        error={logoUploadError}
                        onFileSelect={(file) => {
                          if (file) void uploadImage(file, 'logo');
                        }}
                        onValidationError={setLogoUploadError}
                      />
                      <UploadField
                        label="Cover image (optional)"
                        maxBytes={MAX_IMAGE_UPLOAD_BYTES}
                        previewUrl={coverPreview}
                        uploading={coverUploading}
                        error={coverUploadError}
                        onFileSelect={(file) => {
                          if (file) void uploadImage(file, 'cover');
                        }}
                        onValidationError={setCoverUploadError}
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {stepError ? (
            <p className="mt-4 text-sm text-red-600" role="alert">
              {stepError}
            </p>
          ) : null}
        </div>

        <div className="relative shrink-0">
          <RegistrationStepFooter
            sticky
            onNext={handleContinue}
            label={savingBusinessType ? 'Saving…' : 'Continue'}
            disabled={savingBusinessType}
            afterButton={
              step === 2 ? (
                <button
                  type="button"
                  onClick={handleSkipDetails}
                  className="mt-3 w-full text-center text-xs text-vendor-muted transition hover:text-vendor-text"
                >
                  I will fill this later
                </button>
              ) : null
            }
          />
        </div>
      </section>
    </RegistrationPageShell>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import CompactUploadZone from '@/components/CompactUploadZone';
import MenuItemRow from '@/components/MenuItemRow';
import MenuSetupOptionList from '@/components/MenuSetupOptionList';
import {
  RegistrationPageHeader,
  RegistrationStepFooter,
} from '@/components/RegistrationHeader';
import RegistrationPageShell from '@/components/RegistrationPageShell';
import ScrollToTopButton from '@/components/ScrollToTopButton';
import { vendorApi } from '@/lib/api';
import {
  getCachedBusinessType,
  setCachedBusinessType,
  type BusinessTypeKey,
} from '@/lib/businessDocumentation';
import { catalogCopyFor } from '@/lib/catalogCopy';
import { resolveVendorPortalPath } from '@/lib/verification';
import {
  MENU_SCAN_ACCEPT,
  MENU_SCAN_ACCEPT_HINT,
  MENU_UPLOAD_ACCEPT,
  MENU_UPLOAD_ACCEPT_HINT,
  createEmptyMenuItem,
  durationToMinutes,
  clearStep4AccessBypass,
  hasStep4AccessBypass,
  isMenuImageFile,
  markCatalogSetupBypass,
  markMenuSetupDone,
  menuFileTypeLabel,
  minutesToDuration,
  parsePriceInput,
  type MenuItemDraft,
  type MenuSetupOptionId,
} from '@/lib/menuSetup';

const SCROLL_TOP_SHOW_AFTER_PX = 120;

export default function MenuSetup() {
  const navigate = useNavigate();
  const location = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showDocumentationLink, setShowDocumentationLink] = useState(false);
  const [businessType, setBusinessType] = useState<BusinessTypeKey | null>(() =>
    getCachedBusinessType(),
  );
  const [catalogReady, setCatalogReady] = useState(() => Boolean(getCachedBusinessType()));
  const [routeChecked, setRouteChecked] = useState(false);
  const [option, setOption] = useState<MenuSetupOptionId | null>('scan');
  const [items, setItems] = useState<MenuItemDraft[]>([
    createEmptyMenuItem(),
    createEmptyMenuItem(),
  ]);
  /** Kept locally for extraction — not uploaded to Cloudinary. */
  const [menuFile, setMenuFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [statusInfo, setStatusInfo] = useState<string | null>(null);
  const menuPickerRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    const checkRoute = async () => {
      const { data: profile } = await vendorApi.getProfile();
      if (cancelled) return;

      const path = await resolveVendorPortalPath(profile ?? null);
      if (cancelled) return;

      if (
        path !== '/verify-business/catalog' &&
        !hasStep4AccessBypass(profile?.business_id)
      ) {
        navigate(path, { replace: true });
        return;
      }

      setRouteChecked(true);
    };

    void checkRoute();
    return () => {
      cancelled = true;
    };
  }, [location.key, navigate]);

  const copy = useMemo(
    () => (businessType ? catalogCopyFor(businessType) : null),
    [businessType],
  );
  const setupOptions = useMemo(
    () =>
      copy
        ? ([
            {
              id: 'scan' as const,
              label: businessType === 'Restaurant' ? 'Scan your menu' : copy.scanLabel,
              description: 'Snap a photo and we will read it for you',
              badge: 'Fastest',
            },
            {
              id: 'upload' as const,
              label: 'Upload a file',
              description: 'PDF, photo or spreadsheet',
            },
            {
              id: 'manual' as const,
              label: businessType === 'Restaurant' ? 'Add dish by dish' : copy.manualLabel,
              description: 'Full control, one item at a time',
            },
          ] as const)
        : [],
    [businessType, copy],
  );

  const showUploadZone = option === 'scan' || option === 'upload';

  useEffect(() => {
    let cancelled = false;

    const loadCatalogContext = async () => {
      const registration = await vendorApi.getBusinessRegistration();
      if (cancelled) {
        return;
      }

      const rawType = registration.data?.business_type;
      const type = rawType
        ? setCachedBusinessType(rawType)
        : getCachedBusinessType() ?? setCachedBusinessType(null);
      setBusinessType(type);
      setShowDocumentationLink(Boolean(registration.data?.documentation_skipped));
      setCatalogReady(true);
    };

    void loadCatalogContext();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) {
      return;
    }

    const onScroll = () => {
      setShowScrollTop(node.scrollTop > SCROLL_TOP_SHOW_AFTER_PX);
    };

    onScroll();
    node.addEventListener('scroll', onScroll, { passive: true });
    return () => node.removeEventListener('scroll', onScroll);
  }, [option, catalogReady]);

  const hasSavableItems = useMemo(
    () => items.some((item) => item.name.trim() && parsePriceInput(item.price) != null),
    [items],
  );

  const canProceed = useMemo(() => {
    if (!option || extracting || saving) {
      return false;
    }
    if (showUploadZone) {
      return Boolean(menuFile) && hasSavableItems;
    }
    return hasSavableItems;
  }, [extracting, hasSavableItems, menuFile, option, saving, showUploadZone]);

  const uploadAccept = useMemo(
    () => (option === 'upload' ? MENU_UPLOAD_ACCEPT : MENU_SCAN_ACCEPT),
    [option],
  );

  const uploadAcceptHint = useMemo(
    () => (option === 'upload' ? MENU_UPLOAD_ACCEPT_HINT : MENU_SCAN_ACCEPT_HINT),
    [option],
  );

  const clearMenuFile = () => {
    setMenuFile(null);
    setImagePreviewUrl((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }
      return null;
    });
    setUploadError(null);
  };

  const handleOptionChange = (next: MenuSetupOptionId) => {
    setOption(next);
    clearMenuFile();
    setSaveError(null);
    setStatusInfo(null);
    setItems([createEmptyMenuItem(), createEmptyMenuItem()]);
  };

  const finishMenuSetup = async () => {
    const result = await vendorApi.completeCatalogSetup();
    if (result.error || !result.data) {
      setSaveError(result.error ?? 'Could not save your catalog progress. Try again.');
      return;
    }
    markMenuSetupDone();
    markCatalogSetupBypass(result.data.business_id);
    clearStep4AccessBypass();
    navigate('/dashboard', { replace: true });
  };

  const skipMenuSetup = async () => {
    if (skipping || saving || extracting) return;

    setSkipping(true);
    setSaveError(null);
    const result = await vendorApi.completeCatalogSetup(true);
    setSkipping(false);

    if (result.error || !result.data) {
      setSaveError(result.error ?? 'Could not save your progress. Try again.');
      return;
    }

    markCatalogSetupBypass(result.data.business_id);
    clearStep4AccessBypass();
    navigate('/dashboard', { replace: true });
  };

  const goToDocumentation = () => {
    navigate('/verify-business/documentation', {
      state: {
        businessType,
        returningFromMenu: true,
        readOnly: !showDocumentationLink,
      },
    });
  };

  const removeItem = (index: number) => {
    setItems((current) => {
      if (current.length <= 1) {
        return [createEmptyMenuItem()];
      }
      return current.filter((_, i) => i !== index);
    });
  };

  const runExtract = async (file: File) => {
    setExtracting(true);
    setUploadError(null);
    setSaveError(null);
    setStatusInfo(`Reading ${file.name}…`);
    const result = await vendorApi.extractCatalogItems(file);
    setExtracting(false);

    if (result.error) {
      setStatusInfo(null);
      setUploadError(
        typeof result.error === 'string' ? result.error : 'Could not read items from file.',
      );
      return;
    }

    const extracted = result.data?.items ?? [];
    if (!extracted.length) {
      setStatusInfo(result.data?.message ?? 'No products found.');
      setUploadError('No products found. Try a clearer image or enter items manually.');
      setItems([createEmptyMenuItem(), createEmptyMenuItem()]);
      return;
    }

    const withModifiers = extracted.filter((row) => (row.modifiers ?? []).some((m) => m.options?.length)).length;
    setStatusInfo(
      result.data?.message ??
        `Found ${extracted.length} item(s)${withModifiers ? `; ${withModifiers} with modifiers.` : '.'}`,
    );
    setItems(
      extracted.map((row) => ({
        ...createEmptyMenuItem(),
        name: row.name,
        price: String(row.price),
        vendorCategory: row.vendor_category?.trim() || '',
        duration: copy?.showDurationField
          ? minutesToDuration(row.delivery_time)
          : '',
        modifiers: (row.modifiers ?? []).filter(
          (m) => m.options?.length && m.group.toLowerCase() !== 'size',
        ),
      })),
    );
  };

  const handleUpload = (file: File | null) => {
    if (!file) {
      return;
    }

    setUploadError(null);
    setImagePreviewUrl((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }
      return isMenuImageFile(file) ? URL.createObjectURL(file) : null;
    });
    setMenuFile(file);
    void runExtract(file);
  };

  const updateItem = (index: number, next: MenuItemDraft) => {
    setItems((current) => current.map((item, i) => (i === index ? next : item)));
  };

  const handleNext = async () => {
    if (!canProceed || saving) {
      return;
    }

    const payload = items.flatMap((item) => {
      const name = item.name.trim();
      const price = parsePriceInput(item.price);
      if (!name || price == null) {
        return [];
      }
      return [
        {
          name,
          price,
          vendor_category: item.vendorCategory.trim() || null,
          delivery_time: copy?.showDurationField
            ? durationToMinutes(item.duration)
            : null,
          modifiers: item.modifiers?.length ? item.modifiers : undefined,
        },
      ];
    });

    if (!payload.length) {
      setSaveError('Add at least one item with name and price.');
      return;
    }

    setSaving(true);
    setSaveError(null);
    setStatusInfo(`Saving ${payload.length} item(s)…`);
    const result = await vendorApi.createCatalogItems(payload);
    setSaving(false);

    if (result.error) {
      setStatusInfo(null);
      setSaveError(
        typeof result.error === 'string' ? result.error : 'Failed to save catalog items.',
      );
      return;
    }

    setStatusInfo(
      result.data?.message ??
        `Saved ${result.data?.created_count ?? payload.length} item(s).`,
    );
    await finishMenuSetup();
  };

  const handleMenuAction = () => {
    if (showUploadZone && !menuFile) {
      menuPickerRef.current?.click();
      return;
    }
    void handleNext();
  };

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!routeChecked || !catalogReady || !copy) {
    return (
      <RegistrationPageShell fillViewport>
        <RegistrationPageHeader
          title={copy?.pageTitle ?? catalogCopyFor(businessType).pageTitle}
          subtitle={copy?.pageSubtitle ?? catalogCopyFor(businessType).pageSubtitle}
          activeStep={4}
          totalSteps={4}
          onBack={goToDocumentation}
        />
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <p className="text-base text-vendor-muted">Loading…</p>
        </div>
      </RegistrationPageShell>
    );
  }

  const nextLabel = extracting
    ? 'Reading…'
    : saving
      ? 'Saving…'
      : showUploadZone && !menuFile
        ? option === 'scan'
          ? 'Scan my menu'
          : 'Upload a file'
        : option === 'manual'
          ? 'Continue'
          : 'Save menu';
  const menuActionDisabled =
    extracting ||
    saving ||
    (option === 'manual' ? !hasSavableItems : Boolean(menuFile) && !hasSavableItems);

  return (
    <RegistrationPageShell fillViewport>
      <RegistrationPageHeader
        title={copy.pageTitle}
        subtitle={copy.pageSubtitle}
        activeStep={4}
        totalSteps={4}
        onBack={goToDocumentation}
      />

      <section className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto pb-6 [scrollbar-gutter:stable]"
        >
          <MenuSetupOptionList
            value={option}
            options={setupOptions}
            onChange={handleOptionChange}
          />

          <input
            ref={menuPickerRef}
            type="file"
            accept={uploadAccept}
            capture={option === 'scan' ? 'environment' : undefined}
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              event.target.value = '';
              handleUpload(file);
            }}
            aria-label={option === 'scan' ? 'Scan your menu' : 'Upload a menu file'}
          />

          {showUploadZone && menuFile ? (
            <CompactUploadZone
              key={option}
              variant={option === 'scan' ? 'scan' : 'upload'}
              accept={uploadAccept}
              acceptHint={uploadAcceptHint}
              capture={option === 'scan' ? 'environment' : undefined}
              emptyLabel={option === 'scan' ? copy.scanEmptyLabel : copy.uploadEmptyLabel}
              previewUrl={imagePreviewUrl}
              fileName={imagePreviewUrl ? null : menuFile.name}
              fileTypeLabel={
                imagePreviewUrl ? null : menuFileTypeLabel(menuFile)
              }
              error={uploadError}
              onFileSelect={handleUpload}
            />
          ) : null}

          <article className="rounded-2xl border border-vendor-border bg-vendor-surface p-3">
            <h2 className="mb-2 text-xs font-semibold text-vendor-text">
              You are almost live
            </h2>
            <ul className="space-y-2">
              {[
                'Business details',
                showDocumentationLink ? 'Documents to review' : 'Documents in review',
                'Menu',
              ].map((label, index) => {
                const complete = index < 2;
                return (
                  <li
                    key={label}
                    className={[
                      'flex items-center gap-2 text-xs',
                      complete ? 'text-vendor-muted' : 'text-vendor-text',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'flex size-4 shrink-0 items-center justify-center rounded-full',
                        complete ? 'bg-green-600 text-white' : 'border-2 border-vendor-muted',
                      ].join(' ')}
                      aria-hidden
                    >
                      {complete ? <Check size={11} strokeWidth={3} /> : null}
                    </span>
                    {label}
                  </li>
                );
              })}
            </ul>
          </article>

          {extracting ? (
            <p className="text-sm text-vendor-muted">Reading products from your file…</p>
          ) : null}

          {statusInfo && !extracting ? (
            <p className="text-sm text-vendor-muted" role="status">
              {statusInfo}
            </p>
          ) : null}

          {option === 'manual' || menuFile ? (
            <div className="space-y-5 max-[500px]:space-y-4">
              {items.map((item, index) => (
                <MenuItemRow
                  key={item.id}
                  index={index + 1}
                  item={item}
                  copy={copy}
                  onChange={(next) => updateItem(index, next)}
                  canRemove={items.length > 1}
                  onRemove={() => removeItem(index)}
                />
              ))}
            </div>
          ) : null}

          {saveError ? (
            <p className="text-sm text-red-600" role="alert">
              {saveError}
            </p>
          ) : null}
        </div>

        <div className="relative shrink-0">
          <ScrollToTopButton visible={showScrollTop} onClick={scrollToTop} />
          <RegistrationStepFooter
            sticky
            onNext={handleMenuAction}
            label={nextLabel}
            disabled={menuActionDisabled}
            afterButton={
              <button
                type="button"
                onClick={() => void skipMenuSetup()}
                disabled={skipping || saving || extracting}
                className="mt-3 w-full text-center text-xs text-vendor-muted transition hover:text-vendor-text disabled:opacity-50"
              >
                {skipping ? 'Saving…' : 'Skip, I will add dishes later'}
              </button>
            }
            icon={
              showUploadZone && !menuFile && option === 'scan'
                ? `${import.meta.env.BASE_URL}assets/Vendor icons/PNG/scan-line.png`
                : undefined
            }
            iconSize="size-5"
            iconClassName="brightness-0 invert"
          />
        </div>
      </section>
    </RegistrationPageShell>
  );
}

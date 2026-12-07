import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Upload } from 'lucide-react';
import { RegistrationStepFooter } from '@/components/RegistrationHeader';
import VendorOnboardingIcon from '@/components/VendorOnboardingIcon';
import {
  getDocumentationConfig,
  type BusinessTypeKey,
  type DocumentFieldConfig,
} from '@/lib/businessDocumentation';
import { vendorApi } from '@/lib/api';
import {
  formatUploadSizeLimit,
  MAX_DOCUMENT_UPLOAD_BYTES,
  validateUploadFileSize,
} from '@/lib/uploadLimits';
import { UPLOADS_IN_PROGRESS_MESSAGE } from '@fast-bites/shared';
import { markStep4AccessBypass } from '@/lib/menuSetup';

const DOCUMENT_ACCEPT = 'image/*,application/pdf';
const documentStatusBadgeClassName =
  'inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e5f6e8] px-2.5 py-1.5 text-[10px] font-medium text-[#147d32]';

const DOCUMENT_COPY: Record<string, { title: string; description: string }> = {
  cac_registration: {
    title: 'Business registration',
    description: 'CAC certificate or business name',
  },
  owner_manager_id: {
    title: 'Owner ID',
    description: 'NIN, passport or driver licence',
  },
  food_handling_permit: {
    title: 'Food safety permit',
    description: 'NAFDAC or local health permit',
  },
  pharmacist_license: {
    title: 'Pharmacist license',
    description: 'Current professional license',
  },
  pharmacy_premises_license: {
    title: 'Pharmacy premises license',
    description: 'License for your business location',
  },
  superintendent_pharmacist_details: {
    title: 'Pharmacist details',
    description: 'Superintendent pharmacist information',
  },
  business_permit: {
    title: 'Business permit',
    description: 'Valid permit for your business',
  },
  id: {
    title: 'Owner ID',
    description: 'NIN, passport or driver licence',
  },
};

function documentIcon(documentId: string) {
  if (documentId.includes('id')) return 'id-card.png';
  if (documentId.includes('permit')) return 'utensils.png';
  return 'file-text.png';
}

function DocumentUploadRow({
  document,
  uploaded,
  uploading,
  error,
  readOnly,
  onSelect,
  onValidationError,
}: {
  document: DocumentFieldConfig;
  uploaded: boolean;
  uploading: boolean;
  error: string | null;
  readOnly: boolean;
  onSelect: (file: File | null) => void;
  onValidationError: (message: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const copy = DOCUMENT_COPY[document.id] ?? {
    title: document.label,
    description: 'Upload a clear photo or PDF',
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (!file) return;
    const sizeError = validateUploadFileSize(file, MAX_DOCUMENT_UPLOAD_BYTES);
    if (sizeError) {
      onValidationError(sizeError);
      return;
    }
    onSelect(file);
  };

  return (
    <article
      className={[
        'rounded-2xl border bg-vendor-surface p-2.5 transition',
        uploaded ? 'border-green-600' : 'border-vendor-border',
      ].join(' ')}
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-vendor-subtle">
          <VendorOnboardingIcon name={documentIcon(document.id)} size="sm" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-vendor-text">
            {copy.title}
          </span>
          <span className="mt-0.5 block text-[10px] text-vendor-muted">
            {copy.description}
          </span>
          {document.required ? (
            <span className="sr-only">Required document</span>
          ) : null}
        </span>
        {uploaded || readOnly ? (
          <span className={documentStatusBadgeClassName}>
            <Check size={12} strokeWidth={3} />
            {readOnly ? 'In review' : 'Uploaded'}
          </span>
        ) : null}
        {!readOnly ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex h-9 min-w-[72px] shrink-0 items-center justify-center gap-1 rounded-full bg-primary px-3 text-[10px] font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            <Upload size={12} />
            {uploading ? 'Uploading' : uploaded ? 'Replace' : 'Upload'}
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="mt-2 text-xs text-red-500" role="alert">
          {error}
        </p>
      ) : null}
      {!readOnly ? (
        <p className="sr-only">
          Maximum file size: {formatUploadSizeLimit(MAX_DOCUMENT_UPLOAD_BYTES)}
        </p>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept={DOCUMENT_ACCEPT}
        className="hidden"
        onChange={handleChange}
        aria-label={`Upload ${copy.title}`}
      />
    </article>
  );
}

interface DocumentUploadState {
  url: string | null;
  uploading: boolean;
  error: string | null;
}

function createInitialUploadState(
  documents: DocumentFieldConfig[],
): Record<string, DocumentUploadState> {
  return Object.fromEntries(
    documents.map((doc) => [doc.id, { url: null, uploading: false, error: null }]),
  );
}

interface BusinessDocumentationFormProps {
  businessType: BusinessTypeKey;
  onSubmitSuccess?: () => void;
  onSkip?: () => void;
  initialDocuments?: Record<string, string> | null;
  readOnly?: boolean;
}

export default function BusinessDocumentationForm({
  businessType,
  onSubmitSuccess,
  onSkip,
  initialDocuments,
  readOnly = false,
}: BusinessDocumentationFormProps) {
  const config = getDocumentationConfig(businessType);
  const [uploads, setUploads] = useState<Record<string, DocumentUploadState>>(() =>
    createInitialUploadState(config.documents),
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setUploads(
      Object.fromEntries(
        config.documents.map((doc) => [
          doc.id,
          {
            url: initialDocuments?.[doc.id] ?? null,
            uploading: false,
            error: null,
          },
        ]),
      ),
    );
  }, [config.documents, initialDocuments]);

  const isUploading = useMemo(
    () => Object.values(uploads).some((entry) => entry.uploading),
    [uploads],
  );

  const requiredComplete = useMemo(
    () =>
      config.documents
        .filter((doc) => doc.required)
        .every((doc) => Boolean(uploads[doc.id]?.url)),
    [config.documents, uploads],
  );

  const canProceed = (readOnly || requiredComplete) && !submitting;
  const uploadedCount = config.documents.filter(
    (doc) => Boolean(uploads[doc.id]?.url),
  ).length;
  const progress = readOnly
    ? 100
    : Math.round((uploadedCount / config.documents.length) * 100);

  const handleFileSelect = useCallback(async (documentId: string, file: File | null) => {
    if (!file) return;

    setUploads((current) => ({
      ...current,
      [documentId]: { ...current[documentId], uploading: true, error: null },
    }));

    const result = await vendorApi.uploadVerificationDocument(file, documentId);

    setUploads((current) => {
      if (result.error) {
        return {
          ...current,
          [documentId]: {
            url: current[documentId]?.url ?? null,
            uploading: false,
            error: result.error,
          },
        };
      }

      const url = result.data?.url ?? null;
      if (!url) {
        return {
          ...current,
          [documentId]: {
            url: current[documentId]?.url ?? null,
            uploading: false,
            error: 'Upload failed. Try again.',
          },
        };
      }

      return {
        ...current,
        [documentId]: { url, uploading: false, error: null },
      };
    });
  }, []);

  const handleValidationError = useCallback((documentId: string, message: string) => {
    setUploads((current) => ({
      ...current,
      [documentId]: {
        url: current[documentId]?.url ?? null,
        uploading: false,
        error: message,
      },
    }));
  }, []);

  const handleSubmit = async () => {
    if (readOnly) {
      onSubmitSuccess?.();
      return;
    }

    if (isUploading) {
      setSubmitError(UPLOADS_IN_PROGRESS_MESSAGE);
      return;
    }
    if (!canProceed) return;

    setSubmitError(null);
    const documents = Object.fromEntries(
      config.documents
        .map((doc) => [doc.id, uploads[doc.id]?.url])
        .filter((entry): entry is [string, string] => Boolean(entry[1])),
    );

    setSubmitting(true);
    const result = await vendorApi.submitVerificationDocuments(documents);
    setSubmitting(false);

    if (result.error || !result.data) {
      setSubmitError(result.error ?? 'Could not save your documents. Try again.');
      return;
    }
    markStep4AccessBypass(result.data.business_id);
    onSubmitSuccess?.();
  };

  const handleSkip = async () => {
    if (!onSkip || submitting || isUploading) return;

    setSubmitError(null);
    setSubmitting(true);
    const result = await vendorApi.skipDocumentation();
    setSubmitting(false);

    if (result.error || !result.data) {
      setSubmitError(result.error ?? 'Could not save your progress. Try again.');
      return;
    }
    markStep4AccessBypass(result.data.business_id);
    onSkip();
  };

  return (
    <section className="relative flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pb-6 [scrollbar-gutter:stable]">
        <div className="rounded-2xl border border-vendor-border bg-vendor-surface p-3">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs">
            <span className="text-vendor-text">Keep going, almost there</span>
            <span className="font-semibold text-primary">{progress}%</span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-vendor-subtle"
            role="progressbar"
            aria-label="Document upload progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {config.documents.map((doc) => (
            <DocumentUploadRow
              key={doc.id}
              document={doc}
              uploaded={Boolean(uploads[doc.id]?.url)}
              uploading={uploads[doc.id]?.uploading}
              error={uploads[doc.id]?.error}
              readOnly={readOnly}
              onSelect={(file) => void handleFileSelect(doc.id, file)}
              onValidationError={(message) => handleValidationError(doc.id, message)}
            />
          ))}
        </div>

        <article className="flex items-center gap-2.5 rounded-2xl border border-green-600 bg-vendor-surface p-2.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-vendor-subtle">
            <VendorOnboardingIcon name="landmark.png" size="sm" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-vendor-text">
              Payout account
            </span>
            <span className="mt-0.5 block text-[10px] text-vendor-muted">
              Where we send your earnings
            </span>
          </span>
          <span className={documentStatusBadgeClassName}>
            <Check size={12} strokeWidth={3} />
            Added
          </span>
        </article>

        {isUploading ? (
          <p className="text-sm text-vendor-muted" role="status">
            {UPLOADS_IN_PROGRESS_MESSAGE}
          </p>
        ) : null}

        {submitError ? (
          <p className="text-sm text-red-600" role="alert">
            {submitError}
          </p>
        ) : null}
      </div>

      <div className="relative shrink-0">
        <RegistrationStepFooter
          sticky
          onNext={() => void handleSubmit()}
          disabled={!canProceed || isUploading}
          label={readOnly ? 'Back to menu' : submitting ? 'Submitting…' : isUploading ? 'Uploading…' : 'Continue'}
          afterButton={
            !readOnly && onSkip ? (
              <button
                type="button"
                onClick={() => void handleSkip()}
                disabled={submitting || isUploading}
                className="mt-3 w-full text-center text-xs text-vendor-muted transition hover:text-vendor-text disabled:opacity-50"
              >
                I will finish this later
              </button>
            ) : null
          }
        />
      </div>
    </section>
  );
}

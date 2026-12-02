import { MdRefresh } from 'react-icons/md';

const messagesByCode = {
  AI_NOT_CONFIGURED: 'The AI service is not configured. Contact your administrator.',
  AI_PROVIDER_UNSUPPORTED: 'The configured AI provider is not supported.',
  AI_TEMPORARY_UNAVAILABLE: 'The AI service is temporarily unavailable. Please try again shortly.',
  AI_PROVIDER_RATE_LIMITED: 'The AI provider is receiving too many requests. Wait a moment and try again.',
  AI_PROVIDER_QUOTA_EXHAUSTED: 'The AI provider quota appears to be exhausted. Please try again later or contact your administrator.',
  CRM_RATE_LIMITED: 'You have made several AI requests recently. Wait briefly and try again.',
  CRM_DAILY_QUOTA_EXCEEDED: 'Your CRM daily AI usage limit has been reached. Try again tomorrow or contact your administrator.',
  AI_AUTH_FAILED: 'AI provider authentication failed. Contact your administrator.',
  AI_BILLING_REQUIRED: 'AI provider billing or quota configuration is preventing requests. Contact your administrator.',
  AI_REQUEST_TIMEOUT: 'The AI request timed out. Please try again.',
  AI_BACKEND_UNAVAILABLE: 'The CRM server could not be reached. Check your connection and try again.',
  AI_UNSUPPORTED_MODEL: 'The configured AI model is unavailable or does not support this request. Contact your administrator.',
  AI_INVALID_RESUME_FILE: 'The resume file is invalid or could not be read. Choose a valid PDF or DOCX file.',
  INVALID_RESUME_FILE: 'The resume file is invalid or could not be read. Choose a valid PDF or DOCX file.',
  RESUME_TOO_LARGE: 'The resume file is too large. Choose a file no larger than 8 MB.',
  DOCUMENT_EXTRACTION_FAILED: 'The resume text could not be extracted. Try another PDF or DOCX file, or paste the resume text.',
  UNREADABLE_RESUME: 'The resume document could not be read. Try another PDF or DOCX file, or paste the resume text.',
  INVALID_AI_RESPONSE: 'The AI service returned an invalid response. Please try again.',
  AI_INVALID_RESPONSE: 'The AI service returned an invalid response. Please try again.',
};

const retryableCodes = new Set([
  'AI_NOT_CONFIGURED',
  'AI_PROVIDER_UNSUPPORTED',
  'AI_TEMPORARY_UNAVAILABLE',
  'AI_PROVIDER_RATE_LIMITED',
  'AI_PROVIDER_QUOTA_EXHAUSTED',
  'AI_AUTH_FAILED',
  'AI_BILLING_REQUIRED',
  'AI_REQUEST_TIMEOUT',
  'AI_BACKEND_UNAVAILABLE',
  'AI_UNSUPPORTED_MODEL',
  'AI_INVALID_RESUME_FILE',
  'INVALID_RESUME_FILE',
  'RESUME_TOO_LARGE',
  'UNREADABLE_RESUME',
  'DOCUMENT_EXTRACTION_FAILED',
  'AI_INVALID_RESPONSE',
  'INVALID_AI_RESPONSE',
]);

export const toAIError = (requestError, fallbackMessage = 'The AI request could not be completed. Please try again.') => {
  const data = requestError?.response?.data;
  const status = requestError?.response?.status;
  const isNetworkError = !requestError?.response;
  const code = data?.code
    || (isNetworkError ? 'AI_BACKEND_UNAVAILABLE' : status === 429 ? 'AI_PROVIDER_RATE_LIMITED' : status === 504 ? 'AI_REQUEST_TIMEOUT' : status === 503 ? 'AI_TEMPORARY_UNAVAILABLE' : 'AI_REQUEST_FAILED');
  const serverMessage = typeof data?.error === 'string' ? data.error : fallbackMessage;
  return {
    code,
    message: serverMessage,
    retryable: retryableCodes.has(code) || isNetworkError || (status >= 500 && code !== 'AI_AUTH_FAILED'),
  };
};

const getMessage = (error) => {
  if (typeof error === 'string') return error;
  if (!error || typeof error !== 'object') return 'The AI request could not be completed. Please try again.';
  if (messagesByCode[error.code]) return messagesByCode[error.code];

  const message = error.message || error.error;
  if (typeof message !== 'string' || /^\s*\{/.test(message)) {
    return 'The AI request could not be completed. Please try again.';
  }
  return message;
};

const AIRequestError = ({ error, onRetry, loading = false }) => {
  if (!error) return null;

  const canRetry = Boolean(
    onRetry
    && typeof error === 'object'
    && error.retryable,
  );

  return (
    <div className="alert alert-danger py-2 px-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2" role="alert">
      <span>{getMessage(error)}</span>
      {canRetry && (
        <button type="button" className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1" onClick={onRetry} disabled={loading}>
          {loading ? <span className="spinner-border spinner-border-sm" /> : <MdRefresh />}
          {loading ? 'Retrying…' : 'Try Again'}
        </button>
      )}
    </div>
  );
};

export default AIRequestError;

import React, { useEffect, useState } from 'react';
import { getAIStatus } from '../api';
import { MdAutoAwesome, MdCheckCircle, MdErrorOutline, MdInfoOutline, MdWarning } from 'react-icons/md';

const AIStatusBanner = ({ refreshTrigger }) => {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    getAIStatus()
      .then(({ data }) => {
        if (data?.success) setStatus(data.data);
      })
      .catch(() => {});
  }, [refreshTrigger]);

  if (!status) return null;

  const providerStatus = status.providerStatus?.state || 'not_configured';
  const statusLabels = {
    not_configured: 'Not Configured',
    configured: 'Configured',
    available: 'Available',
    temporarily_unavailable: 'Temporarily Unavailable',
    rate_limited: 'Rate Limited',
    authentication_failed: 'Authentication Failed',
  };
  const statusStyles = {
    not_configured: 'bg-warning-subtle text-warning',
    configured: 'bg-secondary-subtle text-secondary',
    available: 'bg-success-subtle text-success',
    temporarily_unavailable: 'bg-warning-subtle text-warning',
    rate_limited: 'bg-warning-subtle text-warning',
    authentication_failed: 'bg-danger-subtle text-danger',
  };
  const StatusIcon = providerStatus === 'available'
    ? MdCheckCircle
    : providerStatus === 'authentication_failed'
      ? MdErrorOutline
      : providerStatus === 'configured'
        ? MdInfoOutline
        : MdWarning;
  const providerLabels = { gemini: 'Gemini', groq: 'Groq' };
  const configuredProvider = providerLabels[status.provider] || status.provider || 'AI provider';
  const actualProvider = providerLabels[status.providerStatus?.provider]
    || status.providerStatus?.provider
    || configuredProvider;
  const availability = `${statusLabels[providerStatus] || 'Configured'}${status.providerStatus?.checkedAt && actualProvider !== configuredProvider ? ` via ${actualProvider}` : ''}`;

  return (
    <div className="crm-card mb-3 py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
      <div className="d-flex align-items-center gap-2" style={{ fontSize: '0.82rem' }}>
        <MdAutoAwesome className="text-primary" size={18} />
        <span className="fw-semibold">AI &amp; Automation Hub</span>
        <span className="text-muted-crm">{configuredProvider} ({status.model})</span>
        <span className={`badge ${statusStyles[providerStatus] || statusStyles.configured} d-inline-flex align-items-center gap-1`} title={status.providerStatus?.checkedAt ? `Last AI request: ${new Date(status.providerStatus.checkedAt).toLocaleString()}` : 'Availability is checked only after an AI request.'}>
            <StatusIcon size={13} /> {availability} ({status.providerStatus?.model || status.model})
          </span>
      </div>

      <div className="d-flex align-items-center gap-3 text-muted-crm" style={{ fontSize: '0.76rem' }}>
        <span>
          CRM daily usage: <strong>{status.quota?.usedToday ?? 0}</strong> / {status.quota?.dailyLimit ?? 50}
        </span>
        <span>
          Tokens: <strong>{(status.quota?.totalTokens ?? 0).toLocaleString()}</strong>
        </span>
        <span>
          {status.costEstimateAvailable
            ? <>Est. Cost: <strong>${Number(status.quota?.totalCostUsd ?? 0).toFixed(4)}</strong></>
            : 'Provider cost estimate unavailable for this model'}
        </span>
      </div>
    </div>
  );
};

export default AIStatusBanner;

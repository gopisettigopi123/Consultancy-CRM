import React, { useEffect, useState } from 'react';
import { getAIStatus } from '../api';
import { MdAutoAwesome, MdCheckCircle, MdWarning } from 'react-icons/md';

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

  return (
    <div className="crm-card mb-3 py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
      <div className="d-flex align-items-center gap-2" style={{ fontSize: '0.82rem' }}>
        <MdAutoAwesome className="text-primary" size={18} />
        <span className="fw-semibold">AI &amp; Automation Hub</span>
        {status.geminiConfigured ? (
          <span className="badge bg-success-subtle text-success d-inline-flex align-items-center gap-1">
            <MdCheckCircle size={13} /> Gemini Ready ({status.model})
          </span>
        ) : (
          <span className="badge bg-warning-subtle text-warning d-inline-flex align-items-center gap-1">
            <MdWarning size={13} /> GEMINI_API_KEY not set in backend/.env
          </span>
        )}
      </div>

      <div className="d-flex align-items-center gap-3 text-muted-crm" style={{ fontSize: '0.76rem' }}>
        <span>
          Daily Quota: <strong>{status.quota?.usedToday ?? 0}</strong> / {status.quota?.dailyLimit ?? 50}
        </span>
        <span>
          Tokens: <strong>{(status.quota?.totalTokens ?? 0).toLocaleString()}</strong>
        </span>
        <span>
          Est. Cost: <strong>${Number(status.quota?.totalCostUsd ?? 0).toFixed(4)}</strong>
        </span>
      </div>
    </div>
  );
};

export default AIStatusBanner;

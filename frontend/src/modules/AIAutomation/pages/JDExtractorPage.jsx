import React, { useState } from 'react';
import { runJDExtractor } from '../api';
import { useCompany } from '../../../context/CompanyContext';
import { copyToClipboard } from '../../../utils/clipboard';
import AIStatusBanner from '../components/AIStatusBanner';
import { MdDescription, MdAutoAwesome, MdContentCopy, MdCheck, MdClear } from 'react-icons/md';

const JDExtractorPage = () => {
  const { activeCompany } = useCompany();
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState(null);
  const [copied, setCopied] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);

  const handleExtract = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await runJDExtractor({ jdText, company: activeCompany });
      if (data?.success) {
        setOutput(data.data);
        setRefreshCount((c) => c + 1);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to extract JD details.');
    } finally {
      setLoading(false);
    }
  };

  const result = output?.result;

  const handleCopyJson = () => {
    if (!result) return;
    copyToClipboard(JSON.stringify(result, null, 2)).then((ok) => {
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    });
  };

  const fields = result
    ? [
        { label: 'Job Title', value: result.jobTitle },
        { label: 'Client / Vendor', value: result.clientOrVendor },
        { label: 'Experience Required', value: result.experienceRequired },
        { label: 'Location', value: result.location },
        { label: 'Work Arrangement', value: result.workArrangement },
        { label: 'Employment Type', value: result.employmentType },
        { label: 'Rate', value: result.rate },
        { label: 'Duration', value: result.duration },
        { label: 'Work Authorization', value: result.workAuthorization },
      ]
    : [];

  return (
    <div className="pb-4">
      <div className="page-header mb-3">
        <div>
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <MdDescription className="text-primary" /> AI JD Extractor
          </h5>
          <p className="mb-0 text-muted-crm" style={{ fontSize: '0.8rem' }}>
            Extract structured role details, rate, location, work authorization, and skills from unstructured JDs.
          </p>
        </div>
      </div>

      <AIStatusBanner refreshTrigger={refreshCount} />

      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <div className="crm-card h-100">
            <form onSubmit={handleExtract}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <label className="form-label fw-semibold mb-0" style={{ fontSize: '0.85rem' }}>
                  Unstructured Job Description
                </label>
                {jdText && (
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-muted-crm p-0 text-decoration-none"
                    onClick={() => { setJdText(''); setOutput(null); setError(''); }}
                  >
                    <MdClear size={14} /> Clear
                  </button>
                )}
              </div>
              <textarea
                className="form-control mb-3"
                rows={12}
                placeholder="Paste raw email or vendor job requirement text here..."
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                required
              />
              {error && <div className="alert alert-danger py-2 px-3 mb-3" style={{ fontSize: '0.82rem' }}>{error}</div>}
              <button
                type="submit"
                className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                disabled={loading || jdText.trim().length < 20}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" /> Extracting Fields...
                  </>
                ) : (
                  <>
                    <MdAutoAwesome /> Extract Structured Details
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="crm-card h-100">
            {!result ? (
              <div className="d-flex flex-column align-items-center justify-content-center text-muted-crm py-5">
                <MdDescription size={42} className="mb-2 opacity-50" />
                <p className="mb-0" style={{ fontSize: '0.88rem' }}>
                  Extracted job title, rate, duration, location, and skills will appear here.
                </p>
              </div>
            ) : (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                  <div className="d-flex align-items-center gap-2">
                    <span className="fw-bold">Extracted Requirement</span>
                    {output.cached && <span className="badge bg-secondary">Cached</span>}
                  </div>
                  <button type="button" className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1" onClick={handleCopyJson}>
                    {copied ? <MdCheck className="text-success" /> : <MdContentCopy />}
                    {copied ? 'Copied' : 'Copy JSON'}
                  </button>
                </div>

                <div className="row g-2 mb-3">
                  {fields.map((f) => (
                    <div key={f.label} className="col-6 col-md-4">
                      <div className="p-2 rounded border" style={{ fontSize: '0.78rem' }}>
                        <div className="text-muted-crm" style={{ fontSize: '0.7rem' }}>{f.label}</div>
                        <div className="fw-semibold text-truncate" title={f.value}>{f.value || 'Not specified'}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mb-3">
                  <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Mandatory Skills</div>
                  <div className="d-flex flex-wrap gap-1">
                    {result.mandatorySkills?.length
                      ? result.mandatorySkills.map((s, i) => <span key={i} className="badge bg-primary-subtle text-primary">{s}</span>)
                      : <span className="text-muted-crm" style={{ fontSize: '0.78rem' }}>None specified</span>}
                  </div>
                </div>

                <div className="mb-3">
                  <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Preferred Skills</div>
                  <div className="d-flex flex-wrap gap-1">
                    {result.preferredSkills?.length
                      ? result.preferredSkills.map((s, i) => <span key={i} className="badge bg-secondary-subtle text-secondary">{s}</span>)
                      : <span className="text-muted-crm" style={{ fontSize: '0.78rem' }}>None specified</span>}
                  </div>
                </div>

                <div>
                  <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Responsibilities Summary</div>
                  <p className="mb-0 text-muted-crm" style={{ fontSize: '0.82rem' }}>{result.responsibilitiesSummary}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JDExtractorPage;

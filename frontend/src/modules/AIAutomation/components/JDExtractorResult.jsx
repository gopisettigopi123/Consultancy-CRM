import { MdDescription, MdContentCopy, MdCheck } from 'react-icons/md';

const JDExtractorResult = ({ output, copied, onCopy }) => {
  const result = output?.result;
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
            <button type="button" className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1" onClick={onCopy}>
              {copied ? <MdCheck className="text-success" /> : <MdContentCopy />}
              {copied ? 'Copied' : 'Copy JSON'}
            </button>
          </div>

          <div className="row g-2 mb-3">
            {fields.map((field) => (
              <div key={field.label} className="col-6 col-md-4">
                <div className="p-2 rounded border" style={{ fontSize: '0.78rem' }}>
                  <div className="text-muted-crm" style={{ fontSize: '0.7rem' }}>{field.label}</div>
                  <div className="fw-semibold text-truncate" title={field.value}>{field.value || 'Not specified'}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mb-3">
            <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Mandatory Skills</div>
            <div className="d-flex flex-wrap gap-1">
              {result.mandatorySkills?.length
                ? result.mandatorySkills.map((skill, index) => <span key={index} className="badge bg-primary-subtle text-primary">{skill}</span>)
                : <span className="text-muted-crm" style={{ fontSize: '0.78rem' }}>None specified</span>}
            </div>
          </div>

          <div className="mb-3">
            <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Preferred Skills</div>
            <div className="d-flex flex-wrap gap-1">
              {result.preferredSkills?.length
                ? result.preferredSkills.map((skill, index) => <span key={index} className="badge bg-secondary-subtle text-secondary">{skill}</span>)
                : <span className="text-muted-crm" style={{ fontSize: '0.78rem' }}>None specified</span>}
            </div>
          </div>

          <div className="mb-3">
            <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Responsibilities Summary</div>
            <p className="mb-0 text-muted-crm" style={{ fontSize: '0.82rem' }}>{result.responsibilitiesSummary}</p>
          </div>

          {result.clientOverview && (
            <div className="p-2 rounded border" style={{ background: 'var(--bg-dark)' }}>
              <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>About the Client</div>
              <p className="mb-0 text-muted-crm" style={{ fontSize: '0.82rem' }}>{result.clientOverview}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JDExtractorResult;

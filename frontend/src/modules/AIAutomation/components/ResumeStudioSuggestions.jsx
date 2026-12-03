import { MdContentCopy, MdRefresh, MdThumbDown, MdThumbUp } from 'react-icons/md';

const sectionLabels = {
  professional_summary: 'Professional summary',
  technical_skills: 'Technical skills',
  client_responsibilities: 'Client responsibilities',
  project_descriptions: 'Project description',
  environment: 'Environment / technologies',
};

const clientSections = new Set(['client_responsibilities', 'project_descriptions', 'environment']);

const ResumeStudioSuggestions = ({
  suggestions,
  clientOptions,
  onUpdate,
  onCopy,
  onRecalculate,
  recalculating,
}) => {
  const acceptedCount = suggestions.filter((suggestion) => (
    suggestion.status === 'accepted' && suggestion.recruiterConfirmed
  )).length;

  if (!suggestions.length) return null;

  return (
    <div className="crm-card mt-3">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h6 className="fw-bold mb-1">AI-assisted suggestions</h6>
          <p className="small text-muted-crm mb-0">
            Review and edit each proposal. Nothing is saved to the candidate or original resume.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
          onClick={onRecalculate}
          disabled={recalculating || acceptedCount === 0}
        >
          {recalculating ? <span className="spinner-border spinner-border-sm" /> : <MdRefresh />}
          Recalculate match ({acceptedCount})
        </button>
      </div>

      <div className="alert alert-warning py-2 px-3 small" role="note">
        Evidence quotes are checked against the source text, but they do not prove every generated detail. Confirm each proposal before treating it as candidate experience.
      </div>

      <div className="d-flex flex-column gap-3">
        {suggestions.map((suggestion, index) => {
          const needsClient = clientSections.has(suggestion.section);
          const accepted = suggestion.status === 'accepted';
          const rejected = suggestion.status === 'rejected';
          const canAccept = Boolean(suggestion.suggestedText.trim())
            && suggestion.recruiterConfirmed
            && (!needsClient || Boolean(suggestion.targetClient));
          const badgeClass = suggestion.verificationStatus === 'evidence-backed'
            ? 'bg-success-subtle text-success'
            : 'bg-warning-subtle text-warning';

          return (
            <article key={suggestion.id} className="border rounded p-3">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <span className="badge bg-primary-subtle text-primary">{sectionLabels[suggestion.section] || suggestion.section}</span>
                <div className="d-flex gap-2">
                  <span className={`badge ${badgeClass}`}>
                    {suggestion.verificationStatus === 'evidence-backed' ? 'Evidence quote found' : 'Unverified — recruiter confirmation required'}
                  </span>
                  {accepted && <span className="badge bg-success">Accepted</span>}
                  {rejected && <span className="badge bg-secondary">Rejected</span>}
                </div>
              </div>

              <div className="row g-2">
                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Original excerpt</label>
                  <div className="form-control form-control-sm bg-body-tertiary" style={{ minHeight: 76, whiteSpace: 'pre-wrap' }}>
                    {suggestion.originalText || 'No exact source excerpt was validated.'}
                  </div>
                </div>
                <div className="col-12 col-md-6">
                  <label htmlFor={`suggestion-text-${index}`} className="form-label small fw-semibold">Suggested text (editable)</label>
                  <textarea
                    id={`suggestion-text-${index}`}
                    className="form-control form-control-sm"
                    rows={3}
                    maxLength={2000}
                    value={suggestion.suggestedText}
                    onChange={(event) => onUpdate(index, {
                      suggestedText: event.target.value,
                      verificationStatus: 'unverified',
                      recruiterConfirmed: false,
                      status: 'pending',
                    })}
                  />
                </div>
              </div>

              <div className="row g-2 mt-1">
                <div className="col-12 col-md-6">
                  <label htmlFor={`suggestion-section-${index}`} className="form-label small fw-semibold">Target resume section</label>
                  <select
                    id={`suggestion-section-${index}`}
                    className="form-select form-select-sm"
                    value={suggestion.section}
                    onChange={(event) => onUpdate(index, {
                      section: event.target.value,
                      recruiterConfirmed: false,
                      status: 'pending',
                    })}
                  >
                    {Object.entries(sectionLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
                {needsClient && (
                  <div className="col-12 col-md-6">
                    <label htmlFor={`suggestion-client-${index}`} className="form-label small fw-semibold">Target client / project</label>
                    <select
                      id={`suggestion-client-${index}`}
                      className="form-select form-select-sm"
                      value={suggestion.targetClient}
                      onChange={(event) => onUpdate(index, {
                        targetClient: event.target.value,
                        recruiterConfirmed: false,
                        status: 'pending',
                      })}
                    >
                      <option value="">Select a verified client/project</option>
                      {clientOptions.map((client) => <option key={client} value={client}>{client}</option>)}
                    </select>
                  </div>
                )}
              </div>

              {suggestion.evidence && (
                <p className="small text-muted-crm mt-2 mb-1"><strong>Source evidence:</strong> “{suggestion.evidence}”</p>
              )}
              {suggestion.rationale && <p className="small text-muted-crm mb-2"><strong>Why:</strong> {suggestion.rationale}</p>}
              {suggestion.wordCountWarning && (
                <p className="small text-warning mb-2">This responsibility is shorter than the template target; it was not padded with unsupported details.</p>
              )}

              <div className="form-check my-2">
                <input
                  id={`suggestion-confirm-${index}`}
                  className="form-check-input"
                  type="checkbox"
                  checked={Boolean(suggestion.recruiterConfirmed)}
                  onChange={(event) => onUpdate(index, {
                    recruiterConfirmed: event.target.checked,
                    status: 'pending',
                  })}
                />
                <label className="form-check-label small" htmlFor={`suggestion-confirm-${index}`}>
                  I reviewed this text and confirm it is appropriate for the candidate.
                </label>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onCopy(suggestion.suggestedText)}>
                  <MdContentCopy className="me-1" />Copy text
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${accepted ? 'btn-success' : 'btn-outline-success'}`}
                  onClick={() => onUpdate(index, { status: 'accepted' })}
                  disabled={!canAccept}
                >
                  <MdThumbUp className="me-1" />Accept
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${rejected ? 'btn-secondary' : 'btn-outline-secondary'}`}
                  onClick={() => onUpdate(index, { status: 'rejected' })}
                >
                  <MdThumbDown className="me-1" />Reject
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default ResumeStudioSuggestions;

import { MdAutoAwesome } from 'react-icons/md';

const JDCandidateMatchForm = ({
  requirements,
  requirementId,
  setRequirementId,
  mandatorySkills,
  setMandatorySkills,
  jdText,
  setJdText,
  loading,
  error,
  onSubmit,
}) => (
  <div className="crm-card mb-3">
    <form onSubmit={onSubmit}>
      <div className="row g-3 mb-3">
        <div className="col-md-6">
          <label className="form-label small fw-semibold">Select Saved Job Requirement</label>
          <select className="form-select" value={requirementId} onChange={(event) => setRequirementId(event.target.value)}>
            <option value="">-- Or Enter Custom Skills / JD Below --</option>
            {requirements.map((requirement) => (
              <option key={requirement._id} value={requirement._id}>
                {requirement.requirementCode} — {requirement.jobTitle} ({requirement.clientName})
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-semibold">Custom Skills (comma-separated)</label>
          <input
            className="form-control"
            placeholder="e.g. Java, Spring Boot, React, AWS"
            value={mandatorySkills}
            onChange={(event) => setMandatorySkills(event.target.value)}
            disabled={Boolean(requirementId)}
          />
        </div>
        {!requirementId && (
          <div className="col-12">
            <textarea
              className="form-control"
              rows={3}
              placeholder="Optional: paste JD text for keyword matching..."
              value={jdText}
              onChange={(event) => setJdText(event.target.value)}
            />
          </div>
        )}
      </div>

      {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

      <button type="submit" className="btn btn-primary d-flex align-items-center gap-2" disabled={loading}>
        {loading ? 'Matching...' : <><MdAutoAwesome /> Find Matching Candidates</>}
      </button>
    </form>
  </div>
);

export default JDCandidateMatchForm;

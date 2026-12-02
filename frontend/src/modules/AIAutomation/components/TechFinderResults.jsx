import { MdCode } from 'react-icons/md';

const TechFinderResults = ({ output }) => {
  const result = output?.result;

  return (
    <div className="crm-card h-100">
      {!result ? (
        <div className="d-flex flex-column align-items-center justify-content-center text-muted-crm py-5">
          <MdCode size={42} className="mb-2 opacity-50" />
          <p className="mb-0" style={{ fontSize: '0.88rem' }}>
            Paste a job description and run analysis to see primary stack &amp; profile recommendations.
          </p>
        </div>
      ) : (
        <div>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2 border-bottom">
            <div className="d-flex align-items-center gap-2">
              <span className="fw-bold">Analysis Results</span>
              <span className="badge bg-primary">{result.complexityLevel}</span>
              {output.cached && <span className="badge bg-secondary">Cached</span>}
            </div>
            <small className="text-muted-crm">{output.modelUsed}</small>
          </div>

          <p style={{ fontSize: '0.85rem' }}>{result.summary}</p>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Primary Technologies</div>
              <div className="d-flex flex-wrap gap-1">
                {result.primaryTechnologies?.map((technology, index) => <span key={index} className="badge bg-primary-subtle text-primary">{technology}</span>)}
              </div>
            </div>
            <div className="col-md-6">
              <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Secondary Technologies</div>
              <div className="d-flex flex-wrap gap-1">
                {result.secondaryTechnologies?.map((technology, index) => <span key={index} className="badge bg-info-subtle text-info">{technology}</span>)}
              </div>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Mandatory Skills</div>
              <div className="d-flex flex-wrap gap-1">
                {result.mandatorySkills?.map((skill, index) => <span key={index} className="badge bg-danger-subtle text-danger">{skill}</span>)}
              </div>
            </div>
            <div className="col-md-6">
              <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Nice-to-Have Skills</div>
              <div className="d-flex flex-wrap gap-1">
                {result.niceToHaveSkills?.map((skill, index) => <span key={index} className="badge bg-secondary-subtle text-secondary">{skill}</span>)}
              </div>
            </div>
          </div>

          <div className="fw-semibold mb-2" style={{ fontSize: '0.8rem' }}>Recommended Candidate Profiles</div>
          <div className="d-flex flex-column gap-2">
            {result.recommendedProfiles?.map((profile, index) => (
              <div key={index} className="p-2 rounded border" style={{ fontSize: '0.8rem' }}>
                <div className="d-flex justify-content-between fw-bold">
                  <span>{profile.roleTitle}</span>
                  <span className="text-primary">{profile.minExperienceYears}+ yrs</span>
                </div>
                <div className="text-muted-crm" style={{ fontSize: '0.75rem' }}>Stack: {profile.stackFocus}</div>
                <div className="mt-1" style={{ fontSize: '0.76rem' }}>{profile.rationale}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TechFinderResults;

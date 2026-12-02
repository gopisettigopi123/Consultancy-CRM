import { useCompany } from '../../../context/CompanyContext';
import AIStatusBanner from '../components/AIStatusBanner';
import TechFinderHistory from '../components/TechFinderHistory';
import TechFinderResults from '../components/TechFinderResults';
import AIRequestError from '../components/AIRequestError';
import useTechFinder from '../hooks/useTechFinder';
import { MdCode, MdAutoAwesome, MdClear } from 'react-icons/md';

const TechFinderPage = () => {
  const { activeCompany } = useCompany();
  const {
    jdText,
    setJdText,
    loading,
    error,
    output,
    history,
    refreshCount,
    handleAnalyze,
    clearInput,
    setOutput,
  } = useTechFinder(activeCompany);

  return (
    <div className="pb-4">
      <div className="page-header mb-3">
        <div>
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <MdCode className="text-primary" /> AI Technology Finder
          </h5>
          <p className="mb-0 text-muted-crm" style={{ fontSize: '0.8rem' }}>
            Identify primary &amp; secondary technologies, mandatory skills, and recommended candidate profiles from a JD.
          </p>
        </div>
      </div>

      <AIStatusBanner refreshTrigger={refreshCount} />

      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <div className="crm-card h-100">
            <form onSubmit={handleAnalyze}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <label className="form-label fw-semibold mb-0" style={{ fontSize: '0.85rem' }}>Job Description</label>
                {jdText && (
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-muted-crm p-0 text-decoration-none"
                    onClick={clearInput}
                  >
                    <MdClear size={14} /> Clear
                  </button>
                )}
              </div>
              <textarea
                className="form-control mb-3"
                rows={12}
                placeholder="Paste the job description here (minimum 20 characters)..."
                value={jdText}
                onChange={(event) => setJdText(event.target.value)}
                required
              />
              <AIRequestError error={error} onRetry={() => handleAnalyze()} loading={loading} />
              <button
                type="submit"
                className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                disabled={loading || jdText.trim().length < 20}
              >
                {loading ? (
                  <><span className="spinner-border spinner-border-sm" /> Analyzing Technologies...</>
                ) : (
                  <><MdAutoAwesome /> Find Technologies &amp; Profiles</>
                )}
              </button>
            </form>
          </div>
        </div>
        <div className="col-12 col-lg-7">
          <TechFinderResults output={output} />
        </div>
      </div>

      <TechFinderHistory history={history} onSelect={setOutput} />
    </div>
  );
};

export default TechFinderPage;

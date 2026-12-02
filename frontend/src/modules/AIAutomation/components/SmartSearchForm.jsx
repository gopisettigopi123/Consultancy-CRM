import { MdAutoAwesome } from 'react-icons/md';
import { SMART_SEARCH_STAGE_OPTIONS } from '../constants';
import AIRequestError from './AIRequestError';

const SmartSearchForm = ({
  query,
  setQuery,
  technology,
  setTechnology,
  minExperience,
  setMinExperience,
  location,
  setLocation,
  availabilityStage,
  setAvailabilityStage,
  loading,
  error,
  onSubmit,
  onRetry,
}) => (
  <div className="crm-card mb-3">
    <form onSubmit={onSubmit}>
      <div className="row g-2 mb-3">
        <div className="col-12 col-lg-9">
          <input
            type="text"
            className="form-control"
            placeholder='Ask in plain English, e.g. "React or Node candidates with 4+ years experience in marketing"...'
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="col-12 col-lg-3">
          <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2" disabled={loading}>
            {loading ? (
              <><span className="spinner-border spinner-border-sm" /> Searching...</>
            ) : (
              <><MdAutoAwesome /> Smart Search</>
            )}
          </button>
        </div>
      </div>

      <div className="row g-2">
        <div className="col-6 col-md-3">
          <input type="text" className="form-control form-control-sm" placeholder="Technology override..." value={technology} onChange={(event) => setTechnology(event.target.value)} />
        </div>
        <div className="col-6 col-md-3">
          <input type="number" min="0" className="form-control form-control-sm" placeholder="Min experience (yrs)..." value={minExperience} onChange={(event) => setMinExperience(event.target.value)} />
        </div>
        <div className="col-6 col-md-3">
          <input type="text" className="form-control form-control-sm" placeholder="Location..." value={location} onChange={(event) => setLocation(event.target.value)} />
        </div>
        <div className="col-6 col-md-3">
          <select className="form-select form-select-sm" value={availabilityStage} onChange={(event) => setAvailabilityStage(event.target.value)}>
            <option value="">Any Pipeline Stage</option>
            {SMART_SEARCH_STAGE_OPTIONS.map((stage) => <option key={stage.value} value={stage.value}>{stage.label}</option>)}
          </select>
        </div>
      </div>
    </form>
    <AIRequestError error={error} onRetry={onRetry} loading={loading} />
  </div>
);

export default SmartSearchForm;

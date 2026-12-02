import { useCompany } from '../../../context/CompanyContext';
import AIStatusBanner from '../components/AIStatusBanner';
import CandidateProfileDrawer from '../../../components/ui/CandidateProfileDrawer';
import SmartSearchForm from '../components/SmartSearchForm';
import SmartSearchResults from '../components/SmartSearchResults';
import useSmartSearch from '../hooks/useSmartSearch';
import { MdManageSearch } from 'react-icons/md';

const SmartSearchPage = () => {
  const { activeCompany } = useCompany();
  const {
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
    resultData,
    selectedCandidateId,
    setSelectedCandidateId,
    refreshCount,
    handleSearch,
  } = useSmartSearch(activeCompany);

  return (
    <div className="pb-4">
      <div className="page-header mb-3">
        <div>
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <MdManageSearch className="text-primary" /> Smart Candidate Search
          </h5>
          <p className="mb-0 text-muted-crm" style={{ fontSize: '0.8rem' }}>
            Search existing CRM candidates using natural language (e.g., &ldquo;Java developers with 5+ years in marketing&rdquo;).
          </p>
        </div>
      </div>

      <AIStatusBanner refreshTrigger={refreshCount} />

      <SmartSearchForm
        query={query}
        setQuery={setQuery}
        technology={technology}
        setTechnology={setTechnology}
        minExperience={minExperience}
        setMinExperience={setMinExperience}
        location={location}
        setLocation={setLocation}
        availabilityStage={availabilityStage}
        setAvailabilityStage={setAvailabilityStage}
        loading={loading}
        error={error}
        onSubmit={handleSearch}
        onRetry={() => handleSearch()}
      />

      <SmartSearchResults resultData={resultData} onSelectCandidate={setSelectedCandidateId} />

      {selectedCandidateId && (
        <CandidateProfileDrawer
          candidateId={selectedCandidateId}
          onClose={() => setSelectedCandidateId(null)}
        />
      )}
    </div>
  );
};

export default SmartSearchPage;

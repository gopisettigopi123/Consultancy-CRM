import { useRef, useState } from 'react';
import { runSmartSearch } from '../api';
import { toAIError } from '../components/AIRequestError';

const useSmartSearch = (activeCompany) => {
  const [query, setQuery] = useState('');
  const [technology, setTechnology] = useState('');
  const [minExperience, setMinExperience] = useState('');
  const [location, setLocation] = useState('');
  const [availabilityStage, setAvailabilityStage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resultData, setResultData] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const requestInFlight = useRef(false);

  const handleSearch = async (event) => {
    event?.preventDefault?.();
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setError('');
    setLoading(true);
    try {
      const { data } = await runSmartSearch({
        query,
        technology,
        minExperience,
        location,
        availabilityStage,
        company: activeCompany,
      });
      if (data?.success) {
        setResultData(data.data);
        setRefreshCount((count) => count + 1);
      }
    } catch (requestError) {
      setError(toAIError(requestError, 'Smart candidate search failed.'));
      setRefreshCount((count) => count + 1);
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  };

  return {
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
  };
};

export default useSmartSearch;

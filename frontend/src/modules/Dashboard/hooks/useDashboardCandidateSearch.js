import { useEffect, useState } from 'react';
import { getCandidates } from '../../../services/api';

const useDashboardCandidateSearch = (activeCompany) => {
  const [searchName, setSearchName] = useState('');
  const [searchTech, setSearchTech] = useState('');
  const [searchLoc, setSearchLoc] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const hasQuery = searchName.trim() || searchTech.trim() || searchLoc.trim();
    if (!hasQuery) {
      setResults([]);
      setIsSearching(false);
      return undefined;
    }

    let searchController = null;
    const timer = setTimeout(async () => {
      searchController = new AbortController();
      setIsSearching(true);
      try {
        const { data } = await getCandidates({
          search: searchName,
          technology: searchTech,
          location: searchLoc,
          limit: 5,
        }, { signal: searchController.signal });
        setResults(data.data);
      } catch (error) {
        if (error.code !== 'ERR_CANCELED') console.error('Dashboard search error:', error);
      } finally {
        if (!searchController?.signal.aborted) setIsSearching(false);
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      searchController?.abort();
    };
  }, [searchName, searchTech, searchLoc, activeCompany]);

  return {
    searchName,
    setSearchName,
    searchTech,
    setSearchTech,
    searchLoc,
    setSearchLoc,
    results,
    isSearching,
  };
};

export default useDashboardCandidateSearch;

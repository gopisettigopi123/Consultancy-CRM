import { useCallback, useEffect, useState } from 'react';
import { getAIHistory, runTechFinder } from '../api';

const useTechFinder = (activeCompany) => {
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState(null);
  const [history, setHistory] = useState([]);
  const [refreshCount, setRefreshCount] = useState(0);

  const loadHistory = useCallback(() => {
    getAIHistory('tech_finder')
      .then(({ data }) => {
        if (data?.success) setHistory(data.data || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleAnalyze = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await runTechFinder({ jdText, company: activeCompany });
      if (data?.success) {
        setOutput(data.data);
        setRefreshCount((count) => count + 1);
        loadHistory();
      }
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Failed to analyze job description.');
    } finally {
      setLoading(false);
    }
  };

  const clearInput = () => {
    setJdText('');
    setOutput(null);
    setError('');
  };

  return {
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
  };
};

export default useTechFinder;

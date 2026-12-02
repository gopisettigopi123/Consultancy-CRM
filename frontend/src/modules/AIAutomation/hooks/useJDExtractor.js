import { useRef, useState } from 'react';
import { copyToClipboard } from '../../../utils/clipboard';
import { runJDExtractor } from '../api';
import { toAIError } from '../components/AIRequestError';

const useJDExtractor = (activeCompany) => {
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState(null);
  const [copied, setCopied] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const requestInFlight = useRef(false);

  const handleExtract = async (event) => {
    event?.preventDefault?.();
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setError('');
    setLoading(true);
    try {
      const { data } = await runJDExtractor({ jdText, company: activeCompany });
      if (data?.success) {
        setOutput(data.data);
        setRefreshCount((count) => count + 1);
      }
    } catch (requestError) {
      setError(toAIError(requestError, 'Failed to extract job description details.'));
      setRefreshCount((count) => count + 1);
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  };

  const handleCopyJson = () => {
    if (!output?.result) return;
    copyToClipboard(JSON.stringify(output.result, null, 2)).then((success) => {
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    });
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
    copied,
    refreshCount,
    handleExtract,
    handleCopyJson,
    clearInput,
  };
};

export default useJDExtractor;

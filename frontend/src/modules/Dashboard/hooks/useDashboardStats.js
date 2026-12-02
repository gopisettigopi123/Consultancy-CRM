import { useEffect, useState } from 'react';
import { getDashboardStats } from '../api';

const useDashboardStats = (activeCompany) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    getDashboardStats({ signal: controller.signal })
      .then(({ data }) => setStats(data.data))
      .catch((error) => {
        if (error.code !== 'ERR_CANCELED') console.error(error);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [activeCompany]);

  return { stats, loading };
};

export default useDashboardStats;

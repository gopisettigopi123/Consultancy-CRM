import { createContext, useCallback, useContext } from 'react';
import { Toaster, toast } from 'sonner';
import { useTheme } from './ThemeContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { theme } = useTheme();

  const notify = useCallback((message, type = 'success', description) => {
    const options = description ? { description } : undefined;

    if (type === 'error') {
      toast.error(message, options);
    } else if (type === 'warning') {
      toast.warning(message, options);
    } else {
      toast.success(message, options);
    }
  }, []);

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <Toaster
        position="top-right"
        duration={4500}
        closeButton
        richColors
        visibleToasts={4}
        theme={theme === 'dark' ? 'dark' : 'light'}
        style={{
          '--normal-bg': 'var(--bg-card)',
          '--normal-text': 'var(--text-primary)',
          '--normal-border': 'var(--border-color)',
        }}
      />
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
  return context;
};

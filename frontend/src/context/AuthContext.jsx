import { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { getMe, logoutUser } from '../services/api';


const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('crm_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const decoded = jwtDecode(token);
        if (decoded.exp * 1000 < Date.now()) {
          await logout();
        } else {
          const stored = JSON.parse(localStorage.getItem('crm_user') || '{}');
          const hasStoredUser = Boolean(stored?._id || stored?.email);
          if (active && hasStoredUser) {
            setUser(stored);
            // Cached identity is enough to render protected pages. The server
            // profile refresh continues in the background below.
            setLoading(false);
          }

          try {
            const { data: currentUser } = await getMe();
            if (active) {
              localStorage.setItem('crm_user', JSON.stringify(currentUser));
              setUser(currentUser);
            }
          } catch (error) {
            console.error('Unable to refresh the current user profile:', error);
            if (active && !hasStoredUser) await logout();
          }
        }
      } catch {
        await logout();
      } finally {
        if (active) setLoading(false);
      }

    };

    restoreSession();
    return () => {
      active = false;
    };
  }, [token]);

  const login = (userData, authToken) => {
    localStorage.setItem('crm_token', authToken);
    localStorage.setItem('crm_user', JSON.stringify(userData));
    // Only update token state if the token actually changed, to avoid re-triggering the effect
    setToken((prev) => (prev === authToken ? prev : authToken));
    setUser(userData);
  };

  /**
   * Update the in-memory user AND localStorage without touching the token at all.
   * Use this for profile updates so the loading/flicker cycle is never triggered.
   */
  const updateUser = (updatedUserData) => {
    const merged = { ...JSON.parse(localStorage.getItem('crm_user') || '{}'), ...updatedUserData };
    localStorage.setItem('crm_user', JSON.stringify(merged));
    setUser(merged);
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch (e) {
      console.error('Logout API failed:', e);
    }
    localStorage.removeItem('crm_token');
    localStorage.removeItem('crm_user');
    setToken(null);
    setUser(null);
  };


  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

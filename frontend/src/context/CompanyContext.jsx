import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useAuth } from './AuthContext';

const CompanyContext = createContext();

const COMPANIES = ['BNS', 'CQ', 'TB', 'ALICE'];

export const CompanyProvider = ({ children }) => {
  const { user } = useAuth();
  const [activeCompany, setActiveCompany] = useState(() => {
    return localStorage.getItem('crm_active_company') || 'BNS';
  });
  const roleName = user?.role?.name || user?.role;
  const isOrganizationAdmin = roleName === 'Admin' || roleName === 'Admin Team';
  const allowedCompanies = Array.isArray(user?.allowedCompanies) ? user.allowedCompanies : [];
  const companies = useMemo(() => (
    isOrganizationAdmin
      ? ['ALL', ...COMPANIES]
      : allowedCompanies.length && allowedCompanies.every((company) => COMPANIES.includes(company))
        ? ['ALL', ...allowedCompanies]
        : []
  ), [isOrganizationAdmin, allowedCompanies]);

  useEffect(() => {
    if (!user) return;
    if (!isOrganizationAdmin && companies.length && !companies.includes(activeCompany)) {
      setActiveCompany(allowedCompanies[0] || '');
    } else if (isOrganizationAdmin && !['ALL' , ...COMPANIES].includes(activeCompany)) {
      setActiveCompany(COMPANIES[0]);
    } else if (!isOrganizationAdmin && companies.length === 0 && activeCompany) {
      setActiveCompany('');
    }
  }, [user, isOrganizationAdmin, companies, activeCompany]);

  useEffect(() => {
    if (activeCompany) localStorage.setItem('crm_active_company', activeCompany);
    else localStorage.removeItem('crm_active_company');
  }, [activeCompany]);

  return (
    <CompanyContext.Provider value={{ activeCompany, setActiveCompany, companies }}>
      {children}
    </CompanyContext.Provider>
  );
};

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error('useCompany must be used within a CompanyProvider');
  }
  return context;
};

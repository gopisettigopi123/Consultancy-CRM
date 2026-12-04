import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { MdLogout, MdExpandMore, MdChevronRight, MdMenuOpen, MdMenu } from 'react-icons/md';
import { navSections } from './sidebarConfig';
import { hasAccess } from '../../utils/accessControl';

const Sidebar = ({
  isOpen,
  isCollapsed = false,
  isPinnedCollapsed = isCollapsed,
  onToggleCollapse,
  onClose,
  onMouseEnter,
  onMouseLeave
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const userScope = user?._id || user?.email || 'default';
  const expandedStorageKey = `crm_sidebar_expanded_${userScope}`;

  // Escape key support to close Sidebar overlay on tablet/mobile
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && window.innerWidth <= 1024) onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Single-open accordion state, persisted per user
  const [expandedCategory, setExpandedCategory] = useState(() => {
    return localStorage.getItem(expandedStorageKey) || '';
  });

  // Automatically expand the parent group containing the current active route
  useEffect(() => {
    let matchedCategory = '';
    for (const sec of navSections) {
      for (const item of sec.items) {
        if (
          item.items &&
          item.items.some((child) => pathname === child.to || pathname.startsWith(child.to + '/'))
        ) {
          matchedCategory = item.category;
          break;
        }
      }
      if (matchedCategory) break;
    }

    if (matchedCategory) {
      setExpandedCategory(matchedCategory);
      localStorage.setItem(expandedStorageKey, matchedCategory);
    }
  }, [pathname, expandedStorageKey]);

  const toggleGroup = useCallback(
    (category) => {
      setExpandedCategory((prev) => {
        const next = prev === category ? '' : category;
        localStorage.setItem(expandedStorageKey, next);
        return next;
      });
    },
    [expandedStorageKey]
  );

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  const handleMobileClose = useCallback(() => {
    if (window.innerWidth <= 1024) onClose();
  }, [onClose]);

  // Strict Fail-Closed Access Control Logic
  const canAccess = useCallback(
    (item) => {
      if (!user) return false;
      if (item.items) {
        return item.items.some((child) => canAccess(child));
      }
      if (!item.roles && !item.permission && !item.permissions) {
        return false;
      }
      return hasAccess(user, item);
    },
    [user]
  );

  // Filter sections & groups by RBAC permissions, hiding empty groups/sections
  const visibleSections = useMemo(() => {
    return navSections
      .map((sec) => ({
        ...sec,
        items: sec.items
          .map((item) => {
            if (!item.items) {
              return canAccess(item) ? item : null;
            }
            const visibleChildren = item.items.filter((sub) => canAccess(sub));
            if (visibleChildren.length === 0) return null;
            return { ...item, items: visibleChildren };
          })
          .filter(Boolean),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [canAccess]);

  if (!user) return null;

  return (
    <aside
      className={`sidebar
    ${isOpen ? 'open' : ''}
    ${isCollapsed ? 'collapsed' : ''}
  `}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="sidebar-brand">
        <div className="sidebar-brand-row">

          <div className="sidebar-brand-identity">
            <img
              src="/dist/assets/logo.png"
              alt="KNR INFO"
              className="sidebar-logo"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/logo.png';
              }}
            />

            {!isCollapsed && (
              <span className="sidebar-subtitle">
                Recruitment Management
              </span>
            )}
          </div>

          {onToggleCollapse && (
            <button
              type="button"
              className="sidebar-collapse-btn"
              onClick={onToggleCollapse}
              title={
                isPinnedCollapsed
                  ? 'Expand Sidebar'
                  : 'Collapse Sidebar'
              }
              aria-label={
                isPinnedCollapsed
                  ? 'Expand Sidebar'
                  : 'Collapse Sidebar'
              }
            >
              {isPinnedCollapsed ? (
                <MdMenu size={18} />
              ) : (
                <MdMenuOpen size={18} />
              )}
            </button>
          )}

        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Main Navigation">
        {visibleSections.map((sec) => (
          <div key={sec.section} className="nav-section-group">
            {!isCollapsed && <div className="nav-section-label">{sec.section}</div>}
            {sec.items.map((group) => {
              const groupKey = group.category || group.label;

              // Standalone route (e.g. Dashboard)
              if (group.to) {
                return (
                  <NavLink
                    key={groupKey}
                    to={group.to}
                    end={group.to === '/'}
                    title={group.label}
                    data-tooltip={isCollapsed ? group.label : undefined}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    onClick={handleMobileClose}
                  >
                    {group.icon}
                    {!isCollapsed && <span>{group.label}</span>}
                  </NavLink>
                );
              }

              // Accordion parent group
              const isExpanded = expandedCategory === group.category;
              const hasActiveChild = group.items.some(
                (child) => pathname === child.to || pathname.startsWith(child.to + '/')
              );

              return (
                <div key={groupKey} className="nav-group mb-1">
                  <div
                    className={`nav-link group-header ${isExpanded || hasActiveChild ? 'group-active' : ''}`}
                    onClick={() => {
                      if (isCollapsed && group.items[0]?.to) {
                        navigate(group.items[0].to);
                        handleMobileClose();
                      } else {
                        toggleGroup(group.category);
                      }
                    }}
                    title={group.category}
                    data-tooltip={isCollapsed ? group.category : undefined}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleGroup(group.category);
                      }
                    }}
                    style={{
                      cursor: 'pointer',
                      justifyContent: isCollapsed ? 'center' : 'space-between',
                    }}
                  >
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      {group.icon}
                      {!isCollapsed && <span className="text-truncate">{group.category}</span>}
                    </div>
                    {!isCollapsed && (isExpanded ? <MdExpandMore size={18} /> : <MdChevronRight size={18} />)}
                  </div>

                  {!isCollapsed && isExpanded && (
                    <div className="nav-sub-menu">
                      {group.items.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          title={item.label}
                          className={({ isActive }) => `nav-link sub-link ${isActive ? 'active' : ''}`}
                          onClick={handleMobileClose}
                        >
                          {item.icon}
                          <span className="text-truncate">{item.label}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        {!isCollapsed && (
          <div className="user-badge mb-2 pb-2 border-bottom border-secondary-subtle gap-2">
            <div className="user-avatar" style={{ width: 32, height: 32, fontSize: '0.9rem' }}>
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div
              className="sidebar-user-info cursor-pointer"
              title="Manage Profile"
              onClick={() => document.querySelector('.topbar-actions .user-badge')?.click()}
            >
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-role">{user.email || 'User'}</div>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          title="Logout"
          data-tooltip={isCollapsed ? 'Logout' : undefined}
          className="sidebar-logout-btn d-flex align-items-center justify-content-center gap-2"
        >
          <MdLogout size={16} /> {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

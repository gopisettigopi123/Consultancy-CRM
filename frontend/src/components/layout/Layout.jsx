import { useState, useEffect, useCallback } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAuth } from '../../context/AuthContext';

const Layout = ({ children }) => {
  const { user } = useAuth();
  const userScope = user?._id || user?.email || 'default';
  const collapseStorageKey = `crm_sidebar_collapsed_${userScope}`;

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem(collapseStorageKey) === 'true';
  });
  const [sidebarHovered, setSidebarHovered] = useState(false);

  const isHoverExpanded = sidebarCollapsed && sidebarHovered;
  const handleSidebarMouseEnter = () => {
    const canHover = window.matchMedia(
      '(min-width: 1025px) and (hover: hover) and (pointer: fine)'
    ).matches;

    if (canHover && sidebarCollapsed) {
      setSidebarHovered(true);
    }
  };

  const handleSidebarMouseLeave = () => {
    setSidebarHovered(false);
  };

  useEffect(() => {
    setSidebarCollapsed(localStorage.getItem(collapseStorageKey) === 'true');
  }, [collapseStorageKey]);

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const closeSidebar = () => setSidebarOpen(false);

  const toggleCollapse = useCallback(() => {
    setSidebarHovered(false);

    setSidebarCollapsed((prev) => {
      const next = !prev;

      localStorage.setItem(
        collapseStorageKey,
        String(next)
      );

      return next;
    });
  }, [collapseStorageKey]);

  useEffect(() => {
    // Prevent background scrolling on mobile when sidebar is open
    if (sidebarOpen && window.innerWidth <= 1024) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [sidebarOpen]);

  return (
    <div
      className={`app-layout
    ${sidebarCollapsed ? 'sidebar-collapsed' : ''}
    ${isHoverExpanded ? 'sidebar-hover-expanded' : ''}
  `}
    >
      {/* Overlay for mobile when sidebar is open */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={closeSidebar} />
      )}
      <Sidebar
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed && !isHoverExpanded}
        isPinnedCollapsed={sidebarCollapsed}
        onToggleCollapse={toggleCollapse}
        onClose={closeSidebar}
        onMouseEnter={handleSidebarMouseEnter}
        onMouseLeave={handleSidebarMouseLeave}
      />
      <div className="main-content">
        <Navbar onToggleSidebar={toggleSidebar} />
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdNotifications, MdHistory, MdPeople, MdSend, MdClear, MdCheckCircle, MdDoneAll } from 'react-icons/md';
import { getActivityLogs } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import moment from 'moment';

const resolveNotificationRoute = (action = '', details = '') => {
    const text = `${action} ${details}`.toLowerCase();
    if (text.includes('candidate')) return '/candidates';
    if (text.includes('training')) return '/training';
    if (text.includes('mock')) return '/mocks';
    if (text.includes('marketing')) return '/marketing';
    if (text.includes('vendor')) return '/vendors';
    if (text.includes('submit') || text.includes('submission')) return '/submissions';
    if (text.includes('payment') || text.includes('finance')) return '/balance';
    if (text.includes('employee')) return '/employees';
    if (text.includes('payroll')) return '/payroll';
    if (text.includes('attendance')) return '/attendance';
    if (text.includes('ai_tech')) return '/ai/tech-finder';
    if (text.includes('ai_jd')) return '/ai/jd-extractor';
    if (text.includes('ai_resume')) return '/ai/resume-analyzer';
    if (text.includes('ai_smart')) return '/ai/smart-search';
    if (text.includes('user') || text.includes('role')) return '/users';
    return '/system-logs';
};

const NotificationPanel = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const storageKey = `crm_read_notifs_${user?._id || user?.email || 'default'}`;

    const [open, setOpen] = useState(false);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [readIds, setReadIds] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(storageKey) || '[]');
        } catch {
            return [];
        }
    });
    const panelRef = useRef(null);

    const fetchLogs = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getActivityLogs();
            if (res.data?.success) {
                setLogs(res.data.data?.slice(0, 20) || []);
            }
        } catch {
            // silent fail — notifications are non-critical
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch immediately on mount so unread count shows without clicking
    useEffect(() => {
        if (user) {
            fetchLogs();
        }
    }, [user, fetchLogs]);

    // Refresh when panel opens
    useEffect(() => {
        if (open) fetchLogs();
    }, [open, fetchLogs]);

    // Click-outside to close
    useEffect(() => {
        const handleOutside = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
        };
        if (open) document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, [open]);

    const readSet = useMemo(() => new Set(readIds), [readIds]);
    const unreadCount = useMemo(
        () => logs.filter((log) => !readSet.has(log._id)).length,
        [logs, readSet]
    );

    const markAsRead = (id) => {
        if (!id || readSet.has(id)) return;
        const next = [...readIds, id].slice(-100);
        setReadIds(next);
        localStorage.setItem(storageKey, JSON.stringify(next));
    };

    const markAllRead = () => {
        const allIds = logs.map((l) => l._id).filter(Boolean);
        const merged = Array.from(new Set([...readIds, ...allIds])).slice(-100);
        setReadIds(merged);
        localStorage.setItem(storageKey, JSON.stringify(merged));
    };

    const handleNotificationClick = (log) => {
        markAsRead(log._id);
        setOpen(false);
        const targetRoute = resolveNotificationRoute(log.action, log.details);
        navigate(targetRoute);
    };

    const getIcon = (action = '') => {
        const a = action.toLowerCase();
        if (a.includes('login')) return <MdCheckCircle className="notif-icon notif-icon--success" />;
        if (a.includes('candidate') || a.includes('register')) return <MdPeople className="notif-icon notif-icon--info" />;
        if (a.includes('submit')) return <MdSend className="notif-icon notif-icon--warn" />;
        return <MdHistory className="notif-icon notif-icon--muted" />;
    };

    return (
        <div className="notif-wrapper" ref={panelRef}>
            <button
                className="btn-icon"
                title="Notifications"
                onClick={() => setOpen((prev) => !prev)}
                aria-label={`Notifications — ${unreadCount} unread`}
                aria-expanded={open}
                style={{ position: 'relative' }}
            >
                <MdNotifications size={20} />
                {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
                )}
            </button>

            {open && (
                <div className="notif-panel" role="dialog" aria-label="Notifications panel">
                    <div className="notif-header">
                        <span className="notif-title">
                            Notifications {unreadCount > 0 && <small className="text-primary ms-1">({unreadCount} new)</small>}
                        </span>
                        <div className="d-flex align-items-center gap-1">
                            {unreadCount > 0 && (
                                <button
                                    className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                                    onClick={markAllRead}
                                    title="Mark all as read"
                                    style={{ fontSize: '0.72rem', padding: '2px 8px' }}
                                >
                                    <MdDoneAll size={14} /> Read All
                                </button>
                            )}
                            <button className="btn-icon" onClick={fetchLogs} title="Refresh" disabled={loading} style={{ padding: 4 }}>
                                <MdHistory size={16} />
                            </button>
                            <button className="btn-icon" onClick={() => setOpen(false)} title="Close" style={{ padding: 4 }}>
                                <MdClear size={16} />
                            </button>
                        </div>
                    </div>

                    <div className="notif-body">
                        {loading && logs.length === 0 ? (
                            <div className="notif-empty">
                                <span className="spinner-border spinner-border-sm text-primary" />
                                <span style={{ marginLeft: 10 }}>Loading...</span>
                            </div>
                        ) : logs.length === 0 ? (
                            <div className="notif-empty">
                                <MdNotifications size={30} style={{ opacity: 0.3 }} />
                                <p>No notifications yet.</p>
                            </div>
                        ) : (
                            logs.map((log, idx) => {
                                const isUnread = !readSet.has(log._id);
                                return (
                                    <div
                                        key={log._id || idx}
                                        className="notif-item"
                                        onClick={() => handleNotificationClick(log)}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                handleNotificationClick(log);
                                            }
                                        }}
                                        style={{
                                            cursor: 'pointer',
                                            opacity: isUnread ? 1 : 0.65,
                                            background: isUnread ? 'rgba(37, 99, 235, 0.04)' : 'transparent',
                                        }}
                                    >
                                        <div className="notif-icon-wrap">{getIcon(log.action)}</div>
                                        <div className="notif-content">
                                            <div className="notif-action d-flex align-items-center justify-content-between gap-2">
                                                <span className="text-truncate">{log.action}</span>
                                                {isUnread && (
                                                    <span
                                                        className="rounded-circle bg-primary flex-shrink-0"
                                                        style={{ width: 7, height: 7 }}
                                                        title="Unread"
                                                    />
                                                )}
                                            </div>
                                            <div className="notif-details">{log.details}</div>
                                            <div className="notif-meta">
                                                {log.user?.name || 'System'} &bull; {log.timestamp ? moment(log.timestamp).fromNow() : ''}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {logs.length > 0 && (
                        <div className="notif-footer">
                            Click any notification to view &amp; mark as read
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationPanel;

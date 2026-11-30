import { useState, useEffect, useRef, useCallback } from 'react';
import { MdNotifications, MdHistory, MdPeople, MdSend, MdClear, MdCheckCircle } from 'react-icons/md';
import { getActivityLogs } from '../../services/api';
import moment from 'moment';

const NotificationPanel = () => {
    const [open, setOpen] = useState(false);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const panelRef = useRef(null);

    const fetchLogs = useCallback(async () => {
        if (loading) return;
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

    // Fetch when panel opens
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

    const getIcon = (action = '') => {
        const a = action.toLowerCase();
        if (a.includes('login')) return <MdCheckCircle className="notif-icon notif-icon--success" />;
        if (a.includes('candidate') || a.includes('register')) return <MdPeople className="notif-icon notif-icon--info" />;
        if (a.includes('submit')) return <MdSend className="notif-icon notif-icon--warn" />;
        return <MdHistory className="notif-icon notif-icon--muted" />;
    };

    const unread = logs.length;

    return (
        <div className="notif-wrapper" ref={panelRef}>
            <button
                className="btn-icon"
                title="Notifications"
                onClick={() => setOpen(prev => !prev)}
                aria-label={`Notifications — ${unread} items`}
                aria-expanded={open}
            >
                <MdNotifications size={20} />
                {unread > 0 && (
                    <span className="notification-badge">{unread > 99 ? '99+' : unread}</span>
                )}
            </button>

            {open && (
                <div className="notif-panel" role="dialog" aria-label="Notifications panel">
                    {/* Header */}
                    <div className="notif-header">
                        <span className="notif-title">Notifications</span>
                        <div className="d-flex align-items-center gap-2">
                            <button className="btn-icon" onClick={fetchLogs} title="Refresh" disabled={loading} style={{ padding: 4 }}>
                                <MdHistory size={16} />
                            </button>
                            <button className="btn-icon" onClick={() => setOpen(false)} title="Close" style={{ padding: 4 }}>
                                <MdClear size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="notif-body">
                        {loading ? (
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
                            logs.map((log, idx) => (
                                <div key={log._id || idx} className="notif-item">
                                    <div className="notif-icon-wrap">{getIcon(log.action)}</div>
                                    <div className="notif-content">
                                        <div className="notif-action">{log.action}</div>
                                        <div className="notif-details">{log.details}</div>
                                        <div className="notif-meta">
                                            {log.user?.name || 'System'} &bull; {log.timestamp ? moment(log.timestamp).fromNow() : ''}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {logs.length > 0 && (
                        <div className="notif-footer">
                            Showing {logs.length} recent events
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationPanel;

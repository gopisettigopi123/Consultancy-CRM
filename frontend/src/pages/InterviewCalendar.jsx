import React, { useState, useEffect, useCallback } from 'react';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal, { ModalBody, ModalFooter } from '../components/ui/Modal';
import { useCompany } from '../context/CompanyContext';
import {
    getInterviews,
    createInterview,
    updateInterview,
    deleteInterview,
    getCandidates,
} from '../services/api';
import moment from 'moment';
import { MdEvent, MdAdd, MdDelete, MdVideoCall } from 'react-icons/md';

const EMPTY_FORM = {
    candidate: '',
    candidateName: '',
    clientName: '',
    round: 'Technical',
    interviewDate: '',
    timezone: 'America/New_York',
    meetingLink: '',
    interviewer: '',
    status: 'Scheduled',
    company: 'BNS',
};

const InterviewCalendar = () => {
    const { activeCompany } = useCompany();
    const [interviews, setInterviews] = useState([]);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [intRes, candRes] = await Promise.all([
                getInterviews({ status: filterStatus || undefined }),
                getCandidates({ limit: 100 }),
            ]);
            if (intRes.data?.success) setInterviews(intRes.data.data || []);
            if (candRes.data?.success) setCandidates(candRes.data.data || []);
        } catch (err) {
            console.error('Failed to load interviews:', err);
        } finally {
            setLoading(false);
        }
    }, [filterStatus]);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    const handleCandidateSelect = (id) => {
        const found = candidates.find((c) => c._id === id);
        setForm((prev) => ({
            ...prev,
            candidate: id,
            candidateName: found ? found.fullName : prev.candidateName,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            await createInterview(form);
            setShowModal(false);
            setForm(EMPTY_FORM);
            fetchAll();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to schedule interview.');
        } finally {
            setSaving(false);
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            await updateInterview(id, { status });
            fetchAll();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to update status.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this interview event?')) return;
        try {
            await deleteInterview(id);
            fetchAll();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to delete interview.');
        }
    };

    const columns = [
        {
            header: 'Date & Time',
            render: (i) => (
                <div>
                    <div className="fw-semibold">{moment(i.interviewDate).format('MMM DD, YYYY')}</div>
                    <small className="text-muted-crm">{moment(i.interviewDate).format('hh:mm A')} ({i.timezone})</small>
                </div>
            ),
        },
        { header: 'Candidate', render: (i) => <span className="fw-bold">{i.candidateName}</span> },
        { header: 'Client', accessor: 'clientName' },
        { header: 'Round', render: (i) => <Badge status="mock" label={i.round} /> },
        {
            header: 'Meeting',
            render: (i) =>
                i.meetingLink ? (
                    <a href={i.meetingLink} target="_blank" rel="noreferrer" className="d-inline-flex align-items-center gap-1 small">
                        <MdVideoCall size={16} /> Join
                    </a>
                ) : (
                    <span className="text-muted-crm small">—</span>
                ),
        },
        {
            header: 'Status',
            render: (i) => (
                <select
                    className="form-select form-select-sm"
                    style={{ width: 130 }}
                    value={i.status}
                    onChange={(e) => handleStatusChange(i._id, e.target.value)}
                >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Rescheduled">Rescheduled</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
            ),
        },
        {
            header: 'Actions',
            render: (i) => (
                <button className="btn-icon text-danger" title="Delete" onClick={() => handleDelete(i._id)}>
                    <MdDelete size={17} />
                </button>
            ),
        },
    ];

    return (
        <div className="container-fluid py-4">
            <div className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                    <h4 className="fw-bold mb-1 d-flex align-items-center gap-2">
                        <MdEvent className="text-primary" /> Interview Calendar
                    </h4>
                    <p className="text-muted-crm mb-0">Schedule, track, and manage upcoming client &amp; technical interviews.</p>
                </div>
                <button
                    className="btn btn-primary d-flex align-items-center gap-1"
                    onClick={() => { setForm({ ...EMPTY_FORM, company: activeCompany || 'BNS' }); setError(''); setShowModal(true); }}
                >
                    <MdAdd size={18} /> Schedule Interview
                </button>
            </div>

            <div className="crm-card mb-3">
                <select className="form-select form-select-sm" style={{ width: 200 }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                    <option value="">All Statuses</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Rescheduled">Rescheduled</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
            </div>

            <div className="crm-card">
                {loading ? (
                    <div className="text-center py-4 text-muted-crm">Loading interviews...</div>
                ) : (
                    <Table columns={columns} data={interviews} keyField="_id" />
                )}
            </div>

            <Modal show={showModal} onClose={() => setShowModal(false)} title="Schedule Interview" size="md">
                <form onSubmit={handleSubmit}>
                    <ModalBody>
                        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Select Candidate</label>
                                <select className="form-select" value={form.candidate} onChange={(e) => handleCandidateSelect(e.target.value)}>
                                    <option value="">-- Optional: Select --</option>
                                    {candidates.map((c) => (
                                        <option key={c._id} value={c._id}>{c.fullName} ({c.technology})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Candidate Name *</label>
                                <input className="form-control" value={form.candidateName} onChange={(e) => setForm({ ...form, candidateName: e.target.value })} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Client Name *</label>
                                <input className="form-control" value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Round</label>
                                <select className="form-select" value={form.round} onChange={(e) => setForm({ ...form, round: e.target.value })}>
                                    <option value="Screening">Screening</option>
                                    <option value="Technical">Technical</option>
                                    <option value="Final">Final</option>
                                    <option value="Mock">Mock</option>
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Date &amp; Time *</label>
                                <input type="datetime-local" className="form-control" value={form.interviewDate} onChange={(e) => setForm({ ...form, interviewDate: e.target.value })} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Timezone</label>
                                <select className="form-select" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })}>
                                    <option value="America/New_York">EST (America/New_York)</option>
                                    <option value="America/Chicago">CST (America/Chicago)</option>
                                    <option value="America/Los_Angeles">PST (America/Los_Angeles)</option>
                                    <option value="Asia/Kolkata">IST (Asia/Kolkata)</option>
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Meeting Link</label>
                                <input className="form-control" placeholder="https://meet.google.com/..." value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Interviewer</label>
                                <input className="form-control" placeholder="Interviewer Name" value={form.interviewer} onChange={(e) => setForm({ ...form, interviewer: e.target.value })} />
                            </div>
                        </div>
                    </ModalBody>
                    <ModalFooter>
                        <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Scheduling...' : 'Schedule Interview'}
                        </button>
                    </ModalFooter>
                </form>
            </Modal>
        </div>
    );
};

export default InterviewCalendar;

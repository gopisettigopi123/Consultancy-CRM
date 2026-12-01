import React, { useState, useEffect, useCallback } from 'react';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal, { ModalBody, ModalFooter } from '../components/ui/Modal';
import { useCompany } from '../context/CompanyContext';
import {
    getRequirements,
    createRequirement,
    updateRequirement,
    deleteRequirement,
    getAllVendors,
} from '../services/api';
import { MdWorkOutline, MdAdd, MdEdit, MdDelete, MdSearch } from 'react-icons/md';

const EMPTY_FORM = {
    jobTitle: '',
    clientName: '',
    vendor: '',
    vendorName: '',
    company: 'BNS',
    experienceRequired: '',
    location: '',
    workArrangement: 'Remote',
    employmentType: 'C2C',
    rate: '',
    duration: '',
    mandatorySkills: '',
    preferredSkills: '',
    description: '',
    status: 'Open',
    priority: 'Medium',
};

const JobRequirements = () => {
    const { activeCompany } = useCompany();
    const [requirements, setRequirements] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [reqRes, venRes] = await Promise.all([
                getRequirements({ status: filterStatus || undefined, search: search || undefined }),
                getAllVendors(),
            ]);
            if (reqRes.data?.success) setRequirements(reqRes.data.data || []);
            if (venRes.data?.success) setVendors(venRes.data.data || []);
        } catch (err) {
            console.error('Failed to load job requirements:', err);
        } finally {
            setLoading(false);
        }
    }, [filterStatus, search]);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    const openAdd = () => {
        setEditing(null);
        setForm({ ...EMPTY_FORM, company: activeCompany || 'BNS' });
        setError('');
        setShowModal(true);
    };

    const openEdit = (req) => {
        setEditing(req);
        setForm({
            jobTitle: req.jobTitle || '',
            clientName: req.clientName || '',
            vendor: req.vendor?._id || '',
            vendorName: req.vendorName || '',
            company: req.company || 'BNS',
            experienceRequired: req.experienceRequired || '',
            location: req.location || '',
            workArrangement: req.workArrangement || 'Remote',
            employmentType: req.employmentType || 'C2C',
            rate: req.rate || '',
            duration: req.duration || '',
            mandatorySkills: Array.isArray(req.mandatorySkills) ? req.mandatorySkills.join(', ') : '',
            preferredSkills: Array.isArray(req.preferredSkills) ? req.preferredSkills.join(', ') : '',
            description: req.description || '',
            status: req.status || 'Open',
            priority: req.priority || 'Medium',
        });
        setError('');
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            if (editing) {
                await updateRequirement(editing._id, form);
            } else {
                await createRequirement(form);
            }
            setShowModal(false);
            fetchAll();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to save requirement.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this job requirement?')) return;
        try {
            await deleteRequirement(id);
            fetchAll();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to delete requirement.');
        }
    };

    const columns = [
        { header: 'Code', render: (r) => <span className="fw-bold text-primary">{r.requirementCode}</span> },
        {
            header: 'Job Title',
            render: (r) => (
                <div>
                    <div className="fw-semibold">{r.jobTitle}</div>
                    <small className="text-muted-crm">{r.clientName} {r.location ? `• ${r.location}` : ''}</small>
                </div>
            ),
        },
        { header: 'Type / Rate', render: (r) => `${r.employmentType || '—'} ${r.rate ? `• ${r.rate}` : ''}` },
        {
            header: 'Skills',
            render: (r) => (
                <div className="d-flex flex-wrap gap-1" style={{ maxWidth: 220 }}>
                    {(r.mandatorySkills || []).slice(0, 3).map((s, i) => (
                        <span key={i} className="badge bg-primary-subtle text-primary">{s}</span>
                    ))}
                </div>
            ),
        },
        {
            header: 'Priority',
            render: (r) => (
                <Badge
                    status={r.priority === 'High' ? 'Rejected' : r.priority === 'Medium' ? 'Upcoming' : 'Selected'}
                    label={r.priority}
                />
            ),
        },
        {
            header: 'Status',
            render: (r) => (
                <Badge
                    status={r.status === 'Filled' ? 'Selected' : r.status === 'Closed' ? 'Rejected' : 'Upcoming'}
                    label={r.status}
                />
            ),
        },
        {
            header: 'Actions',
            render: (r) => (
                <div className="d-flex gap-1">
                    <button className="btn-icon" title="Edit" onClick={() => openEdit(r)}><MdEdit size={17} /></button>
                    <button className="btn-icon text-danger" title="Delete" onClick={() => handleDelete(r._id)}><MdDelete size={17} /></button>
                </div>
            ),
        },
    ];

    return (
        <div className="container-fluid py-4">
            <div className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                    <h4 className="fw-bold mb-1 d-flex align-items-center gap-2">
                        <MdWorkOutline className="text-primary" /> Centralized Job Requirements
                    </h4>
                    <p className="text-muted-crm mb-0">Store, track, and manage all incoming client &amp; vendor JDs.</p>
                </div>
                <button className="btn btn-primary d-flex align-items-center gap-1" onClick={openAdd}>
                    <MdAdd size={18} /> Add Requirement
                </button>
            </div>

            <div className="crm-card mb-3">
                <div className="row g-2 align-items-center">
                    <div className="col-md-6">
                        <div className="search-wrapper">
                            <MdSearch className="search-icon" />
                            <input
                                placeholder="Search by title, client, code, or location..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-md-3">
                        <select className="form-select form-select-sm" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                            <option value="">All Statuses</option>
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Filled">Filled</option>
                            <option value="On Hold">On Hold</option>
                            <option value="Closed">Closed</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="crm-card">
                {loading ? (
                    <div className="text-center py-4 text-muted-crm">Loading job requirements...</div>
                ) : (
                    <Table columns={columns} data={requirements} keyField="_id" />
                )}
            </div>

            <Modal show={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Job Requirement' : 'Add Job Requirement'} size="lg">
                <form onSubmit={handleSubmit}>
                    <ModalBody>
                        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Job Title *</label>
                                <input className="form-control" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Client Name *</label>
                                <input className="form-control" value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} required />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label small fw-semibold">Vendor (Optional)</label>
                                <select className="form-select" value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })}>
                                    <option value="">-- Select Vendor --</option>
                                    {vendors.map((v) => (
                                        <option key={v._id} value={v._id}>{v.vendorName} ({v.vendorCompany})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label small fw-semibold">Company</label>
                                <select className="form-select" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })}>
                                    <option value="BNS">BNS</option>
                                    <option value="CQ">CQ</option>
                                    <option value="TB">TB</option>
                                    <option value="ALICE">ALICE</option>
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label small fw-semibold">Location</label>
                                <input className="form-control" placeholder="e.g. Austin, TX" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label small fw-semibold">Work Mode</label>
                                <select className="form-select" value={form.workArrangement} onChange={(e) => setForm({ ...form, workArrangement: e.target.value })}>
                                    <option value="Remote">Remote</option>
                                    <option value="Hybrid">Hybrid</option>
                                    <option value="Onsite">Onsite</option>
                                    <option value="Not specified">Not specified</option>
                                </select>
                            </div>
                            <div className="col-md-3">
                                <label className="form-label small fw-semibold">Employment Type</label>
                                <select className="form-select" value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })}>
                                    <option value="C2C">C2C</option>
                                    <option value="W2">W2</option>
                                    <option value="Full-Time">Full-Time</option>
                                    <option value="Contract">Contract</option>
                                </select>
                            </div>
                            <div className="col-md-3">
                                <label className="form-label small fw-semibold">Rate</label>
                                <input className="form-control" placeholder="e.g. $75/hr" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label small fw-semibold">Duration</label>
                                <input className="form-control" placeholder="e.g. 12 months" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Mandatory Skills (comma-separated)</label>
                                <input className="form-control" placeholder="Java, Spring Boot, AWS" value={form.mandatorySkills} onChange={(e) => setForm({ ...form, mandatorySkills: e.target.value })} />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label small fw-semibold">Priority</label>
                                <select className="form-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                                    <option value="High">High</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Low">Low</option>
                                </select>
                            </div>
                            <div className="col-md-3">
                                <label className="form-label small fw-semibold">Status</label>
                                <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                                    <option value="Open">Open</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Filled">Filled</option>
                                    <option value="On Hold">On Hold</option>
                                    <option value="Closed">Closed</option>
                                </select>
                            </div>
                            <div className="col-12">
                                <label className="form-label small fw-semibold">Job Description</label>
                                <textarea className="form-control" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                            </div>
                        </div>
                    </ModalBody>
                    <ModalFooter>
                        <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Saving...' : editing ? 'Update Requirement' : 'Save Requirement'}
                        </button>
                    </ModalFooter>
                </form>
            </Modal>
        </div>
    );
};

export default JobRequirements;

import React, { useState, useEffect } from 'react';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal, { ModalBody, ModalFooter } from '../components/ui/Modal';
import { MdEmail, MdPhone, MdLocationOn, MdAdd, MdDelete } from 'react-icons/md';
import { getEmployees, createEmployee, deleteEmployee } from '../services/api';

const EMPTY_FORM = {
    employeeId: '',
    name: '',
    role: '',
    email: '',
    phone: '',
    location: '',
    department: 'Operations',
    status: 'Active',
};

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const { data } = await getEmployees();
            if (data?.success) setEmployees(data.data || []);
        } catch (err) {
            console.error('Failed to load employees:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const { data } = await createEmployee(form);
            if (data?.success) {
                setShowModal(false);
                setForm(EMPTY_FORM);
                fetchEmployees();
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add employee.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this employee record?')) return;
        try {
            await deleteEmployee(id);
            fetchEmployees();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to delete employee.');
        }
    };

    const columns = [
        {
            header: 'Employee',
            render: (e) => (
                <div className="d-flex align-items-center">
                    <div className="user-avatar me-2" style={{ width: 32, height: 32, fontSize: '0.8rem' }}>
                        {e.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div className="fw-bold">{e.name}</div>
                        <div className="text-muted-crm small">{e.employeeId}</div>
                    </div>
                </div>
            ),
        },
        { header: 'Role', accessor: 'role' },
        { header: 'Department', accessor: 'department' },
        {
            header: 'Contact',
            render: (e) => (
                <div style={{ fontSize: '0.8rem' }}>
                    <div className="d-flex align-items-center gap-1"><MdEmail size={12} /> {e.email}</div>
                    <div className="d-flex align-items-center gap-1 text-muted-crm"><MdPhone size={12} /> {e.phone || '—'}</div>
                </div>
            ),
        },
        {
            header: 'Location',
            render: (e) => (
                <div className="d-flex align-items-center gap-1 small">
                    <MdLocationOn className="text-danger" /> {e.location || '—'}
                </div>
            ),
        },
        {
            header: 'Status',
            render: (e) => (
                <Badge
                    status={e.status === 'Active' ? 'Selected' : e.status === 'On Leave' ? 'Upcoming' : 'Rejected'}
                    label={e.status}
                />
            ),
        },
        {
            header: 'Actions',
            render: (e) => (
                <button className="btn-icon text-danger" title="Delete Employee" onClick={() => handleDelete(e._id)}>
                    <MdDelete size={18} />
                </button>
            ),
        },
    ];

    return (
        <div className="container-fluid py-4">
            <div className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                    <h4 className="fw-bold mb-1">Employee Directory</h4>
                    <p className="text-muted-crm mb-0">Manage internal HR records and employee information.</p>
                </div>
                <button className="btn btn-primary d-flex align-items-center gap-1" onClick={() => { setError(''); setShowModal(true); }}>
                    <MdAdd size={18} /> Add Employee
                </button>
            </div>

            <div className="crm-card">
                {loading ? (
                    <div className="text-center py-4 text-muted-crm">Loading employees...</div>
                ) : (
                    <Table columns={columns} data={employees} keyField="_id" />
                )}
            </div>

            <Modal show={showModal} onClose={() => setShowModal(false)} title="Add New Employee" size="md">
                <form onSubmit={handleSubmit}>
                    <ModalBody>
                        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}
                        <div className="row g-3">
                            <div className="col-md-4">
                                <label className="form-label small fw-semibold">Employee ID *</label>
                                <input className="form-control" placeholder="e.g. KNR001" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} required />
                            </div>
                            <div className="col-md-8">
                                <label className="form-label small fw-semibold">Full Name *</label>
                                <input className="form-control" placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Role / Designation *</label>
                                <input className="form-control" placeholder="e.g. HR Manager" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Department</label>
                                <input className="form-control" placeholder="e.g. Operations" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Email *</label>
                                <input type="email" className="form-control" placeholder="email@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Phone</label>
                                <input className="form-control" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Location</label>
                                <input className="form-control" placeholder="e.g. Hyderabad" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Status</label>
                                <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                                    <option value="Active">Active</option>
                                    <option value="On Leave">On Leave</option>
                                    <option value="Terminated">Terminated</option>
                                </select>
                            </div>
                        </div>
                    </ModalBody>
                    <ModalFooter>
                        <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Saving...' : 'Save Employee'}
                        </button>
                    </ModalFooter>
                </form>
            </Modal>
        </div>
    );
};

export default Employees;

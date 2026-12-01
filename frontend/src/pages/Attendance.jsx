import React, { useState, useEffect } from 'react';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal, { ModalBody, ModalFooter } from '../components/ui/Modal';
import { MdAccessTime, MdLogin, MdLogout, MdAdd, MdDelete } from 'react-icons/md';
import { getAttendance, createAttendance, deleteAttendance, getEmployees } from '../services/api';

const EMPTY_FORM = {
    employeeName: '',
    date: new Date().toISOString().slice(0, 10),
    checkIn: '09:00 AM',
    checkOut: '06:00 PM',
    duration: '9h 00m',
    status: 'Present',
    notes: '',
};

const Attendance = () => {
    const [records, setRecords] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [attRes, empRes] = await Promise.all([getAttendance(), getEmployees()]);
            if (attRes.data?.success) setRecords(attRes.data.data || []);
            if (empRes.data?.success) setEmployees(empRes.data.data || []);
        } catch (err) {
            console.error('Failed to load attendance:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAll();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const { data } = await createAttendance(form);
            if (data?.success) {
                setShowModal(false);
                setForm(EMPTY_FORM);
                fetchAll();
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add attendance record.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this attendance record?')) return;
        try {
            await deleteAttendance(id);
            fetchAll();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to delete record.');
        }
    };

    const columns = [
        { header: 'Date', accessor: 'date' },
        { header: 'Employee', render: (a) => <span className="fw-bold">{a.employeeName}</span> },
        {
            header: 'Check In',
            render: (a) => (
                <span className="text-success small d-flex align-items-center gap-1">
                    <MdLogin /> {a.checkIn || '—'}
                </span>
            ),
        },
        {
            header: 'Check Out',
            render: (a) => (
                <span className="text-danger small d-flex align-items-center gap-1">
                    <MdLogout /> {a.checkOut || '—'}
                </span>
            ),
        },
        {
            header: 'Duration',
            render: (a) => (
                <span className="d-flex align-items-center gap-1 small text-muted-crm">
                    <MdAccessTime /> {a.duration || '—'}
                </span>
            ),
        },
        {
            header: 'Status',
            render: (a) => (
                <Badge
                    status={a.status === 'Present' ? 'Selected' : a.status === 'Late' || a.status === 'Half Day' ? 'Upcoming' : 'Rejected'}
                    label={a.status}
                />
            ),
        },
        {
            header: 'Actions',
            render: (a) => (
                <button className="btn-icon text-danger" title="Delete Record" onClick={() => handleDelete(a._id)}>
                    <MdDelete size={18} />
                </button>
            ),
        },
    ];

    return (
        <div className="container-fluid py-4">
            <div className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                    <h4 className="fw-bold mb-1">Attendance Tracker</h4>
                    <p className="text-muted-crm mb-0">Daily check-in/out logs for CRM staff.</p>
                </div>
                <button className="btn btn-primary d-flex align-items-center gap-1" onClick={() => { setError(''); setShowModal(true); }}>
                    <MdAdd size={18} /> Add Attendance
                </button>
            </div>

            <div className="crm-card">
                {loading ? (
                    <div className="text-center py-4 text-muted-crm">Loading attendance records...</div>
                ) : (
                    <Table columns={columns} data={records} keyField="_id" />
                )}
            </div>

            <Modal show={showModal} onClose={() => setShowModal(false)} title="Add Attendance Record" size="md">
                <form onSubmit={handleSubmit}>
                    <ModalBody>
                        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Employee Name *</label>
                                {employees.length > 0 ? (
                                    <select
                                        className="form-select"
                                        value={form.employeeName}
                                        onChange={(e) => setForm({ ...form, employeeName: e.target.value })}
                                        required
                                    >
                                        <option value="">-- Select Employee --</option>
                                        {employees.map((emp) => (
                                            <option key={emp._id} value={emp.name}>{emp.name} ({emp.employeeId})</option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        className="form-control"
                                        placeholder="Employee Name"
                                        value={form.employeeName}
                                        onChange={(e) => setForm({ ...form, employeeName: e.target.value })}
                                        required
                                    />
                                )}
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Date *</label>
                                <input type="date" className="form-control" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label small fw-semibold">Check In</label>
                                <input className="form-control" placeholder="09:00 AM" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label small fw-semibold">Check Out</label>
                                <input className="form-control" placeholder="06:00 PM" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label small fw-semibold">Duration</label>
                                <input className="form-control" placeholder="9h 00m" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Status</label>
                                <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                                    <option value="Present">Present</option>
                                    <option value="Late">Late</option>
                                    <option value="Half Day">Half Day</option>
                                    <option value="Absent">Absent</option>
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Notes</label>
                                <input className="form-control" placeholder="Optional notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                            </div>
                        </div>
                    </ModalBody>
                    <ModalFooter>
                        <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Saving...' : 'Save Attendance'}
                        </button>
                    </ModalFooter>
                </form>
            </Modal>
        </div>
    );
};

export default Attendance;

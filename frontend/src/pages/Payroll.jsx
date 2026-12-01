import React, { useState, useEffect } from 'react';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal, { ModalBody, ModalFooter } from '../components/ui/Modal';
import { MdPayments, MdCalendarMonth, MdAdd, MdDelete } from 'react-icons/md';
import { getPayrolls, createPayroll, deletePayroll, getEmployees } from '../services/api';

const EMPTY_FORM = {
    paymentId: '',
    employeeName: '',
    amount: '',
    month: '',
    disbursementDate: '',
    status: 'Processing',
    notes: '',
};

const Payroll = () => {
    const [payrolls, setPayrolls] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [payRes, empRes] = await Promise.all([getPayrolls(), getEmployees()]);
            if (payRes.data?.success) setPayrolls(payRes.data.data || []);
            if (empRes.data?.success) setEmployees(empRes.data.data || []);
        } catch (err) {
            console.error('Failed to load payrolls:', err);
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
            const { data } = await createPayroll({
                ...form,
                amount: Number(form.amount),
            });
            if (data?.success) {
                setShowModal(false);
                setForm(EMPTY_FORM);
                fetchAll();
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add payroll record.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this payroll record?')) return;
        try {
            await deletePayroll(id);
            fetchAll();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to delete record.');
        }
    };

    const totalPayout = payrolls.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    const columns = [
        { header: 'Payment ID', accessor: 'paymentId' },
        { header: 'Employee Name', accessor: 'employeeName' },
        { header: 'Gross Amount', render: (p) => `₹${Number(p.amount).toLocaleString()}` },
        {
            header: 'Pay Period',
            render: (p) => (
                <span className="d-flex align-items-center gap-1 small">
                    <MdCalendarMonth /> {p.month}
                </span>
            ),
        },
        {
            header: 'Disbursement Date',
            render: (p) => <span className="text-muted-crm small">{p.disbursementDate || '—'}</span>,
        },
        {
            header: 'Status',
            render: (p) => (
                <Badge
                    status={p.status === 'Paid' ? 'Selected' : p.status === 'Processing' ? 'Upcoming' : 'Rejected'}
                    label={p.status}
                />
            ),
        },
        {
            header: 'Actions',
            render: (p) => (
                <button className="btn-icon text-danger" title="Delete Record" onClick={() => handleDelete(p._id)}>
                    <MdDelete size={18} />
                </button>
            ),
        },
    ];

    return (
        <div className="container-fluid py-4">
            <div className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                    <h4 className="fw-bold mb-1">Payroll Management</h4>
                    <p className="text-muted-crm mb-0">Track salary disbursements and monthly compensation.</p>
                </div>
                <div className="d-flex align-items-center gap-3">
                    <div className="stat-card py-2 px-3" style={{ minHeight: 'auto', width: 'auto', gap: '10px' }}>
                        <div className="stat-icon purple" style={{ width: 32, height: 32, fontSize: '1rem' }}><MdPayments /></div>
                        <div>
                            <div className="small text-muted-crm">Total Payout</div>
                            <div className="fw-bold">₹{totalPayout.toLocaleString()}</div>
                        </div>
                    </div>
                    <button className="btn btn-primary d-flex align-items-center gap-1" onClick={() => { setError(''); setShowModal(true); }}>
                        <MdAdd size={18} /> Add Payroll
                    </button>
                </div>
            </div>

            <div className="crm-card">
                {loading ? (
                    <div className="text-center py-4 text-muted-crm">Loading payroll records...</div>
                ) : (
                    <Table columns={columns} data={payrolls} keyField="_id" />
                )}
            </div>

            <Modal show={showModal} onClose={() => setShowModal(false)} title="Add Payroll Record" size="md">
                <form onSubmit={handleSubmit}>
                    <ModalBody>
                        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}
                        <div className="row g-3">
                            <div className="col-md-4">
                                <label className="form-label small fw-semibold">Payment ID *</label>
                                <input className="form-control" placeholder="e.g. PAY-001" value={form.paymentId} onChange={(e) => setForm({ ...form, paymentId: e.target.value })} required />
                            </div>
                            <div className="col-md-8">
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
                                <label className="form-label small fw-semibold">Gross Amount (₹) *</label>
                                <input type="number" min="0" className="form-control" placeholder="e.g. 85000" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Pay Period (Month) *</label>
                                <input className="form-control" placeholder="e.g. April 2026" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Disbursement Date</label>
                                <input type="date" className="form-control" value={form.disbursementDate} onChange={(e) => setForm({ ...form, disbursementDate: e.target.value })} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold">Status</label>
                                <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                                    <option value="Processing">Processing</option>
                                    <option value="Paid">Paid</option>
                                    <option value="On Hold">On Hold</option>
                                </select>
                            </div>
                        </div>
                    </ModalBody>
                    <ModalFooter>
                        <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Saving...' : 'Save Payroll'}
                        </button>
                    </ModalFooter>
                </form>
            </Modal>
        </div>
    );
};

export default Payroll;

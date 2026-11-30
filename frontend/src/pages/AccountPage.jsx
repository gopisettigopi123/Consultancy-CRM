import React, { useState, useEffect } from 'react';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal, { ModalBody, ModalFooter } from '../components/ui/Modal';
import { MdAccountBalance, MdTrendingUp, MdTrendingDown, MdEvent, MdWarning, MdAdd } from 'react-icons/md';
import { getAllPayments, createPayment, getCandidates } from '../services/api';

const EMPTY_FORM = { candidate: '', company: '', amount: '', dueDate: '', status: 'Upcoming' };

const AccountPage = () => {
    const mockInvoices = [
        { id: 'INV-7701', client: 'Google', amount: '₹12,50,000', type: 'Credit', status: 'Settled', date: '2026-04-01' },
        { id: 'INV-7702', client: 'Microsoft', amount: '₹8,20,000', type: 'Credit', status: 'Pending', date: '2026-04-05' },
        { id: 'INV-7703', client: 'AWS Cloud', amount: '₹1,50,000', type: 'Debit', status: 'Settled', date: '2026-03-28' },
        { id: 'INV-7704', client: 'DigitalOcean', amount: '₹45,000', type: 'Debit', status: 'Settled', date: '2026-03-30' },
        { id: 'INV-7705', client: 'Meta Platforms', amount: '₹15,00,000', type: 'Credit', status: 'Upcoming', date: '2026-04-20' },
    ];

    const invoiceColumns = [
        { header: 'Invoice #', accessor: 'id' },
        { header: 'Client / Vendor', accessor: 'client' },
        {
            header: 'Amount',
            render: (i) => (
                <span className={`fw-bold ${i.type === 'Credit' ? 'text-success' : 'text-danger'}`}>
                    {i.type === 'Credit' ? '+' : '-'} {i.amount}
                </span>
            )
        },
        {
            header: 'Type',
            render: (i) => (
                <div className="d-flex align-items-center gap-1 small">
                    {i.type === 'Credit' ? <MdTrendingUp className="text-success" /> : <MdTrendingDown className="text-danger" />}
                    {i.type}
                </div>
            )
        },
        { header: 'Due Date', accessor: 'date' },
        {
            header: 'Status',
            render: (i) => <Badge status={i.status === 'Settled' ? 'Selected' : i.status === 'Pending' ? 'Upcoming' : 'Rejected'} label={i.status} />
        }
    ];

    const [candidatePayments, setCandidatePayments] = useState([]);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');

    const fetchPayments = async () => {
        try {
            const res = await getAllPayments();
            if (res.data?.success) {
                const today = new Date(); today.setHours(0, 0, 0, 0);
                const formatted = res.data.data.map(payment => {
                    const dueDate = new Date(payment.dueDate); dueDate.setHours(0, 0, 0, 0);
                    const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                    let timelineStatus = payment.status;
                    if (payment.status !== 'Paid') {
                        if (diffDays < 0) timelineStatus = 'Overdue';
                        else if (diffDays <= 2) timelineStatus = 'Due in 2 Days';
                        else if (diffDays <= 7) timelineStatus = 'Next Week';
                        else timelineStatus = 'Upcoming';
                    }
                    return {
                        id: payment._id,
                        candidate: payment.candidate?.fullName || 'Unknown',
                        company: payment.company,
                        amount: `₹${Number(payment.amount).toLocaleString()}`,
                        dueDate: payment.dueDate.split('T')[0],
                        status: timelineStatus,
                        rawStatus: payment.status,
                    };
                });
                setCandidatePayments(formatted);
            }
        } catch (err) {
            console.error('Failed to fetch payments', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayments();
        getCandidates().then(res => {
            if (res.data?.success) setCandidates(res.data.data || []);
        }).catch(() => {});
    }, []);

    const handleOpenModal = () => { setForm(EMPTY_FORM); setFormError(''); setShowModal(true); };
    const handleClose = () => setShowModal(false);

    const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.candidate || !form.company || !form.amount || !form.dueDate) {
            setFormError('All fields are required.'); return;
        }
        setSaving(true); setFormError('');
        try {
            await createPayment({ ...form, amount: Number(form.amount) });
            setShowModal(false);
            setLoading(true);
            await fetchPayments();
        } catch (err) {
            setFormError(err.response?.data?.error || 'Failed to save record.');
        } finally {
            setSaving(false);
        }
    };

    const getTimelineBadgeProps = (status) => {
        switch (status) {
            case 'Paid': return { status: 'success', label: 'Paid' };
            case 'Overdue': return { status: 'reject', label: 'Overdue' };
            case 'Due in 2 Days': return { status: 'submit', label: 'Due in 2 Days' };
            case 'Next Week': return { status: 'interview', label: 'Next Week' };
            default: return { status: 'training', label: status };
        }
    };

    const candidateColumns = [
        { header: 'Candidate Name', accessor: 'candidate' },
        { header: 'Company', accessor: 'company' },
        { header: 'Amount', render: (i) => <span className="fw-bold">{i.amount}</span> },
        {
            header: 'Due Date',
            render: (i) => {
                let textClass = 'text-muted-crm';
                if (i.status === 'Overdue') textClass = 'text-danger fw-bold';
                else if (i.status === 'Due in 2 Days') textClass = 'text-warning fw-bold';
                else if (i.status === 'Next Week') textClass = 'text-info fw-bold';
                return <div className={`d-flex align-items-center gap-1 ${textClass}`}><MdEvent /> {i.dueDate}</div>;
            }
        },
        {
            header: 'Timeline Status',
            render: (i) => {
                const bp = getTimelineBadgeProps(i.status);
                return (
                    <div className="d-flex align-items-center gap-2">
                        {i.status === 'Overdue' && <MdWarning className="text-danger" />}
                        <Badge status={bp.status} label={bp.label} />
                    </div>
                );
            }
        }
    ];

    return (
        <div className="container-fluid py-4">
            {/* Header */}
            <div className="mb-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                    <h4 className="fw-bold mb-1"><MdAccountBalance className="me-2 text-primary" />Accounts & Finance</h4>
                    <p className="text-muted-crm mb-0">Financial records, client invoicing, and vendor payouts.</p>
                </div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                    <div className="stat-card py-2 px-3" style={{ minHeight: 'auto', width: 'auto', gap: '10px' }}>
                        <div className="stat-icon green" style={{ width: 32, height: 32, fontSize: '1rem' }}><MdTrendingUp /></div>
                        <div>
                            <div className="small text-muted-crm">Q2 Revenue</div>
                            <div className="fw-bold">₹28.7L</div>
                        </div>
                    </div>
                    <button className="btn-primary-crm d-flex align-items-center gap-2" onClick={handleOpenModal}>
                        <MdAdd size={18} /> Add Financial Record
                    </button>
                </div>
            </div>

            {/* Candidate Payment Timeline */}
            <h5 className="fw-bold mb-3 mt-4">Candidate Payment Timeline</h5>
            <div className="crm-card mb-4">
                {loading
                    ? <p className="p-3 text-muted-crm mb-0">Loading timeline...</p>
                    : <Table columns={candidateColumns} data={candidatePayments} keyField="id" />
                }
            </div>

            {/* General Invoices */}
            <h5 className="fw-bold mb-3">General Invoices</h5>
            <div className="crm-card">
                <Table columns={invoiceColumns} data={mockInvoices} keyField="id" />
            </div>

            {/* Add Financial Record Modal */}
            <Modal show={showModal} onClose={handleClose} title="Add Financial Record" size="md">
                <form onSubmit={handleSave}>
                    <ModalBody>
                        {formError && <div className="alert alert-danger py-2 small mb-3">{formError}</div>}
                        <div className="mb-3">
                            <label className="form-label">Candidate <span className="text-danger">*</span></label>
                            <select name="candidate" className="form-select" value={form.candidate} onChange={handleChange} required>
                                <option value="">— Select Candidate —</option>
                                {candidates.map(c => <option key={c._id} value={c._id}>{c.fullName}</option>)}
                            </select>
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Company <span className="text-danger">*</span></label>
                            <input type="text" name="company" className="form-control" placeholder="e.g. TechCorp Inc." value={form.company} onChange={handleChange} required />
                        </div>
                        <div className="row g-3 mb-3">
                            <div className="col-6">
                                <label className="form-label">Amount (₹) <span className="text-danger">*</span></label>
                                <input type="number" name="amount" className="form-control" placeholder="e.g. 50000" min="0" value={form.amount} onChange={handleChange} required />
                            </div>
                            <div className="col-6">
                                <label className="form-label">Due Date <span className="text-danger">*</span></label>
                                <input type="date" name="dueDate" className="form-control" value={form.dueDate} onChange={handleChange} required />
                            </div>
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Status</label>
                            <select name="status" className="form-select" value={form.status} onChange={handleChange}>
                                <option value="Upcoming">Upcoming</option>
                                <option value="Paid">Paid</option>
                                <option value="Overdue">Overdue</option>
                            </select>
                        </div>
                    </ModalBody>
                    <ModalFooter>
                        <button type="button" className="btn btn-outline-secondary" onClick={handleClose} disabled={saving}>Cancel</button>
                        <button type="submit" className="btn-primary-crm d-flex align-items-center gap-2" disabled={saving}>
                            {saving ? <span className="spinner-border spinner-border-sm" /> : <MdAdd size={16} />}
                            {saving ? 'Saving...' : 'Save Record'}
                        </button>
                    </ModalFooter>
                </form>
            </Modal>
        </div>
    );
};

export default AccountPage;

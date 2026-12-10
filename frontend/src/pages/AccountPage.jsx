import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import AccountPaymentModal from '../modules/AccountFinance/components/AccountPaymentModal';
import useAccountPayments from '../modules/AccountFinance/hooks/useAccountPayments';
import { getTimelineBadgeProps } from '../modules/AccountFinance/constants';
import { MdAccountBalance, MdAdd, MdPayments } from 'react-icons/md';

const displayEmployeeName = (payment) => {
  if (typeof payment.employeeName === 'string') return payment.employeeName;
  if (payment.employeeName && typeof payment.employeeName === 'object') return payment.employeeName.name || 'Unknown employee';
  if (payment.employee && typeof payment.employee === 'object') return payment.employee.name || 'Unknown employee';
  return 'Unknown employee';
};

const AccountPage = () => {
  const { payments, employees, filters, setFilters, loading, loadError, showModal, setShowModal, form, handleChange, saving, formError, handleOpenModal, handleSave } = useAccountPayments();
  const total = payments.reduce((sum, payment) => sum + Number(payment.netAmount ?? payment.amount ?? 0), 0);
  const columns = [
    { header: 'Employee', render: (payment) => <><div className="fw-bold">{displayEmployeeName(payment)}</div><small className="text-muted-crm">{String(payment.employeeId || '')} · {String(payment.department || '')}</small></> },
    { header: 'Pay Month', render: (payment) => String(payment.month || '—') },
    { header: 'Net Pay', render: (payment) => <span className="fw-bold">₹{Number(payment.netAmount ?? payment.amount ?? 0).toLocaleString()}</span> },
    { header: 'Mode', render: (payment) => typeof payment.paymentMode === 'string' ? payment.paymentMode : '—' },
    { header: 'Paid Date', render: (payment) => payment.paidDate ? String(payment.paidDate).slice(0, 10) : '—' },
    { header: 'Status', render: (payment) => { const badge = getTimelineBadgeProps(payment.status); return <Badge status={badge.status} label={badge.label} />; } },
  ];
  return <div className="container-fluid py-4"><div className="mb-4 d-flex justify-content-between align-items-center flex-wrap gap-2"><div><h4 className="fw-bold mb-1"><MdAccountBalance className="me-2 text-primary" />Accounts &amp; Finance</h4><p className="text-muted-crm mb-0">Manage employee payments and monthly payroll records.</p></div><div className="d-flex align-items-center gap-3"><div className="stat-card py-2 px-3" style={{ minHeight: 'auto', width: 'auto' }}><MdPayments className="text-primary" size={28} /><div><div className="small text-muted-crm">Filtered Payout</div><div className="fw-bold">₹{total.toLocaleString()}</div></div></div><button className="btn-primary-crm d-flex align-items-center gap-2" onClick={handleOpenModal}><MdAdd size={18} /> Add Employee Payment</button></div></div><div className="crm-card mb-3"><div className="row g-2 p-3"><div className="col-md-6"><input className="form-control" placeholder="Search employee name or ID" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} /></div><div className="col-md-3"><input type="month" className="form-control" value={filters.month} onChange={(event) => setFilters({ ...filters, month: event.target.value })} /></div><div className="col-md-3"><button className="btn btn-outline-secondary w-100" onClick={() => setFilters({ search: '', month: '' })}>Clear Filters</button></div></div></div><div className="crm-card">{loadError && <div className="alert alert-warning m-3">{loadError}</div>}<Table columns={columns} data={payments} keyField="_id" loading={loading} emptyMessage="No employee payments found. Add a payment to get started." /></div><AccountPaymentModal show={showModal} onClose={() => setShowModal(false)} employees={employees} form={form} onChange={handleChange} formError={formError} saving={saving} onSubmit={handleSave} /></div>;
};
export default AccountPage;

import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import PayrollFormModal from '../modules/Payroll/components/PayrollFormModal';
import usePayroll from '../modules/Payroll/hooks/usePayroll';
import { MdPayments, MdCalendarMonth, MdAdd, MdDelete } from 'react-icons/md';
import InlineEditField from '../components/ui/InlineEditField';
import InlineEditActions from '../components/ui/InlineEditActions';
import { useAuth } from '../context/AuthContext';
import { hasAccess } from '../utils/accessControl';

const Payroll = () => {
  const { user } = useAuth();
  const canEditInline = hasAccess(user, { permissions: ['manage_hr'] });
  const {
    payrolls,
    employees,
    loading,
    showModal,
    setShowModal,
    form,
    setForm,
    saving,
    error,
    setError,
    handleSubmit,
    handleDelete,
    editingId,
    draft,
    isSaving: inlineSaving,
    startEditing,
    setField,
    cancelEditing,
    saveEditing,
  } = usePayroll();

  const totalPayout = payrolls.reduce((sum, payroll) => sum + (Number(payroll.amount) || 0), 0);

  const columns = [
    { header: 'Payment ID', accessor: 'paymentId' },
    { header: 'Employee Name', accessor: 'employeeName' },
    {
      header: 'Gross Amount',
      render: (payroll) => editingId === payroll._id
        ? <InlineEditField label="Gross amount" type="number" min={0} step="0.01" value={draft.amount} onChange={(value) => setField('amount', value)} />
        : `₹${Number(payroll.amount).toLocaleString()}`,
    },
    {
      header: 'Pay Period',
      render: (payroll) => (
        editingId === payroll._id
          ? <InlineEditField label="Pay period" value={draft.month} onChange={(value) => setField('month', value)} />
          : <span className="d-flex align-items-center gap-1 small"><MdCalendarMonth /> {payroll.month}</span>
      ),
    },
    {
      header: 'Disbursement Date',
      render: (payroll) => editingId === payroll._id
        ? <InlineEditField label="Disbursement date" type="date" value={draft.disbursementDate?.slice(0, 10) || ''} onChange={(value) => setField('disbursementDate', value)} />
        : <span className="text-muted-crm small">{payroll.disbursementDate || '—'}</span>,
    },
    {
      header: 'Status',
      render: (payroll) => (
        editingId === payroll._id
          ? <InlineEditField
              label="Payroll status"
              type="select"
              value={draft.status}
              options={['Paid', 'Processing', 'On Hold'].map((status) => ({ value: status, label: status }))}
              onChange={(value) => setField('status', value)}
            />
          : <Badge
              status={payroll.status === 'Paid' ? 'Selected' : payroll.status === 'Processing' ? 'Upcoming' : 'Rejected'}
              label={payroll.status}
            />
      ),
    },
    {
      header: 'Actions',
      render: (payroll) => (
        editingId === payroll._id
          ? <InlineEditActions onSave={saveEditing} onCancel={cancelEditing} isSaving={inlineSaving} />
          : <button className="btn-icon text-danger" title="Delete Record" onClick={() => handleDelete(payroll)}>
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
          <Table
            columns={columns}
            data={payrolls}
            keyField="_id"
            onRowDoubleClick={canEditInline ? (event, payroll) => startEditing(payroll, event) : undefined}
          />
        )}
      </div>

      <PayrollFormModal
        show={showModal}
        onClose={() => setShowModal(false)}
        employees={employees}
        form={form}
        setForm={setForm}
        error={error}
        saving={saving}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default Payroll;

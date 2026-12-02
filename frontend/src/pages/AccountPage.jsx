import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import AccountPaymentModal from '../modules/AccountFinance/components/AccountPaymentModal';
import useAccountPayments from '../modules/AccountFinance/hooks/useAccountPayments';
import { getTimelineBadgeProps, MOCK_INVOICES } from '../modules/AccountFinance/constants';
import { MdAccountBalance, MdTrendingUp, MdTrendingDown, MdEvent, MdWarning, MdAdd } from 'react-icons/md';

const AccountPage = () => {
  const {
    candidatePayments,
    candidates,
    loading,
    showModal,
    setShowModal,
    form,
    handleChange,
    saving,
    formError,
    handleOpenModal,
    handleSave,
  } = useAccountPayments();

  const invoiceColumns = [
    { header: 'Invoice #', accessor: 'id' },
    { header: 'Client / Vendor', accessor: 'client' },
    {
      header: 'Amount',
      render: (invoice) => (
        <span className={`fw-bold ${invoice.type === 'Credit' ? 'text-success' : 'text-danger'}`}>
          {invoice.type === 'Credit' ? '+' : '-'} {invoice.amount}
        </span>
      ),
    },
    {
      header: 'Type',
      render: (invoice) => (
        <div className="d-flex align-items-center gap-1 small">
          {invoice.type === 'Credit' ? <MdTrendingUp className="text-success" /> : <MdTrendingDown className="text-danger" />}
          {invoice.type}
        </div>
      ),
    },
    { header: 'Due Date', accessor: 'date' },
    {
      header: 'Status',
      render: (invoice) => <Badge status={invoice.status === 'Settled' ? 'Selected' : invoice.status === 'Pending' ? 'Upcoming' : 'Rejected'} label={invoice.status} />,
    },
  ];

  const candidateColumns = [
    { header: 'Candidate Name', accessor: 'candidate' },
    { header: 'Company', accessor: 'company' },
    { header: 'Amount', render: (payment) => <span className="fw-bold">{payment.amount}</span> },
    {
      header: 'Due Date',
      render: (payment) => {
        let textClass = 'text-muted-crm';
        if (payment.status === 'Overdue') textClass = 'text-danger fw-bold';
        else if (payment.status === 'Due in 2 Days') textClass = 'text-warning fw-bold';
        else if (payment.status === 'Next Week') textClass = 'text-info fw-bold';
        return <div className={`d-flex align-items-center gap-1 ${textClass}`}><MdEvent /> {payment.dueDate}</div>;
      },
    },
    {
      header: 'Timeline Status',
      render: (payment) => {
        const badgeProps = getTimelineBadgeProps(payment.status);
        return (
          <div className="d-flex align-items-center gap-2">
            {payment.status === 'Overdue' && <MdWarning className="text-danger" />}
            <Badge status={badgeProps.status} label={badgeProps.label} />
          </div>
        );
      },
    },
  ];

  return (
    <div className="container-fluid py-4">
      <div className="mb-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <h4 className="fw-bold mb-1"><MdAccountBalance className="me-2 text-primary" />Accounts &amp; Finance</h4>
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

      <h5 className="fw-bold mb-3 mt-4">Candidate Payment Timeline</h5>
      <div className="crm-card mb-4">
        {loading
          ? <p className="p-3 text-muted-crm mb-0">Loading timeline...</p>
          : <Table columns={candidateColumns} data={candidatePayments} keyField="id" />
        }
      </div>

      <h5 className="fw-bold mb-3">General Invoices</h5>
      <div className="crm-card">
        <Table columns={invoiceColumns} data={MOCK_INVOICES} keyField="id" />
      </div>

      <AccountPaymentModal
        show={showModal}
        onClose={() => setShowModal(false)}
        candidates={candidates}
        form={form}
        onChange={handleChange}
        formError={formError}
        saving={saving}
        onSubmit={handleSave}
      />
    </div>
  );
};

export default AccountPage;

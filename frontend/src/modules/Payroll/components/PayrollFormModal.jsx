import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';

const PayrollFormModal = ({
  show,
  onClose,
  employees,
  form,
  setForm,
  error,
  saving,
  onSubmit,
}) => (
  <Modal show={show} onClose={onClose} title="Add Payroll Record" size="md">
    <form onSubmit={onSubmit}>
      <ModalBody>
        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Payment ID *</label>
            <input className="form-control" placeholder="e.g. PAY-001" value={form.paymentId} onChange={(event) => setForm({ ...form, paymentId: event.target.value })} required />
          </div>
          <div className="col-md-8">
            <label className="form-label small fw-semibold">Employee Name *</label>
            {employees.length > 0 ? (
              <select className="form-select" value={form.employeeName} onChange={(event) => setForm({ ...form, employeeName: event.target.value })} required>
                <option value="">-- Select Employee --</option>
                {employees.map((employee) => (
                  <option key={employee._id} value={employee.name}>{employee.name} ({employee.employeeId})</option>
                ))}
              </select>
            ) : (
              <input className="form-control" placeholder="Employee Name" value={form.employeeName} onChange={(event) => setForm({ ...form, employeeName: event.target.value })} required />
            )}
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Gross Amount (₹) *</label>
            <input type="number" min="0" className="form-control" placeholder="e.g. 85000" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} required />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Pay Period (Month) *</label>
            <input className="form-control" placeholder="e.g. April 2026" value={form.month} onChange={(event) => setForm({ ...form, month: event.target.value })} required />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Disbursement Date</label>
            <input type="date" className="form-control" value={form.disbursementDate} onChange={(event) => setForm({ ...form, disbursementDate: event.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Status</label>
            <select className="form-select" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option value="Processing">Processing</option>
              <option value="Paid">Paid</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Payroll'}</button>
      </ModalFooter>
    </form>
  </Modal>
);

export default PayrollFormModal;

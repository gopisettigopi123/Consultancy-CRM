import { MdAdd } from 'react-icons/md';
import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';
import { PAYMENT_MODES, PAYMENT_STATUSES } from '../constants';

const AccountPaymentModal = ({ show, onClose, employees, form, onChange, formError, saving, onSubmit }) => {
  const net = Number(form.basicSalary || 0) + Number(form.allowances || 0) - Number(form.deductions || 0);
  return <Modal show={show} onClose={onClose} title="Add Employee Payment" size="lg"><form onSubmit={onSubmit}><ModalBody>
    {formError && <div className="alert alert-danger py-2 small">{formError}</div>}
    <div className="row g-3">
      <div className="col-md-7"><label className="form-label">Employee *</label><select name="employee" className="form-select" value={form.employee} onChange={onChange} required><option value="">-- Select Employee --</option>{employees.map((employee) => <option key={employee._id} value={employee._id}>{employee.name} ({employee.employeeId}) · {employee.department || employee.role}</option>)}</select></div>
      <div className="col-md-5"><label className="form-label">Payment ID</label><input name="paymentId" className="form-control" value={form.paymentId} onChange={onChange} /></div>
      <div className="col-md-4"><label className="form-label">Pay Month *</label><input type="month" name="month" className="form-control" value={form.month} onChange={onChange} required /></div>
      <div className="col-md-4"><label className="form-label">Basic Salary *</label><input type="number" min="0" name="basicSalary" className="form-control" value={form.basicSalary} onChange={onChange} required /></div>
      <div className="col-md-4"><label className="form-label">Allowances</label><input type="number" min="0" name="allowances" className="form-control" value={form.allowances} onChange={onChange} /></div>
      <div className="col-md-4"><label className="form-label">Deductions</label><input type="number" min="0" name="deductions" className="form-control" value={form.deductions} onChange={onChange} /></div>
      <div className="col-md-4"><label className="form-label">Net Pay</label><input className="form-control bg-light fw-bold" value={`₹${net.toLocaleString()}`} readOnly /></div>
      <div className="col-md-4"><label className="form-label">Paid Date</label><input type="date" name="paidDate" className="form-control" value={form.paidDate} onChange={onChange} /></div>
      <div className="col-md-6"><label className="form-label">Payment Mode</label><select name="paymentMode" className="form-select" value={form.paymentMode} onChange={onChange}>{PAYMENT_MODES.map((mode) => <option key={mode}>{mode}</option>)}</select></div>
      <div className="col-md-6"><label className="form-label">Status</label><select name="status" className="form-select" value={form.status} onChange={onChange}>{PAYMENT_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></div>
      <div className="col-md-6"><label className="form-label">Transaction Reference</label><input name="transactionReference" className="form-control" placeholder="UTR / cheque number" value={form.transactionReference} onChange={onChange} /></div>
      <div className="col-md-6"><label className="form-label">Notes</label><input name="notes" className="form-control" placeholder="Optional payroll note" value={form.notes} onChange={onChange} /></div>
    </div>
  </ModalBody><ModalFooter><button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button><button type="submit" className="btn-primary-crm" disabled={saving}>{saving ? 'Saving...' : <><MdAdd size={16} /> Save Payment</>}</button></ModalFooter></form></Modal>;
};
export default AccountPaymentModal;

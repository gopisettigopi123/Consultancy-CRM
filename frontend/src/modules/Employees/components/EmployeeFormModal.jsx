import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';

const EmployeeFormModal = ({ show, onClose, form, setForm, error, saving, onSubmit }) => (
  <Modal show={show} onClose={onClose} title="Add New Employee" size="md">
    <form onSubmit={onSubmit}>
      <ModalBody>
        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Employee ID *</label>
            <input className="form-control" placeholder="e.g. KNR001" value={form.employeeId} onChange={(event) => setForm({ ...form, employeeId: event.target.value })} required />
          </div>
          <div className="col-md-8">
            <label className="form-label small fw-semibold">Full Name *</label>
            <input className="form-control" placeholder="Full Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Role / Designation *</label>
            <input className="form-control" placeholder="e.g. HR Manager" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} required />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Department</label>
            <input className="form-control" placeholder="e.g. Operations" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Email *</label>
            <input type="email" className="form-control" placeholder="email@company.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Phone</label>
            <input className="form-control" placeholder="+91 98765 43210" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Location</label>
            <input className="form-control" placeholder="e.g. Hyderabad" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Status</label>
            <select className="form-select" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Terminated">Terminated</option>
            </select>
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Employee'}</button>
      </ModalFooter>
    </form>
  </Modal>
);

export default EmployeeFormModal;

import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';

const AttendanceFormModal = ({
  show,
  onClose,
  employees,
  form,
  setForm,
  error,
  saving,
  onSubmit,
}) => (
  <Modal show={show} onClose={onClose} title="Add Attendance Record" size="md">
    <form onSubmit={onSubmit}>
      <ModalBody>
        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}
        <div className="row g-3">
          <div className="col-md-6">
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
            <label className="form-label small fw-semibold">Date *</label>
            <input type="date" className="form-control" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Check In</label>
            <input className="form-control" placeholder="09:00 AM" value={form.checkIn} onChange={(event) => setForm({ ...form, checkIn: event.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Check Out</label>
            <input className="form-control" placeholder="06:00 PM" value={form.checkOut} onChange={(event) => setForm({ ...form, checkOut: event.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Duration</label>
            <input className="form-control" placeholder="9h 00m" value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Status</label>
            <select className="form-select" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Half Day">Half Day</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Notes</label>
            <input className="form-control" placeholder="Optional notes" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Attendance'}</button>
      </ModalFooter>
    </form>
  </Modal>
);

export default AttendanceFormModal;

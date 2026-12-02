import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';

const JobRequirementFormModal = ({
  show,
  onClose,
  editing,
  form,
  setForm,
  vendors,
  error,
  saving,
  onSubmit,
}) => (
  <Modal show={show} onClose={onClose} title={editing ? 'Edit Job Requirement' : 'Add Job Requirement'} size="lg">
    <form onSubmit={onSubmit}>
      <ModalBody>
        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Job Title *</label>
            <input className="form-control" value={form.jobTitle} onChange={(event) => setForm({ ...form, jobTitle: event.target.value })} required />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Client Name *</label>
            <input className="form-control" value={form.clientName} onChange={(event) => setForm({ ...form, clientName: event.target.value })} required />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Vendor (Optional)</label>
            <select className="form-select" value={form.vendor} onChange={(event) => setForm({ ...form, vendor: event.target.value })}>
              <option value="">-- Select Vendor --</option>
              {vendors.map((vendor) => (
                <option key={vendor._id} value={vendor._id}>{vendor.vendorName} ({vendor.vendorCompany})</option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Company</label>
            <select className="form-select" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })}>
              <option value="BNS">BNS</option>
              <option value="CQ">CQ</option>
              <option value="TB">TB</option>
              <option value="ALICE">ALICE</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Location</label>
            <input className="form-control" placeholder="e.g. Austin, TX" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Work Mode</label>
            <select className="form-select" value={form.workArrangement} onChange={(event) => setForm({ ...form, workArrangement: event.target.value })}>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Onsite">Onsite</option>
              <option value="Not specified">Not specified</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Employment Type</label>
            <select className="form-select" value={form.employmentType} onChange={(event) => setForm({ ...form, employmentType: event.target.value })}>
              <option value="C2C">C2C</option>
              <option value="W2">W2</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Contract">Contract</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Rate</label>
            <input className="form-control" placeholder="e.g. $75/hr" value={form.rate} onChange={(event) => setForm({ ...form, rate: event.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Duration</label>
            <input className="form-control" placeholder="e.g. 12 months" value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Mandatory Skills (comma-separated)</label>
            <input className="form-control" placeholder="Java, Spring Boot, AWS" value={form.mandatorySkills} onChange={(event) => setForm({ ...form, mandatorySkills: event.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Priority</label>
            <select className="form-select" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Status</label>
            <select className="form-select" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Filled">Filled</option>
              <option value="On Hold">On Hold</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Job Description</label>
            <textarea className="form-control" rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Update Requirement' : 'Save Requirement'}
        </button>
      </ModalFooter>
    </form>
  </Modal>
);

export default JobRequirementFormModal;

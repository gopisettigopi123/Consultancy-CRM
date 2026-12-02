import { Modal, Form, Row, Col } from 'react-bootstrap';
import { SUBMISSION_STATUS_OPTIONS } from '../constants';

const SubmissionFormModal = ({
  show,
  onClose,
  editing,
  form,
  setForm,
  candidates,
  vendors,
  saving,
  onSubmit,
}) => (
  <Modal show={show} onHide={onClose} size="lg" centered>
    <Modal.Header closeButton><Modal.Title>{editing ? 'Edit Submission' : 'Add Submission'}</Modal.Title></Modal.Header>
    <Modal.Body>
      <Form onSubmit={onSubmit} className="crm-form">
        <Row className="g-3">
          <Col md={6}>
            <Form.Group>
              <Form.Label>Candidate *</Form.Label>
              <Form.Select required value={form.candidate} onChange={(event) => setForm({ ...form, candidate: event.target.value })}>
                <option value="">Select Candidate</option>
                {candidates.map((candidate) => <option key={candidate._id} value={candidate._id}>{candidate.fullName} — {candidate.technology}</option>)}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label>Vendor *</Form.Label>
              <Form.Select required value={form.vendor} onChange={(event) => setForm({ ...form, vendor: event.target.value })}>
                <option value="">Select Vendor</option>
                {vendors.map((vendor) => <option key={vendor._id} value={vendor._id}>{vendor.vendorName} — {vendor.companyName}</option>)}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label>Client Name *</Form.Label>
              <Form.Control required value={form.clientName} onChange={(event) => setForm({ ...form, clientName: event.target.value })} placeholder="Google, Amazon…" />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label>Submission Date</Form.Label>
              <Form.Control type="date" value={form.submissionDate} onChange={(event) => setForm({ ...form, submissionDate: event.target.value })} />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label>Rate ($/hr)</Form.Label>
              <Form.Control type="number" min={0} value={form.rate} onChange={(event) => setForm({ ...form, rate: event.target.value })} placeholder="75" />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label>Status</Form.Label>
              <Form.Select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                {SUBMISSION_STATUS_OPTIONS.map((status) => <option key={status}>{status}</option>)}
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>
        <div className="d-flex justify-content-end gap-2 mt-4">
          <button type="button" className="btn-icon px-4" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary-crm" disabled={saving}>
            {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : (editing ? 'Update' : 'Create')}
          </button>
        </div>
      </Form>
    </Modal.Body>
  </Modal>
);

export default SubmissionFormModal;

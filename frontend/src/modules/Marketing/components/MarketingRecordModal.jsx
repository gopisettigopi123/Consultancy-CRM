import { Form, Modal, Row, Col } from 'react-bootstrap';

const MarketingRecordModal = ({ show, onClose, editing, form, setForm, candidates, saving, onSave }) => (
  <Modal show={show} onHide={onClose} size="lg" centered>
    <Modal.Header closeButton><Modal.Title>{editing ? 'Edit Marketing Record' : 'Add Marketing Record'}</Modal.Title></Modal.Header>
    <Modal.Body>
      <Form onSubmit={onSave} className="crm-form">
        <Row className="g-3">
          <Col md={12}><Form.Group><Form.Label>Candidate *</Form.Label>
            <Form.Select required value={form.candidate} onChange={(event) => setForm({ ...form, candidate: event.target.value })}>
              <option value="">Select Candidate</option>
              {candidates.map((candidate) => <option key={candidate._id} value={candidate._id}>{candidate.fullName} — {candidate.technology}</option>)}
            </Form.Select></Form.Group></Col>
          <Col md={6}><Form.Group><Form.Label>Marketing Email ID *</Form.Label>
            <Form.Control type="email" required value={form.marketingEmailId} onChange={(event) => setForm({ ...form, marketingEmailId: event.target.value })} placeholder="marketing@company.com" /></Form.Group></Col>
          <Col md={6}><Form.Group><Form.Label>Marketing Start Date</Form.Label>
            <Form.Control type="date" value={form.marketingStartDate} onChange={(event) => setForm({ ...form, marketingStartDate: event.target.value })} /></Form.Group></Col>
          <Col md={6}><Form.Group><Form.Label>Total Vendor Submissions</Form.Label>
            <Form.Control type="number" min={0} value={form.vendorSubmissionCount} onChange={(event) => setForm({ ...form, vendorSubmissionCount: event.target.value })} /></Form.Group></Col>
          <Col md={12}><Form.Group><Form.Label>Notes</Form.Label>
            <Form.Control as="textarea" rows={3} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Additional notes about marketing activities…" /></Form.Group></Col>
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

export default MarketingRecordModal;

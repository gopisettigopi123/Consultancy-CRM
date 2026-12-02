import { Form, Modal, Row, Col } from 'react-bootstrap';

const MockRecordModal = ({ show, onClose, editing, form, setForm, candidates, saving, onSave }) => (
  <Modal show={show} onHide={onClose} size="lg" centered>
    <Modal.Header closeButton><Modal.Title>{editing ? 'Edit Mock Interview' : 'Add Mock Interview'}</Modal.Title></Modal.Header>
    <Modal.Body>
      <Form onSubmit={onSave} className="crm-form">
        <Row className="g-3">
          <Col md={12}><Form.Group><Form.Label>Candidate *</Form.Label>
            <Form.Select required value={form.candidate} onChange={(event) => setForm({ ...form, candidate: event.target.value })}>
              <option value="">Select Candidate</option>
              {candidates.map((candidate) => <option key={candidate._id} value={candidate._id}>{candidate.fullName} — {candidate.technology}</option>)}
            </Form.Select></Form.Group></Col>
          <Col md={6}><Form.Group><Form.Label>Mock Type</Form.Label>
            <Form.Select value={form.mockType} onChange={(event) => setForm({ ...form, mockType: event.target.value })}>
              <option>Technical</option><option>Final</option>
            </Form.Select></Form.Group></Col>
          <Col md={3}><Form.Group><Form.Label>Score (out of 10)</Form.Label>
            <Form.Control type="number" min={0} max={10} value={form.score} onChange={(event) => setForm({ ...form, score: event.target.value })} /></Form.Group></Col>
          <Col md={3}><Form.Group><Form.Label>Status</Form.Label>
            <Form.Select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option>Pass</option><option>Fail</option>
            </Form.Select></Form.Group></Col>
          <Col md={6}><Form.Group><Form.Label>Date</Form.Label>
            <Form.Control type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></Form.Group></Col>
          <Col md={12}><Form.Group><Form.Label>Feedback *</Form.Label>
            <Form.Control as="textarea" rows={4} required value={form.feedback} onChange={(event) => setForm({ ...form, feedback: event.target.value })} placeholder="Detailed feedback from the interviewer…" /></Form.Group></Col>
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

export default MockRecordModal;

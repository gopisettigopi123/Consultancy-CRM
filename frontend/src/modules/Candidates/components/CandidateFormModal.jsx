import { Form, Row } from 'react-bootstrap';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';
import { TECH_OPTIONS } from '../constants';

const CandidateFormModal = ({
  show,
  onClose,
  editing,
  form,
  setForm,
  resumeFile,
  setResumeFile,
  saving,
  onSubmit,
}) => (
  <Modal show={show} title={editing ? 'Edit Candidate' : 'Add New Candidate'} onClose={onClose}>
    <Form onSubmit={onSubmit} className="crm-form">
      <ModalBody>
        <Row className="g-3">
          <Input colMd={6} label="Full Name" required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} placeholder="John Doe" />
          <Input colMd={6} label="Email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="john@email.com" />
          <Input colMd={6} label="Phone Number" required value={form.phoneNumber} onChange={(event) => setForm({ ...form, phoneNumber: event.target.value })} placeholder="+1 555 000 0000" />
          <Input
            colMd={6}
            label="Technology"
            type="select"
            required
            value={form.technology}
            onChange={(event) => setForm({ ...form, technology: event.target.value })}
            options={[{ value: '', label: 'Select Technology' }, ...TECH_OPTIONS.map((technology) => ({ value: technology, label: technology }))]}
          />
          <Input colMd={6} label="Experience (Years)" type="number" required value={form.experience} onChange={(event) => setForm({ ...form, experience: event.target.value })} />
          <Input colMd={6} label="WhatsApp Number" value={form.whatsappNumber} onChange={(event) => setForm({ ...form, whatsappNumber: event.target.value })} placeholder="e.g. +1 555 123 4567" />
          <Input colMd={6} label="LinkedIn Profile" value={form.linkedinProfile} onChange={(event) => setForm({ ...form, linkedinProfile: event.target.value })} placeholder="https://linkedin.com/in/..." />
          <Input colMd={6} label="Location (State)" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="e.g. TX, NY, CA" />
          <Input colMd={6} label="DL States (Comma separated)" value={form.drivingLicense} onChange={(event) => setForm({ ...form, drivingLicense: event.target.value })} placeholder="e.g. TX, FL, MA" />
          {!editing && (
            <Input colMd={6} label="Upload Resume (PDF)" type="file" onChange={(event) => setResumeFile(event.target.files[0])} />
          )}
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" className="btn-icon px-4" onClick={onClose} label="Cancel" />
        <Button type="submit" variant="primary" loading={saving} label={editing ? 'Update' : 'Create'} />
      </ModalFooter>
    </Form>
  </Modal>
);

export default CandidateFormModal;

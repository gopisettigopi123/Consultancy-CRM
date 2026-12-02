import { Form, Row } from 'react-bootstrap';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';

const TrainingRecordModal = ({ show, onClose, editing, form, setForm, candidates, saving, onSave }) => (
  <Modal show={show} title={editing ? 'Edit Training Record' : 'Add Training Record'} onClose={onClose}>
    <Form onSubmit={onSave} className="crm-form">
      <ModalBody>
        <Row className="g-2">
          <Input
            colMd={12}
            label="Candidate"
            type="select"
            required
            value={form.candidate}
            onChange={(event) => setForm({ ...form, candidate: event.target.value })}
            options={[
              { value: '', label: 'Select Candidate' },
              ...candidates.map((candidate) => ({
                value: candidate._id,
                label: `${candidate.fullName} (${candidate.phoneNumber || 'No phone'})`,
              })),
            ]}
          />
          <Input colMd={12} label="Batch Name" required value={form.batchName} onChange={(event) => setForm({ ...form, batchName: event.target.value })} placeholder="E.g. Full Stack Feb" />
          <Input colMd={6} label="1st Session Date" type="date" value={form.firstSession} onChange={(event) => setForm({ ...form, firstSession: event.target.value })} />
          <Input colMd={6} label="2nd Session Date" type="date" value={form.secondSession} onChange={(event) => setForm({ ...form, secondSession: event.target.value })} />
          <Input colMd={4} type="switch" label="Mock Given" value={form.mockGiven} onChange={(event) => setForm({ ...form, mockGiven: event.target.checked })} />
          <Input colMd={4} type="switch" label="Moved to Call" value={form.movedToCallTraining} onChange={(event) => setForm({ ...form, movedToCallTraining: event.target.checked })} />
          <Input colMd={4} type="switch" label="Final Mock" value={form.finalMock} onChange={(event) => setForm({ ...form, finalMock: event.target.checked })} />
          <Input colMd={12} label="Marks" value={form.marks} onChange={(event) => setForm({ ...form, marks: event.target.value })} placeholder="E.g. 95/100" />
          <Input colMd={12} label="Notes" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Additional training notes..." />
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" className="btn-icon px-4" onClick={onClose} label="Cancel" />
        <Button type="submit" variant="primary" loading={saving} label={editing ? 'Update' : 'Create'} />
      </ModalFooter>
    </Form>
  </Modal>
);

export default TrainingRecordModal;

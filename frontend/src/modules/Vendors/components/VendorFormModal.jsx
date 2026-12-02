import { Form, Row } from 'react-bootstrap';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';

const VendorFormModal = ({ show, onClose, editing, form, setForm, saving, onSave }) => (
  <Modal show={show} title={editing ? 'Edit Vendor' : 'Add Vendor'} onClose={onClose}>
    <Form onSubmit={onSave} className="crm-form">
      <ModalBody>
        <Row className="g-3">
          <Input colMd={6} label="Vendor Name" required value={form.vendorName} onChange={(event) => setForm({ ...form, vendorName: event.target.value })} placeholder="Jane Smith" />
          <Input colMd={6} label="Vendor Company" required value={form.vendorCompany} onChange={(event) => setForm({ ...form, vendorCompany: event.target.value })} placeholder="Tech Corp Inc." />
          <Input colMd={6} label="Email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="vendor@company.com" />
          <Input colMd={6} label="Technology" value={form.technology} onChange={(event) => setForm({ ...form, technology: event.target.value })} placeholder="e.g. Java, Python" />
          <Input colMd={6} label="Location" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="New York, NY" />
          <Input colMd={6} label="Rate" value={form.rate} onChange={(event) => setForm({ ...form, rate: event.target.value })} placeholder="$50/hr" />
          <Input colMd={12} label="Client" value={form.client} onChange={(event) => setForm({ ...form, client: event.target.value })} placeholder="Client Name" />
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" className="btn-icon px-4" onClick={onClose} label="Cancel" />
        <Button type="submit" variant="primary" loading={saving} label={editing ? 'Update' : 'Create'} />
      </ModalFooter>
    </Form>
  </Modal>
);

export default VendorFormModal;

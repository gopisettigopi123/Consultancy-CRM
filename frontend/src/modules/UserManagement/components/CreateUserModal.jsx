import { MdCheck, MdEmail, MdLock, MdPerson } from 'react-icons/md';
import Button from '../../../components/ui/Button';
import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';

const CreateUserModal = ({ show, onClose, roles, user, setUser, updating, onSubmit }) => (
  <Modal show={show} onClose={onClose} title="Create New User" size="md">
    <form onSubmit={onSubmit}>
      <ModalBody>
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label">Full Name</label>
            <div className="input-group">
              <span className="input-group-text"><MdPerson /></span>
              <input type="text" className="form-control form-control-crm" required value={user.name} onChange={(event) => setUser({ ...user, name: event.target.value })} placeholder="Enter name" />
            </div>
          </div>
          <div className="col-12">
            <label className="form-label">Email Address</label>
            <div className="input-group">
              <span className="input-group-text"><MdEmail /></span>
              <input type="email" className="form-control form-control-crm" required value={user.email} onChange={(event) => setUser({ ...user, email: event.target.value })} placeholder="user@company.com" />
            </div>
          </div>
          <div className="col-12">
            <label className="form-label">Password</label>
            <div className="input-group">
              <span className="input-group-text"><MdLock /></span>
              <input type="password" className="form-control form-control-crm" required value={user.password} onChange={(event) => setUser({ ...user, password: event.target.value })} placeholder="••••••••" />
            </div>
          </div>
          <div className="col-12">
            <label className="form-label">Assigned Role</label>
            <select className="form-select form-select-crm" required value={user.role} onChange={(event) => setUser({ ...user, role: event.target.value })}>
              <option value="">Select a role...</option>
              {roles.map((role) => <option key={role._id} value={role._id}>{role.name}</option>)}
            </select>
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" onClick={onClose} label="Cancel" disabled={updating} />
        <Button type="submit" disabled={updating} icon={<MdCheck />} label={updating ? 'Creating...' : 'Create User'} />
      </ModalFooter>
    </form>
  </Modal>
);

export default CreateUserModal;

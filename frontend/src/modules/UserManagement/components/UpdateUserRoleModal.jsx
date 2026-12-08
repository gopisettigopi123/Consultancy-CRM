import { MdCheck, MdPerson } from 'react-icons/md';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';

const UpdateUserRoleModal = ({
  show,
  onClose,
  user,
  roles,
  companies,
  roleId,
  setRoleId,
  company,
  setCompany,
  updating,
  onSubmit,
}) => {
  const selectedRole = roles.find((role) => role._id === roleId);
  const isAdminRole = ['Admin', 'Admin Team'].includes(selectedRole?.name);

  return (
    <Modal show={show} onClose={onClose} title="Update User Role" size="md">
      <ModalBody>
        <div className="mb-4 text-center">
          <div className="avatar-placeholder mx-auto mb-3" style={{ width: 60, height: 60 }}>
            <MdPerson size={30} />
          </div>
          <h6 className="fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>{user?.name}</h6>
          <p className="text-muted-crm small mb-0">{user?.email}</p>
        </div>

        <div className="mb-3">
          <label className="form-label">Assign Role</label>
          <select className="form-select form-select-crm" value={roleId} onChange={(event) => setRoleId(event.target.value)}>
            <option value="">Select a role...</option>
            {roles.map((role) => <option key={role._id} value={role._id}>{role.name}</option>)}
          </select>
        </div>

        {!isAdminRole && <div className="mb-3">
          <label className="form-label">Assigned Company</label>
          <select
            className="form-select form-select-crm"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          >
            <option value="">Select a company...</option>
            {companies.filter((item) => item !== 'ALL').map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>}

        <div className="bg-light-crm p-3 rounded small">
          {roleId && (
            <>
              <div className="fw-bold mb-2" style={{ color: 'var(--primary)' }}>Permissions for {selectedRole?.name}:</div>
              <div className="d-flex flex-wrap gap-1">
                {selectedRole?.permissions?.map((permission) => (
                  <Badge key={permission._id} status="Selected" label={permission.name} style={{ fontSize: '0.6rem' }} />
                ))}
              </div>
            </>
          )}
          {!roleId && <div className="text-muted-crm fst-italic">Select a role to see its permissions.</div>}
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" onClick={onClose} label="Cancel" disabled={updating} />
        <Button onClick={onSubmit} disabled={updating || !roleId || (!isAdminRole && !company)} icon={<MdCheck />} label={updating ? 'Updating...' : 'Update Role'} />
      </ModalFooter>
    </Modal>
  );
};

export default UpdateUserRoleModal;

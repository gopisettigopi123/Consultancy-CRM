import { MdCheck } from 'react-icons/md';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';

const RoleFormModal = ({
  show,
  onClose,
  editingRole,
  roleForm,
  setRoleForm,
  groupedPermissions,
  onTogglePermission,
  saving,
  onSubmit,
}) => (
  <Modal show={show} onClose={onClose} title={editingRole ? 'Edit Role' : 'Create Role'} size="lg">
    <form onSubmit={onSubmit}>
      <ModalBody>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Role Name</label>
            <Input
              value={roleForm.name}
              onChange={(event) => setRoleForm({ ...roleForm, name: event.target.value })}
              required
              placeholder="e.g., Sales Manager"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Description</label>
            <Input
              value={roleForm.description}
              onChange={(event) => setRoleForm({ ...roleForm, description: event.target.value })}
              placeholder="Briefly describe access"
            />
          </div>
          <div className="col-12 mt-4">
            <label className="form-label fw-bold mb-3 d-block border-bottom pb-2">Assign Permissions</label>
            {Object.keys(groupedPermissions).map((module) => (
              <div key={module} className="mb-3">
                <div className="text-muted-crm small fw-bold mb-2 text-uppercase" style={{ letterSpacing: '1px' }}>
                  {module}
                </div>
                <div className="row g-2">
                  {groupedPermissions[module].map((permission) => {
                    const isSelected = roleForm.permissions.includes(permission._id);
                    return (
                      <div key={permission._id} className="col-md-3 col-sm-6">
                        <div
                          className={`p-2 border rounded d-flex align-items-center justify-content-between cursor-pointer permission-item-compact ${isSelected ? 'border-primary bg-light-crm' : ''}`}
                          onClick={() => onTogglePermission(permission._id)}
                          style={{
                            transition: 'all 0.15s',
                            height: '100%',
                            borderColor: 'var(--border-color)',
                            backgroundColor: isSelected ? 'var(--sidebar-hover-bg)' : 'transparent',
                          }}
                        >
                          <div className="pe-2">
                            <div className="fw-bold text-truncate" style={{ fontSize: '0.7rem', maxWidth: '120px' }} title={permission.name}>{permission.name}</div>
                            <div className="text-muted" style={{ fontSize: '0.6rem' }}>{permission.slug}</div>
                          </div>
                          {isSelected && <MdCheck className="text-success" size={12} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" onClick={onClose} label="Cancel" disabled={saving} />
        <Button type="submit" disabled={saving} label={saving ? 'Saving...' : 'Save Role'} />
      </ModalFooter>
    </form>
  </Modal>
);

export default RoleFormModal;

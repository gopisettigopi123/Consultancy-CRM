import { useCallback, useEffect, useState } from 'react';
import {
  createUser,
  deleteUser,
  getRoles,
  getUsers,
  updateUserRole,
} from '../api';
import { EMPTY_NEW_USER } from '../constants';
import { useDeleteConfirmation } from '../../../context/DeleteConfirmationContext';
import { useNotifications } from '../../../context/NotificationContext';
import useInlineEdit from '../../../hooks/useInlineEdit';
import { useCompany } from '../../../context/CompanyContext';

const useUsers = (currentUser) => {
  const { activeCompany } = useCompany();
  const { requestDelete } = useDeleteConfirmation();
  const { notify } = useNotifications();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRoleId, setNewRoleId] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [updating, setUpdating] = useState(false);
  const [newUser, setNewUser] = useState(EMPTY_NEW_USER);
  const inlineEdit = useInlineEdit({
    update: (userId, draft) => updateUserRole(userId, draft.role?._id),
    itemType: 'User role',
    validate: (draft) => draft.role?._id ? '' : 'Select a role before saving.',
    updateLocal: (id, updatedUser) => {
      const selectedRoleId = updatedUser.role?._id || updatedUser.role;
      const role = roles.find((item) => item._id === selectedRoleId) || updatedUser.role;
      setUsers((current) => current.map((user) => user._id === id ? { ...user, ...updatedUser, role } : user));
    },
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersResponse, rolesResponse] = await Promise.all([getUsers(), getRoles()]);
      setUsers(usersResponse.data.data);
      setRoles(rolesResponse.data.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }, [activeCompany]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenRoleModal = (user) => {
    setSelectedUser(user);
    setNewRoleId(user.role?._id || '');
    setNewCompany(user.allowedCompanies?.length === 1 ? user.allowedCompanies[0] : '');
    setShowRoleModal(true);
  };

  const handleRoleUpdate = async () => {
    if (!newRoleId) return;
    setUpdating(true);
    try {
      const selectedRole = roles.find((role) => role._id === newRoleId);
      const allowedCompanies = ['Admin', 'Admin Team'].includes(selectedRole?.name) ? [] : [newCompany];
      await updateUserRole(selectedUser._id, newRoleId, allowedCompanies);
      setShowRoleModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Role update failed');
    } finally {
      setUpdating(false);
    }
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();
    if (!newUser.role) return alert('Please select a role');
    setUpdating(true);
    try {
      await createUser(newUser);
      setShowCreateModal(false);
      setNewUser(EMPTY_NEW_USER);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'User creation failed');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteUser = (user) => {
    if (user._id === currentUser?._id) {
      notify('You cannot delete your own account for safety reasons.', 'error');
      return;
    }
    requestDelete({
      item: user,
      itemName: user.name || user.email,
      itemType: 'User',
      message: 'This user account will be permanently deleted and cannot be restored.',
      onConfirm: async (item) => {
        await deleteUser(item._id);
        await fetchData();
      },
    });
  };

  return {
    users,
    roles,
    loading,
    showRoleModal,
    setShowRoleModal,
    showCreateModal,
    setShowCreateModal,
    selectedUser,
    newRoleId,
    setNewRoleId,
    newCompany,
    setNewCompany,
    updating,
    newUser,
    setNewUser,
    handleOpenRoleModal,
    handleRoleUpdate,
    handleCreateUser,
    handleDeleteUser,
    ...inlineEdit,
  };
};

export default useUsers;

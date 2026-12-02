import { useCallback, useEffect, useState } from 'react';
import {
  createUser,
  deleteUser,
  getRoles,
  getUsers,
  updateUserRole,
} from '../api';
import { EMPTY_NEW_USER } from '../constants';

const useUsers = (currentUser) => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRoleId, setNewRoleId] = useState('');
  const [updating, setUpdating] = useState(false);
  const [newUser, setNewUser] = useState(EMPTY_NEW_USER);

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
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenRoleModal = (user) => {
    setSelectedUser(user);
    setNewRoleId(user.role?._id || '');
    setShowRoleModal(true);
  };

  const handleRoleUpdate = async () => {
    if (!newRoleId) return;
    setUpdating(true);
    try {
      await updateUserRole(selectedUser._id, newRoleId);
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

  const handleDeleteUser = async (userId) => {
    if (userId === currentUser?._id) {
      return alert('You cannot delete your own account for safety reasons.');
    }
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await deleteUser(userId);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Delete failed');
    }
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
    updating,
    newUser,
    setNewUser,
    handleOpenRoleModal,
    handleRoleUpdate,
    handleCreateUser,
    handleDeleteUser,
  };
};

export default useUsers;

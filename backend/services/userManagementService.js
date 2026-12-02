const User = require('../models/User');
const Role = require('../models/Role');
const Permission = require('../models/Permission');
const AppError = require('../utils/AppError');
const { pick, requireFields } = require('../utils/pick');

const rolePopulate = {
    path: 'role',
    populate: { path: 'permissions' },
};

const listPermissions = () => Permission.find();

const createPermission = async (body) => {
    const payload = pick(body, ['name', 'slug', 'module']);
    requireFields(payload, ['name', 'slug', 'module']);
    return Permission.create(payload);
};

const deletePermission = async (id) => {
    const permission = await Permission.findByIdAndDelete(id);
    if (!permission) throw new AppError('Permission not found', 404);
    await Role.updateMany({}, { $pull: { permissions: id } });
};

const listRoles = () => Role.find().populate('permissions');

const createRole = async (body) => {
    const payload = pick(body, ['name', 'permissions', 'description']);
    requireFields(payload, ['name']);
    return Role.create(payload);
};

const updateRole = async (id, body) => {
    const payload = pick(body, ['name', 'permissions', 'description']);
    const role = await Role.findByIdAndUpdate(id, payload, { new: true, runValidators: true }).populate('permissions');
    if (!role) throw new AppError('Role not found', 404);
    return role;
};

const deleteRole = async (id) => {
    const role = await Role.findByIdAndDelete(id);
    if (!role) throw new AppError('Role not found', 404);
    await User.updateMany({ role: id }, { role: null });
};

const listUsers = () => User.find().populate(rolePopulate);

const createUser = async (body) => {
    const payload = pick(body, ['name', 'email', 'password', 'role']);
    requireFields(payload, ['name', 'email', 'password', 'role']);
    const userExists = await User.findOne({ email: payload.email });
    if (userExists) throw new AppError('User already exists', 400);
    const user = await User.create(payload);
    const created = await User.findById(user._id).populate(rolePopulate);
    if (['Admin', 'Admin Team'].includes(created.role?.name)) {
        created.allowedCompanies = ['BNS', 'CQ', 'TB', 'ALICE'];
        await created.save();
    }
    return created;
};

const updateUserRole = async (id, role) => {
    if (!role) throw new AppError('Missing required fields: role', 400);
    const user = await User.findByIdAndUpdate(id, { role }, { new: true, runValidators: true }).populate(rolePopulate);
    if (!user) throw new AppError('User not found', 404);
    if (['Admin', 'Admin Team'].includes(user.role?.name)) {
        user.allowedCompanies = ['BNS', 'CQ', 'TB', 'ALICE'];
        await user.save();
    }
    return user;
};

const deleteUser = async (id, currentUserId) => {
    if (id === String(currentUserId)) {
        throw new AppError('You cannot delete your own account', 400);
    }
    const user = await User.findByIdAndDelete(id);
    if (!user) throw new AppError('User not found', 404);
};

module.exports = {
    listPermissions,
    createPermission,
    deletePermission,
    listRoles,
    createRole,
    updateRole,
    deleteRole,
    listUsers,
    createUser,
    updateUserRole,
    deleteUser,
};

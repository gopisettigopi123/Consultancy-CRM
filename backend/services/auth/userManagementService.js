const User = require('../../models/User');
const Role = require('../../models/Role');
const Permission = require('../../models/Permission');
const AppError = require('../../utils/AppError');
const { pick, requireFields } = require('../../utils/pick');
const { COMPANIES } = require('../../utils/companyScope');

const isAdminRole = (role) => ['Admin', 'Admin Team'].includes(role?.name);
const isOrganizationAdmin = (user) => isAdminRole(user?.role);

const assertUserScope = (targetUser, actor, company) => {
    if (isOrganizationAdmin(actor)) return;
    if (!company || !targetUser.allowedCompanies?.includes(company)) {
        throw new AppError('Not authorized to manage this user', 403, {}, 'COMPANY_ACCESS_DENIED');
    }
};

const companyAssignment = (allowedCompanies, role) => {
    if (isAdminRole(role)) return [...COMPANIES];
    if (!Array.isArray(allowedCompanies) || allowedCompanies.length !== 1 || !COMPANIES.includes(allowedCompanies[0])) {
        throw new AppError('Assign exactly one valid company to this user', 400, {}, 'COMPANY_ASSIGNMENT_REQUIRED');
    }
    return [...allowedCompanies];
};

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

const listUsers = async (actor, company) => {
    const filter = {};
    if (!isOrganizationAdmin(actor)) {
        const adminRoles = await Role.find({ name: { $in: ['Admin', 'Admin Team'] } }).select('_id').lean();
        filter.allowedCompanies = company;
        filter.role = { $nin: adminRoles.map((role) => role._id) };
    }
    return User.find(filter).populate(rolePopulate);
};

const createUser = async (body, actor, company) => {
    const payload = pick(body, ['name', 'email', 'password', 'role', 'allowedCompanies']);
    requireFields(payload, ['name', 'email', 'password', 'role']);
    const userExists = await User.findOne({ email: payload.email });
    if (userExists) throw new AppError('User already exists', 400);
    const role = await Role.findById(payload.role);
    if (!role) throw new AppError('Role not found', 404);
    if (!isOrganizationAdmin(actor) && isAdminRole(role)) {
        throw new AppError('Only an administrator can create an administrator account', 403, {}, 'FORBIDDEN');
    }
    payload.allowedCompanies = companyAssignment(payload.allowedCompanies, role);
    if (!isOrganizationAdmin(actor) && payload.allowedCompanies[0] !== company) {
        throw new AppError('You can only assign users to your own company', 403, {}, 'COMPANY_ACCESS_DENIED');
    }
    const user = await User.create(payload);
    const created = await User.findById(user._id).populate(rolePopulate);
    return created;
};

const updateUserRole = async (id, roleId, allowedCompanies, actor, company) => {
    if (!roleId) throw new AppError('Missing required fields: role', 400);
    const [user, role] = await Promise.all([
        User.findById(id).populate('role'),
        Role.findById(roleId),
    ]);
    if (!user) throw new AppError('User not found', 404);
    if (!role) throw new AppError('Role not found', 404);
    if (!isOrganizationAdmin(actor) && isAdminRole(user.role)) {
        throw new AppError('Only an administrator can manage administrator accounts', 403, {}, 'FORBIDDEN');
    }
    assertUserScope(user, actor, company);
    if (!isOrganizationAdmin(actor) && isAdminRole(role)) {
        throw new AppError('Only an administrator can assign an administrator role', 403, {}, 'FORBIDDEN');
    }
    user.role = roleId;
    user.allowedCompanies = companyAssignment(
        allowedCompanies === undefined ? user.allowedCompanies : allowedCompanies,
        role
    );
    if (!isOrganizationAdmin(actor) && user.allowedCompanies[0] !== company) {
        throw new AppError('You can only assign users to your own company', 403, {}, 'COMPANY_ACCESS_DENIED');
    }
    await user.save();
    return User.findById(id).populate(rolePopulate);
};

const deleteUser = async (id, currentUserId, actor, company) => {
    if (id === String(currentUserId)) {
        throw new AppError('You cannot delete your own account', 400);
    }
    const user = await User.findById(id).populate('role');
    if (!user) throw new AppError('User not found', 404);
    if (!isOrganizationAdmin(actor) && isAdminRole(user.role)) {
        throw new AppError('Only an administrator can manage administrator accounts', 403, {}, 'FORBIDDEN');
    }
    assertUserScope(user, actor, company);
    await user.deleteOne();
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

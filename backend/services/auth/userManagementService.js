const User = require('../../models/User');
const Role = require('../../models/Role');
const Permission = require('../../models/Permission');
const Company = require('../../models/Company');
const AppError = require('../../utils/AppError');
const { pick, requireFields } = require('../../utils/pick');
const {
    COMPANIES,
    normalizeCompanyScope,
    scopeCompanyCode,
} = require('../../utils/companyScope');

const isAdminRole = (role) => ['Admin', 'Admin Team'].includes(role?.name);
const isOrganizationAdmin = (user) => isAdminRole(user?.role);

const assertUserScope = (targetUser, actor, scope) => {
    if (isOrganizationAdmin(actor)) return;
    const normalized = normalizeCompanyScope(scope);
    const companyCode = scopeCompanyCode(normalized);
    const companyId = normalized?.companyId;
    const hasCode = normalized?.mode === 'all'
        ? normalized.companyCodes.some((code) => targetUser.allowedCompanies?.includes(code))
        : companyCode && targetUser.allowedCompanies?.includes(companyCode);
    const hasId = normalized?.mode === 'all'
        ? normalized.companyIds.some((id) => targetUser.allowedCompanyIds?.some((targetId) => String(targetId) === String(id)))
        : companyId && targetUser.allowedCompanyIds?.some((id) => String(id) === String(companyId));
    if (!hasCode && !hasId) {
        throw new AppError('Not authorized to manage this user', 403, {}, 'COMPANY_ACCESS_DENIED');
    }
};

const companyAssignment = async (allowedCompanies, role) => {
    if (isAdminRole(role)) {
        const companies = await Company.find({ isActive: true }).select('_id code').lean();
        return {
            allowedCompanies: companies.length ? companies.map((company) => company.code) : [...COMPANIES],
            allowedCompanyIds: companies.map((company) => company._id),
        };
    }
    if (!Array.isArray(allowedCompanies) || allowedCompanies.length !== 1 || !COMPANIES.includes(allowedCompanies[0])) {
        throw new AppError('Assign exactly one valid company to this user', 400, {}, 'COMPANY_ASSIGNMENT_REQUIRED');
    }
    const company = await Company.findOne({ code: allowedCompanies[0], isActive: true }).select('_id code').lean();
    return {
        allowedCompanies: [...allowedCompanies],
        allowedCompanyIds: company ? [company._id] : [],
    };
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

const listUsers = async (actor, scope) => {
    const filter = {};
    if (!isOrganizationAdmin(actor)) {
        const adminRoles = await Role.find({ name: { $in: ['Admin', 'Admin Team'] } }).select('_id').lean();
        const normalized = normalizeCompanyScope(scope);
        const companyCode = scopeCompanyCode(normalized);
        const companyId = normalized?.companyId;
        if (normalized?.mode === 'all') {
            const clauses = [];
            if (normalized.companyIds.length) clauses.push({ allowedCompanyIds: { $in: normalized.companyIds } });
            if (normalized.companyCodes.length) clauses.push({ allowedCompanies: { $in: normalized.companyCodes } });
            if (clauses.length) filter.$or = clauses;
            else filter._id = null;
        } else if (companyId) {
            filter.allowedCompanyIds = companyId;
        } else if (companyCode) {
            filter.allowedCompanies = companyCode;
        } else {
            filter._id = null;
        }
        filter.role = { $nin: adminRoles.map((role) => role._id) };
    }
    return User.find(filter).populate(rolePopulate);
};

const createUser = async (body, actor, scope) => {
    const payload = pick(body, ['name', 'email', 'password', 'role', 'allowedCompanies']);
    requireFields(payload, ['name', 'email', 'password', 'role']);
    const userExists = await User.findOne({ email: payload.email });
    if (userExists) throw new AppError('User already exists', 400);
    const role = await Role.findById(payload.role);
    if (!role) throw new AppError('Role not found', 404);
    if (!isOrganizationAdmin(actor) && isAdminRole(role)) {
        throw new AppError('Only an administrator can create an administrator account', 403, {}, 'FORBIDDEN');
    }
    const assignment = await companyAssignment(payload.allowedCompanies, role);
    payload.allowedCompanies = assignment.allowedCompanies;
    payload.allowedCompanyIds = assignment.allowedCompanyIds;
    const companyCode = scopeCompanyCode(scope);
    if (!isOrganizationAdmin(actor) && payload.allowedCompanies[0] !== companyCode) {
        throw new AppError('You can only assign users to your own company', 403, {}, 'COMPANY_ACCESS_DENIED');
    }
    const user = await User.create(payload);
    const created = await User.findById(user._id).populate(rolePopulate);
    return created;
};

const updateUserRole = async (id, roleId, allowedCompanies, actor, scope) => {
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
    assertUserScope(user, actor, scope);
    if (!isOrganizationAdmin(actor) && isAdminRole(role)) {
        throw new AppError('Only an administrator can assign an administrator role', 403, {}, 'FORBIDDEN');
    }
    const assignment = await companyAssignment(
        allowedCompanies === undefined ? user.allowedCompanies : allowedCompanies,
        role
    );
    user.role = roleId;
    user.allowedCompanies = assignment.allowedCompanies;
    user.allowedCompanyIds = assignment.allowedCompanyIds;
    const companyCode = scopeCompanyCode(scope);
    if (!isOrganizationAdmin(actor) && user.allowedCompanies[0] !== companyCode) {
        throw new AppError('You can only assign users to your own company', 403, {}, 'COMPANY_ACCESS_DENIED');
    }
    await user.save();
    return User.findById(id).populate(rolePopulate);
};

const deleteUser = async (id, currentUserId, actor, scope) => {
    if (id === String(currentUserId)) {
        throw new AppError('You cannot delete your own account', 400);
    }
    const user = await User.findById(id).populate('role');
    if (!user) throw new AppError('User not found', 404);
    if (!isOrganizationAdmin(actor) && isAdminRole(user.role)) {
        throw new AppError('Only an administrator can manage administrator accounts', 403, {}, 'FORBIDDEN');
    }
    assertUserScope(user, actor, scope);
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

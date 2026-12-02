/**
 * Admin always passes.
 * A request also passes when the role name is listed, or the role holds any listed permission slug.
 * Empty roles and permissions means Admin only.
 */
const AppError = require('../utils/AppError');

const allowAccess = ({ roles = [], permissions = [] } = {}) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return next(new AppError('Access denied: no role assigned', 403, {}, 'FORBIDDEN'));
        }

        const roleName = req.user.role.name || req.user.role;
        if (roleName === 'Admin') return next();
        if (roles.includes(roleName)) return next();

        const userSlugs = new Set((req.user.role.permissions || []).map((permission) => permission.slug));
        if (permissions.some((slug) => userSlugs.has(slug))) return next();

        const needed = [...roles, ...permissions];
        return next(new AppError(
            needed.length
                ? `Permission denied. Requires one of: ${needed.join(', ')}`
                : 'Permission denied. Admin access is required.',
            403,
            {},
            'FORBIDDEN'
        ));
    };
};

const requirePermission = (...slugs) => allowAccess({ permissions: slugs });

module.exports = { allowAccess, requirePermission };

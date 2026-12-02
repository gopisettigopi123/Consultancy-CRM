/**
 * Admin always passes.
 * A request also passes when the role name is listed, or the role holds any listed permission slug.
 * Empty roles and permissions means Admin only.
 */
const allowAccess = ({ roles = [], permissions = [] } = {}) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(403).json({ success: false, error: 'Access denied: no role assigned' });
        }

        const roleName = req.user.role.name || req.user.role;
        if (roleName === 'Admin') return next();
        if (roles.includes(roleName)) return next();

        const userSlugs = new Set((req.user.role.permissions || []).map((permission) => permission.slug));
        if (permissions.some((slug) => userSlugs.has(slug))) return next();

        const needed = [...roles, ...permissions];
        return res.status(403).json({
            success: false,
            error: needed.length
                ? `Permission denied. Requires one of: ${needed.join(', ')}`
                : 'Permission denied. Admin access is required.',
        });
    };
};

const requirePermission = (...slugs) => allowAccess({ permissions: slugs });

module.exports = { allowAccess, requirePermission };

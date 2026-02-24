import { asyncHandler } from '../../middlewares/server-genericError-handler.js';
import { validateJWT } from '../../middlewares/validate-JWT.js';
import { findUserById } from '../../helpers/user-db.js';
import {
  getUserRoleNames,
  getUsersByRole as repoGetUsersByRole,
  setUserSingleRole,
} from '../../helpers/role-db.js';
import { ALLOWED_ROLES, ADMIN_ROLE } from '../../helpers/role-constants.js';
import { buildUserResponse } from '../../utils/user-helpers.js';
import { sequelize } from '../../configs/db.js';

const ensureAdmin = async (req) => {
  const currentUserId = req.userId;
  if (!currentUserId) return false;
  const roles =
    req.user?.UserRoles?.map((ur) => ur.Role?.Name).filter(Boolean) ??
    (await getUserRoleNames(currentUserId));
  return roles.includes(ADMIN_ROLE);
};

export const updateUserRole = [
  validateJWT,
  asyncHandler(async (req, res) => {
    if (!(await ensureAdmin(req))) {
      return res.status(403).json({ success: false, message: 'Acceso denegado a esta operación' });
    }

    const { userId } = req.params;
    const { roleName } = req.body || {};

    const normalizedRole = (roleName || '').trim().toUpperCase();
    if (!ALLOWED_ROLES.includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        message: 'El rol especificado no es válido. Use ADMIN_ROLE o USER_ROLE',
      });
    }

    const targetUser = await findUserById(userId);
    if (!targetUser) {
      return res
        .status(404)
        .json({ success: false, message: 'El usuario a asignar no fue encontrado' });
    }

    const { updatedUser } = await setUserSingleRole(
      targetUser,
      normalizedRole,
      sequelize
    );

    return res.status(200).json(buildUserResponse(updatedUser));
  }),
];

export const getUserRoles = [
  validateJWT,
  asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const roles = await getUserRoleNames(userId);
    return res.status(200).json(roles);
  }),
];

export const getUsersByRole = [
  validateJWT,
  asyncHandler(async (req, res) => {
    if (!(await ensureAdmin(req))) {
      return res.status(403).json({ success: false, message: 'Acceso denegado a esta operación' });
    }

    const { roleName } = req.params;
    const normalizedRole = (roleName || '').trim().toUpperCase();
    if (!ALLOWED_ROLES.includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        message: 'El rol especificado no es válido. Use ADMIN_ROLE o USER_ROLE',
      });
    }

    const userList = await repoGetUsersByRole(normalizedRole);
    const payload = userList.map(buildUserResponse);
    return res.status(200).json(payload);
  }),
];

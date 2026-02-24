import { findUserById } from './user-db.js';
import { buildUserResponse } from '../utils/user-helpers.js';
import {
  findUserByUsername,
  updateUserProfileData,
  updateUserPassword,
} from './user-db.js';
import { verifyPassword, hashPassword } from '../utils/password-utils.js';

export const getUserProfileHelper = async (userId) => {
  const foundUser = await findUserById(userId);
  if (!foundUser) {
    const err = new Error('No se encontró el usuario solicitado');
    err.status = 404;
    throw err;
  }
  return buildUserResponse(foundUser);
};

export const updateUserProfileHelper = async (userId, updateData) => {
  const foundUser = await findUserById(userId);
  if (!foundUser) {
    const err = new Error('No se encontró el usuario a actualizar');
    err.status = 404;
    throw err;
  }

  if (updateData.username) {
    const existingUser = await findUserByUsername(updateData.username);
    if (existingUser && existingUser.Id !== userId) {
      const err = new Error('Este nombre de usuario ya está registrado');
      err.status = 409;
      throw err;
    }
  }

  const updated = await updateUserProfileData(userId, updateData);
  return buildUserResponse(updated);
};

export const changePasswordHelper = async (
  userId,
  currentPassword,
  newPassword
) => {
  const foundUser = await findUserById(userId);
  if (!foundUser) {
    const err = new Error('No se encontró el usuario para cambiar contraseña');
    err.status = 404;
    throw err;
  }

  const isCurrentPasswordValid = await verifyPassword(
    foundUser.Password,
    currentPassword
  );

  if (!isCurrentPasswordValid) {
    const err = new Error('La contraseña actual ingresada es incorrecta');
    err.status = 401;
    throw err;
  }

  const newHashedPassword = await hashPassword(newPassword);
  await updateUserPassword(userId, newHashedPassword);

  return {
    success: true,
    message: 'Tu contraseña ha sido actualizada de forma correcta',
  };
};

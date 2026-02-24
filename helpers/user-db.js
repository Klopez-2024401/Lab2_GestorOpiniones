import {
  User,
  UserProfile,
  UserEmail,
  UserPasswordReset,
} from '../src/users/user.model.js';
import { UserRole, Role } from '../src/auth/role.model.js';
import { USER_ROLE } from './role-constants.js';
import { hashPassword } from '../utils/password-utils.js';
import { Op } from 'sequelize';

/**
 * Helper para buscar un usuario por email o username
 * @param {string} emailOrUsername - Email o username del usuario
 * @returns {Promise<Object|null>} Usuario encontrado o null
 */
export const findUserByEmailOrUsername = async (emailOrUsername) => {
  try {
    const user = await User.findOne({
      where: {
        [Op.or]: [
          { Email: emailOrUsername.toLowerCase() },
          { Username: emailOrUsername.toLowerCase() },
        ],
      },
      include: [
        { model: UserProfile, as: 'UserProfile' },
        { model: UserEmail, as: 'UserEmail' },
        { model: UserPasswordReset, as: 'UserPasswordReset' },
        {
          model: UserRole,
          as: 'UserRoles',
          include: [{ model: Role, as: 'Role' }],
        },
      ],
    });

    return user;
  } catch (error) {
    console.error('Error buscando usuario:', error);
    throw new Error('Error al buscar usuario');
  }
};

export const findUserById = async (userId) => {
  try {
    const user = await User.findByPk(userId, {
      include: [
        { model: UserProfile, as: 'UserProfile' },
        { model: UserEmail, as: 'UserEmail' },
        { model: UserPasswordReset, as: 'UserPasswordReset' },
        {
          model: UserRole,
          as: 'UserRoles',
          include: [{ model: Role, as: 'Role' }],
        },
      ],
    });

    return user;
  } catch (error) {
    console.error('Error buscando usuario por ID:', error);
    throw new Error('Error al buscar usuario');
  }
};

export const checkUserExists = async (email, username) => {
  try {
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { Email: email.toLowerCase() },
          { Username: username.toLowerCase() },
        ],
      },
    });

    return !!existingUser;
  } catch (error) {
    console.error('Error verificando si el usuario existe:', error);
    throw new Error('Error al verificar usuario');
  }
};

export const createNewUser = async (userData) => {
  const transaction = await User.sequelize.transaction();

  try {
    const { name, surname, username, email, password, phone, profilePicture } =
      userData;

    const hashedPassword = await hashPassword(password);

    // Crear el usuario principal
    const user = await User.create(
      {
        Name: name,
        Surname: surname,
        Username: username.toLowerCase(),
        Email: email.toLowerCase(),
        Password: hashedPassword,
        Status: false, // Empieza desactivado hasta que verifique el email
      },
      { transaction }
    );

    // Crear el perfil del usuario
    const { getDefaultAvatarPath } = await import(
      '../helpers/cloudinary-service.js'
    );
    const defaultAvatarFilename = getDefaultAvatarPath();

    await UserProfile.create(
      {
        UserId: user.Id,
        Phone: phone,
        ProfilePicture: profilePicture || defaultAvatarFilename,
      },
      { transaction }
    );

    // Crear el registro de email
    await UserEmail.create(
      {
        UserId: user.Id,
        EmailVerified: false,
      },
      { transaction }
    );

    // Crear el registro de reset de contraseña
    await UserPasswordReset.create(
      {
        UserId: user.Id,
      },
      { transaction }
    );

    // Asignar rol USER_ROLE por defecto (matching .NET DataSeeder)
    const userRole = await Role.findOne(
      { where: { Name: USER_ROLE } },
      { transaction }
    );
    if (userRole) {
      await UserRole.create(
        {
          UserId: user.Id,
          RoleId: userRole.Id,
        },
        { transaction }
      );
    } else {
      console.warn(
        `USER_ROLE not found in database during user creation for user ${user.Id}`
      );
    }

    await transaction.commit();

    // Obtener el usuario completo con todas las relaciones
    const completeUser = await findUserById(user.Id);
    return completeUser;
  } catch (error) {
    await transaction.rollback();
    console.error('Error creando usuario:', error);
    throw new Error('Error al crear usuario');
  }
};

export const updateEmailVerificationToken = async (userId, token, expiry) => {
  try {
    await UserEmail.update(
      {
        EmailVerificationToken: token,
        EmailVerificationTokenExpiry: expiry,
      },
      {
        where: { UserId: userId },
      }
    );
  } catch (error) {
    console.error('Error actualizando token de verificación:', error);
    throw new Error('Error al actualizar token de verificación');
  }
};

export const markEmailAsVerified = async (userId) => {
  const transaction = await User.sequelize.transaction();

  try {
    // Marcar email como verificado
    await UserEmail.update(
      {
        EmailVerified: true,
        EmailVerificationToken: null,
        EmailVerificationTokenExpiry: null,
      },
      {
        where: { UserId: userId },
        transaction,
      }
    );

    // Activar el usuario
    await User.update(
      {
        Status: true,
      },
      {
        where: { Id: userId },
        transaction,
      }
    );

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    console.error('Error marcando email como verificado:', error);
    throw new Error('Error al verificar email');
  }
};

export const updatePasswordResetToken = async (userId, token, expiry) => {
  try {
    await UserPasswordReset.update(
      {
        PasswordResetToken: token,
        PasswordResetTokenExpiry: expiry,
      },
      {
        where: { UserId: userId },
      }
    );
  } catch (error) {
    console.error('Error actualizando token de reset:', error);
    throw new Error('Error al actualizar token de reset');
  }
};

export const findUserByEmail = async (email) => {
  try {
    const user = await User.findOne({
      where: { Email: email.toLowerCase() },
      include: [
        { model: UserProfile, as: 'UserProfile' },
        { model: UserEmail, as: 'UserEmail' },
        { model: UserPasswordReset, as: 'UserPasswordReset' },
        {
          model: UserRole,
          as: 'UserRoles',
          include: [{ model: Role, as: 'Role' }],
        },
      ],
    });

    return user;
  } catch (error) {
    console.error('Error buscando usuario por email:', error);
    throw new Error('Error al buscar usuario');
  }
};

/**
 * Helper para buscar un usuario por token de verificación de email (matching .NET)
 * @param {string} token - Token de verificación de email
 * @returns {Promise<Object|null>} Usuario encontrado o null
 */
export const findUserByEmailVerificationToken = async (token) => {
  try {
    const user = await User.findOne({
      include: [
        {
          model: UserEmail,
          as: 'UserEmail',
          where: {
            EmailVerificationToken: token,
            EmailVerificationTokenExpiry: {
              [Op.gt]: new Date(), // Token no expirado
            },
          },
        },
        {
          model: UserProfile,
          as: 'UserProfile',
        },
        {
          model: UserPasswordReset,
          as: 'UserPasswordReset',
        },
      ],
    });

    return user;
  } catch (error) {
    console.error('Error buscando usuario por token de verificación:', error);
    throw new Error('Error al buscar usuario');
  }
};

/**
 * Helper para buscar un usuario por token de reset de password (matching .NET)
 * @param {string} token - Token de reset de password
 * @returns {Promise<Object|null>} Usuario encontrado o null
 */
export const findUserByPasswordResetToken = async (token) => {
  try {
    const user = await User.findOne({
      include: [
        {
          model: UserPasswordReset,
          as: 'UserPasswordReset',
          where: {
            PasswordResetToken: token,
            PasswordResetTokenExpiry: {
              [Op.gt]: new Date(), // Token no expirado
            },
          },
        },
        {
          model: UserProfile,
          as: 'UserProfile',
        },
        {
          model: UserEmail,
          as: 'UserEmail',
        },
      ],
    });

    return user;
  } catch (error) {
    console.error('Error buscando usuario por token de reset:', error);
    throw new Error('Error al buscar usuario');
  }
};

export const updateUserPassword = async (userId, hashedPassword) => {
  const transaction = await User.sequelize.transaction();

  try {
    // Actualizar contraseña
    await User.update(
      {
        Password: hashedPassword,
      },
      {
        where: { Id: userId },
        transaction,
      }
    );

    // Limpiar token de reset
    await UserPasswordReset.update(
      {
        PasswordResetToken: null,
        PasswordResetTokenExpiry: null,
      },
      {
        where: { UserId: userId },
        transaction,
      }
    );

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    console.error('Error actualizando contraseña:', error);
    throw new Error('Error al actualizar contraseña');
  }
};

export const findUserByUsername = async (username) => {
  try {
    const user = await User.findOne({
      where: { Username: username.toLowerCase() },
    });

    return user;
  } catch (error) {
    console.error('Error buscando usuario por username:', error);
    throw new Error('Error al buscar usuario');
  }
};

export const updateUserProfileData = async (userId, updateData) => {
  const transaction = await User.sequelize.transaction();

  try {
    const user = await User.findByPk(userId, { transaction });
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    const userProfile = await UserProfile.findOne({
      where: { UserId: userId },
      transaction,
    });

    const userUpdates = {};
    if (typeof updateData.name === 'string') {
      userUpdates.Name = updateData.name.trim();
    }
    if (typeof updateData.surname === 'string') {
      userUpdates.Surname = updateData.surname.trim();
    }
    if (typeof updateData.username === 'string') {
      userUpdates.Username = updateData.username.trim().toLowerCase();
    }

    if (Object.keys(userUpdates).length > 0) {
      await User.update(userUpdates, {
        where: { Id: userId },
        transaction,
      });
    }

    if (userProfile) {
      const profileUpdates = {};
      if (typeof updateData.phone === 'string') {
        profileUpdates.Phone = updateData.phone;
      }
      if (typeof updateData.profilePicture === 'string') {
        profileUpdates.ProfilePicture = updateData.profilePicture;
      }

      if (Object.keys(profileUpdates).length > 0) {
        await UserProfile.update(profileUpdates, {
          where: { UserId: userId },
          transaction,
        });
      }
    }

    await transaction.commit();
    return await findUserById(userId);
  } catch (error) {
    await transaction.rollback();
    console.error('Error actualizando perfil:', error);
    throw error;
  }
};

/**
 * Helper para obtener el token de verificación de email (solo para desarrollo)
 * @param {string} email - Email del usuario
 * @returns {Promise<Object|null>} Token y expiración
 */
export const getVerificationTokenByEmail = async (email) => {
  try {
    const user = await User.findOne({
      where: { Email: email.toLowerCase() },
      include: [{ model: UserEmail, as: 'UserEmail' }],
    });

    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    const userEmail = user.UserEmail;
    if (!userEmail || !userEmail.EmailVerificationToken) {
      throw new Error('No hay token de verificación para este usuario');
    }

    return {
      token: userEmail.EmailVerificationToken,
      expiry: userEmail.EmailVerificationTokenExpiry,
      verified: userEmail.EmailVerified,
    };
  } catch (error) {
    console.error('Error obteniendo token:', error);
    throw error;
  }
};

/**
 * Helper para obtener el token de reset de contraseña (solo para desarrollo)
 * @param {string} email - Email del usuario
 * @returns {Promise<Object|null>} Token y expiración
 */
export const getPasswordResetTokenByEmail = async (email) => {
  try {
    const user = await User.findOne({
      where: { Email: email.toLowerCase() },
      include: [{ model: UserPasswordReset, as: 'UserPasswordReset' }],
    });

    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    const userPasswordReset = user.UserPasswordReset;
    if (!userPasswordReset || !userPasswordReset.PasswordResetToken) {
      throw new Error('No hay token de reset para este usuario');
    }

    return {
      token: userPasswordReset.PasswordResetToken,
      expiry: userPasswordReset.PasswordResetTokenExpiry,
    };
  } catch (error) {
    console.error('Error obteniendo token de reset:', error);
    throw error;
  }
};

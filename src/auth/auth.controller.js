import {
  registerUserHelper,
  loginUserHelper,
  verifyEmailHelper,
  resendVerificationEmailHelper,
  forgotPasswordHelper,
  resetPasswordHelper,
} from '../../helpers/auth-operations.js';
import {
  getUserProfileHelper,
  updateUserProfileHelper,
  changePasswordHelper,
} from '../../helpers/profile-operations.js';
import { asyncHandler } from '../../middlewares/server-genericError-handler.js';

export const register = asyncHandler(async (req, res) => {
  try {
    // Procesar imagen de perfil si fue proporcionada
    const profileData = req.file ? req.file.path : null;
    const userData = {
      ...req.body,
      profilePicture: profileData,
    };

    const registrationResult = await registerUserHelper(userData);

    res.status(201).json(registrationResult);
  } catch (error) {
    console.error('Error in register controller:', error);

    let statusCode = 400;
    if (
      error.message.includes('ya está registrado') ||
      error.message.includes('ya está en uso') ||
      error.message.includes('Ya existe un usuario')
    ) {
      statusCode = 409; // Conflicto
    }

    res.status(statusCode).json({
      success: false,
      message: error.message || 'Hubo un problema durante el registro',
      error: error.message,
    });
  }
});

export const login = asyncHandler(async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;
    const authResult = await loginUserHelper(emailOrUsername, password);

    res.status(200).json(authResult);
  } catch (error) {
    console.error('Error in login controller:', error);

    let statusCode = 401;
    if (
      error.message.includes('bloqueada') ||
      error.message.includes('desactivada')
    ) {
      statusCode = 423; // Cuenta bloqueada
    }

    res.status(statusCode).json({
      success: false,
      message: error.message || 'No fue posible autenticar al usuario',
      error: error.message,
    });
  }
});

export const verifyEmail = asyncHandler(async (req, res) => {
  try {
    const { token } = req.body;
    const verificationResult = await verifyEmailHelper(token);

    res.status(200).json(verificationResult);
  } catch (error) {
    console.error('Error in verifyEmail controller:', error);

    let statusCode = 400;
    if (error.message.includes('no encontrado')) {
      statusCode = 404;
    } else if (
      error.message.includes('inválido') ||
      error.message.includes('expirado')
    ) {
      statusCode = 401;
    }

    res.status(statusCode).json({
      success: false,
      message: error.message || 'No fue posible verificar el correo',
      error: error.message,
    });
  }
});

export const resendVerification = asyncHandler(async (req, res) => {
  try {
    const { email } = req.body;
    const result = await resendVerificationEmailHelper(email);

    // Check result.success to determine status code
    if (!result.success) {
      if (result.message.includes('no encontrado')) {
        return res.status(404).json(result);
      }
      if (result.message.includes('ya ha sido verificado')) {
        return res.status(400).json(result);
      }
      // Email sending failed
      return res.status(503).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error('Error in resendVerification controller:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message,
    });
  }
});

export const forgotPassword = asyncHandler(async (req, res) => {
  try {
    const { email } = req.body;
    const result = await forgotPasswordHelper(email);

    // forgotPassword always returns success for security, even if user not found
    // But if email sending fails, we should return 503
    if (!result.success && result.data?.initiated === false) {
      return res.status(503).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error('Error in forgotPassword controller:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message,
    });
  }
});

export const resetPassword = asyncHandler(async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const resetResult = await resetPasswordHelper(token, newPassword);

    res.status(200).json(resetResult);
  } catch (error) {
    console.error('Error in resetPassword controller:', error);

    let statusCode = 400;
    if (error.message.includes('no encontrado')) {
      statusCode = 404;
    } else if (
      error.message.includes('inválido') ||
      error.message.includes('expirado')
    ) {
      statusCode = 401;
    }

    res.status(statusCode).json({
      success: false,
      message: error.message || 'Ha ocurrido un error al restablecer la contraseña',
      error: error.message,
    });
  }
});

export const getProfile = asyncHandler(async (req, res) => {
  const userId = req.userId; // Viene del middleware validateJWT
  const userProfileData = await getUserProfileHelper(userId);

  // Respuesta con estructura estandarizada
  return res.status(200).json({
    success: true,
    message: 'Se ha obtenido el perfil correctamente',
    data: userProfileData,
  });
});

export const getProfileById = asyncHandler(async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'El parámetro userId es requerido en la solicitud',
    });
  }

  const userProfileData = await getUserProfileHelper(userId);

  // Respuesta estandarizada con envelope
  return res.status(200).json({
    success: true,
    message: 'Se ha obtenido el perfil correctamente',
    data: userProfileData,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const userId = req.userId;

  const profileUpdateData = {
    ...req.body,
    profilePicture: req.file ? req.file.path : undefined,
  };

  const updatedUserProfile = await updateUserProfileHelper(userId, profileUpdateData);

  return res.status(200).json({
    success: true,
    message: 'El perfil ha sido actualizado correctamente',
    data: updatedUserProfile,
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const userId = req.userId;
  const { currentPassword, newPassword } = req.body;

  const changeResult = await changePasswordHelper(userId, currentPassword, newPassword);

  return res.status(200).json(changeResult);
});

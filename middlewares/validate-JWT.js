import { verifyJWT } from '../helpers/generate-jwt.js';
import { findUserById } from '../helpers/user-db.js';

/**
 * Middleware para validar JWT
 */
export const validateJWT = async (req, res, next) => {
  try {
    const authToken =
      req.header('x-token') ||
      req.header('authorization') ||
      req.body.token ||
      req.query.token;

    if (!authToken) {
      return res.status(401).json({
        success: false,
        message: 'Se requiere autenticación. Token no proporcionado.',
      });
    }

    // Procesar token removiendo Bearer si aplica
    const cleanToken = authToken.replace(/^Bearer\s+/, '');

    // Validar integridad del token
    const decodedToken = await verifyJWT(cleanToken);

    // Localizar usuario vinculado al token (decoded.sub es string)
    const foundUser = await findUserById(decodedToken.sub);

    if (!foundUser) {
      return res.status(401).json({
        success: false,
        message: 'La acreditación proporcionada no se puede validar.',
      });
    }

    // Verificar si el usuario está activo
    if (!foundUser.Status) {
      return res.status(423).json({
        success: false,
        message: 'Tu cuenta se encuentra inhabilitada temporalmente. Contacta a soporte.',
      });
    }

    // Adjuntar datos del usuario a la solicitud
    req.user = foundUser;
    req.userId = foundUser.Id.toString();

    next();
  } catch (error) {
    console.error('Error validating JWT:', error);

    let errorMessage = 'La validación de acreditación falló';

    if (error.name === 'TokenExpiredError') {
      errorMessage = 'Su sesión ha caducado. Por favor, inicie sesión nuevamente.';
    } else if (error.name === 'JsonWebTokenError') {
      errorMessage = 'La acreditación suministrada es inválida.';
    }

    return res.status(401).json({
      success: false,
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

import { verifyAccessToken } from '../utils/tokens.js';
import ApiError from '../utils/ApiError.js';
import User from '../models/User.js';

// Reads the access token from httpOnly cookie (or Bearer header) and attaches req.user.
export const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.accessToken;
    const header = req.headers.authorization;
    if (!token && header && header.startsWith('Bearer ')) {
      token = header.split(' ')[1];
    }
    if (!token) throw ApiError.unauthorized('Not authenticated');

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub);
    if (!user) throw ApiError.unauthorized('User no longer exists');

    req.user = user;
    req.userId = user._id;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(ApiError.unauthorized('Access token expired'));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(ApiError.unauthorized('Invalid token'));
    }
    next(err);
  }
};

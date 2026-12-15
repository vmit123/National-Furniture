import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import { isMongoConnected } from '../config/db.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

const memUsers = new Map();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function issueUserToken(user) {
  const secret = process.env.JWT_SECRET || 'dev_only_fallback_secret_change_in_production';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(
    {
      sub: String(user._id || user.id),
      email: user.email,
      name: user.name,
      picture: user.picture || '',
      provider: user.provider || 'local',
      role: 'customer',
    },
    secret,
    { expiresIn }
  );
}

export async function registerUser(req, res, next) {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name || !email || password.length < 6) {
      return sendError(res, 'Name, valid email, and password (min 6 chars) are required.', 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    if (!isMongoConnected()) {
      if (memUsers.has(email)) {
        return sendError(res, 'An account with this email already exists.', 409);
      }
      const user = { id: `user-${Date.now()}`, name, email, passwordHash };
      memUsers.set(email, user);
      const token = issueUserToken(user);
      return sendSuccess(res, { token, user: { id: user.id, name, email } }, 'Account created.', 201);
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return sendError(res, 'An account with this email already exists.', 409);
    }

    const user = await User.create({ name, email, passwordHash });
    const token = issueUserToken(user);
    return sendSuccess(
      res,
      { token, user: { id: user._id, name: user.name, email: user.email } },
      'Account created.',
      201
    );
  } catch (err) {
    return next(err);
  }
}

export async function loginUser(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return sendError(res, 'Email and password are required.', 400);
    }

    let user;
    if (!isMongoConnected()) {
      user = memUsers.get(email);
    } else {
      user = await User.findOne({ email }).select('+passwordHash');
    }

    if (!user || !user.passwordHash) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    const token = issueUserToken(user);
    return sendSuccess(
      res,
      { token, user: { id: user._id || user.id, name: user.name, email: user.email } },
      'Signed in successfully.'
    );
  } catch (err) {
    return next(err);
  }
}

export async function getUserMe(req, res) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return sendError(res, 'Authentication required.', 401);
    }
    const secret = process.env.JWT_SECRET || 'dev_only_fallback_secret_change_in_production';
    const decoded = jwt.verify(token, secret);
    if (decoded.role !== 'customer') {
      return sendError(res, 'Invalid user session.', 401);
    }
    return sendSuccess(res, {
      user: {
        id: decoded.sub,
        name: decoded.name,
        email: decoded.email,
        picture: decoded.picture || '',
        provider: decoded.provider || 'local',
      },
    });
  } catch {
    return sendError(res, 'Invalid or expired session.', 401);
  }
}

export async function googleAuth(req, res, next) {
  try {
    const credential = String(req.body?.credential || '');
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!credential) {
      return sendError(res, 'Google credential is required.', 400);
    }
    if (!clientId) {
      return sendError(res, 'Google OAuth is not configured on the server.', 500);
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.sub || !payload.email) {
      return sendError(res, 'Invalid Google token payload.', 401);
    }
    if (!payload.email_verified) {
      return sendError(res, 'Google email is not verified.', 401);
    }

    const googleId = payload.sub;
    const email = payload.email.trim().toLowerCase();
    const name = payload.name || email.split('@')[0];
    const picture = payload.picture || '';

    if (!isMongoConnected()) {
      let user = memUsers.get(email);
      if (!user) {
        user = {
          id: `google-${googleId}`,
          googleId,
          name,
          email,
          picture,
          emailVerified: true,
          provider: 'google',
        };
        memUsers.set(email, user);
      }
      const token = issueUserToken(user);
      return sendSuccess(
        res,
        {
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            picture: user.picture || '',
            provider: user.provider,
          },
        },
        'Signed in with Google.'
      );
    }

    let user = await User.findOne({ googleId });
    if (!user) {
      user = await User.findOne({ email });
      if (user) {
        user.googleId = googleId;
        user.emailVerified = true;
        if (!user.picture && picture) user.picture = picture;
        await user.save();
      } else {
        user = await User.create({
          name,
          email,
          googleId,
          picture,
          emailVerified: true,
          provider: 'google',
        });
      }
    } else if (picture && user.picture !== picture) {
      user.picture = picture;
      await user.save();
    }

    const token = issueUserToken(user);
    return sendSuccess(
      res,
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          picture: user.picture || '',
          provider: user.provider,
        },
      },
      'Signed in with Google.'
    );
  } catch (err) {
    return next(err);
  }
}

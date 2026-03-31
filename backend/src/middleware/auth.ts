import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export interface AuthRequest extends Request {
  userId?: string;
}

export const auth = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ Auth Failed: No token provided');
      return res.status(401).json({ message: 'Authentication required' });
    }

    const token = authHeader.split(' ')[1];
    const decodedToken: any = jwt.verify(token, JWT_SECRET);
    req.userId = decodedToken.id;
    next();
  } catch (error: any) {
    console.log('❌ Auth Failed: Invalid token', error.message);
    res.status(401).json({ message: 'Invalid token' });
  }
};

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkeyforreconx';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    role: string;
  };
}

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  const apiKeyHeader = req.headers['x-api-key'];

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
      req.user = decoded;
      next();
      return;
    } catch (err) {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }
  }

  if (apiKeyHeader) {
    try {
      const user = await prisma.user.findUnique({
        where: { apiKey: apiKeyHeader as string },
      });
      if (user) {
        req.user = { userId: user.id, role: user.role };
        next();
        return;
      }
    } catch (err) {
      // ignore and fail later
    }
  }

  res.status(401).json({ error: 'Authentication required. Provide a valid Bearer token or X-API-Key' });
};

export const requireAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.role !== 'ADMIN') {
    res.status(403).json({ error: 'Access denied. Administrator privileges required.' });
    return;
  }
  next();
};

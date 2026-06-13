import { Router } from 'express';
import { register, login, getProfile, generateApiKey } from '../controllers/auth.controller';
import { createProject, getProjects, addDomain, verifyDomain, getDomains } from '../controllers/domain.controller';
import { triggerScan, getScanResults } from '../controllers/scan.controller';
import { exportReport, getNotifications, markNotificationsRead } from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Auth Endpoints
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/profile', authenticate as any, getProfile as any);
router.post('/auth/api-key', authenticate as any, generateApiKey as any);

// Projects & Domains
router.post('/projects', authenticate as any, createProject as any);
router.get('/projects', authenticate as any, getProjects as any);
router.post('/domains', authenticate as any, addDomain as any);
router.post('/domains/:id/verify', authenticate as any, verifyDomain as any);
router.get('/domains', authenticate as any, getDomains as any);

// Scan operations
router.post('/scans/trigger', authenticate as any, triggerScan as any);
router.get('/scans/results', authenticate as any, getScanResults as any);

// Reports & Notifications
router.get('/reports/export', authenticate as any, exportReport as any);
router.get('/notifications', authenticate as any, getNotifications as any);
router.post('/notifications/read', authenticate as any, markNotificationsRead as any);

export default router;

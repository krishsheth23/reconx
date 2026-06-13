import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import prisma from '../config/db';
import { generateCsvReport, generateJsonReport } from '../services/report.service';

export const exportReport = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { domainId, format } = req.query; // format: 'csv' or 'json'
    if (!domainId) {
      res.status(400).json({ error: 'Domain ID is required' });
      return;
    }

    const subdomains = await prisma.subdomain.findMany({
      where: { domainId: domainId as string },
      include: {
        ports: true,
        technologies: true,
        dnsRecords: true,
      },
    });

    const flatData = subdomains.map(sub => ({
      subdomain: sub.name,
      ipAddress: sub.ipAddress || 'N/A',
      statusCode: sub.statusCode || 'N/A',
      responseTimeMs: sub.responseTime || 'N/A',
      riskLevel: sub.riskLevel,
      openPorts: sub.ports.map(p => p.port).join('; '),
      technologies: sub.technologies.map(t => t.name).join('; '),
    }));

    if (format === 'csv') {
      const csv = generateCsvReport(flatData);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=reconx-report-${domainId}.csv`);
      res.status(200).send(csv);
    } else {
      const json = generateJsonReport(subdomains);
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename=reconx-report-${domainId}.json`);
      res.status(200).send(json);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getNotifications = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json(notifications);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const markNotificationsRead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

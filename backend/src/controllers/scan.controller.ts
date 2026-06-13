import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import prisma from '../config/db';
import { runFullScan } from '../services/scan.service';

export const triggerScan = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { domainId } = req.body;
    if (!domainId) {
      res.status(400).json({ error: 'Domain ID is required' });
      return;
    }

    const domain = await prisma.domain.findUnique({
      where: { id: domainId },
    });

    if (!domain) {
      res.status(404).json({ error: 'Domain not found' });
      return;
    }

    if (!domain.isVerified) {
      res.status(400).json({ error: 'Cannot scan an unverified domain. Please verify ownership first.' });
      return;
    }

    // Create a new scan history entry
    const scanResult = await prisma.scanResult.create({
      data: {
        domainId: domain.id,
        status: 'PENDING',
      },
    });

    // Run as background process (simulating queue without locking Redis requirement)
    runFullScan(domain.id, scanResult.id).catch(() => {});

    res.status(202).json({
      message: 'Scan triggered successfully in background',
      scanResultId: scanResult.id,
      status: 'PENDING',
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getScanResults = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { domainId } = req.query;
    const results = await prisma.scanResult.findMany({
      where: {
        domainId: domainId ? (domainId as string) : undefined,
      },
      orderBy: { startedAt: 'desc' },
    });
    res.json(results);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

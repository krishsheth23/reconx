import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import prisma from '../config/db';
import { generateVerificationToken, verifyDnsTxt, verifyHttpChallenge } from '../services/verification.service';

// Projects
export const createProject = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, description } = req.body;
    const userId = req.user?.userId;

    if (!name) {
      res.status(400).json({ error: 'Project name is required' });
      return;
    }

    const project = await prisma.project.create({
      data: { name, description, userId: userId! }
    });

    res.status(201).json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getProjects = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const projects = await prisma.project.findMany({
      where: { userId },
      include: { _count: { select: { domains: true } } }
    });
    res.json(projects);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Domains
export const addDomain = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, projectId, environment } = req.body;
    if (!name || !projectId) {
      res.status(400).json({ error: 'Domain name and projectId are required' });
      return;
    }

    const verificationToken = generateVerificationToken(name);

    const domain = await prisma.domain.create({
      data: {
        name,
        projectId,
        environment: environment || 'Production',
        verificationToken,
        isVerified: false
      }
    });

    res.status(201).json(domain);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const verifyDomain = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { method } = req.body; // 'DNS_TXT' or 'HTTP_FILE'

    const domain = await prisma.domain.findUnique({ where: { id: id as string } });
    if (!domain) {
      res.status(404).json({ error: 'Domain not found' });
      return;
    }

    let isVerified = false;
    if (method === 'HTTP_FILE') {
      isVerified = await verifyHttpChallenge(domain.name, domain.verificationToken);
    } else {
      isVerified = await verifyDnsTxt(domain.name, domain.verificationToken);
    }

    if (isVerified) {
      const updated = await prisma.domain.update({
        where: { id: id as string },
        data: { isVerified: true, verificationMethod: method === 'HTTP_FILE' ? 'HTTP_FILE' : 'DNS_TXT' }
      });
      res.json({ success: true, message: 'Domain ownership verified successfully', domain: updated });
    } else {
      res.status(400).json({ success: false, error: 'Verification failed. Challenge values could not be found or matched.' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getDomains = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { projectId } = req.query;

    const domains = await prisma.domain.findMany({
      where: {
        projectId: projectId ? (projectId as string) : undefined,
        project: { userId: userId! }
      },
      include: {
        subdomains: {
          include: {
            ports: true,
            technologies: true
          }
        }
      }
    });

    res.json(domains);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

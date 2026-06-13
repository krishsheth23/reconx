import prisma from '../config/db';
import { runSubdomainDiscovery } from './subdomain.service';
import { fetchDnsRecords } from './dns.service';
import { detectTechnologies } from './tech.service';
import { scanPorts } from './port.service';

export const runFullScan = async (domainId: string, scanResultId: string): Promise<void> => {
  try {
    // 1. Update status to RUNNING
    await prisma.scanResult.update({
      where: { id: scanResultId },
      data: { status: 'RUNNING' },
    });

    const domain = await prisma.domain.findUnique({
      where: { id: domainId },
    });

    if (!domain || !domain.isVerified) {
      throw new Error('Target domain is not verified or does not exist');
    }

    const logs: string[] = ['Starting full asset discovery scan...'];
    let subdomainCount = 0;

    // 2. Discover subdomains
    logs.push('Executing subdomain discovery...');
    const subs = await runSubdomainDiscovery(domain.name);
    logs.push(`Discovered ${subs.length} active subdomains.`);

    for (const sub of subs) {
      // Create or update Subdomain
      const subdomainRecord = await prisma.subdomain.upsert({
        where: {
          domainId_name: {
            domainId: domain.id,
            name: sub.name,
          },
        },
        create: {
          name: sub.name,
          domainId: domain.id,
          ipAddress: sub.ip,
          responseTime: sub.time,
          riskLevel: sub.risk as any,
          lastSeen: new Date(),
        },
        update: {
          ipAddress: sub.ip,
          responseTime: sub.time,
          riskLevel: sub.risk as any,
          lastSeen: new Date(),
        },
      });
      subdomainCount++;

      // 3. Scan DNS Records
      logs.push(`Fetching DNS records for ${sub.name}...`);
      const dnsRecs = await fetchDnsRecords(sub.name);
      for (const rec of dnsRecs) {
        await prisma.dNSRecord.upsert({
          where: {
            subdomainId_type_value: {
              subdomainId: subdomainRecord.id,
              type: rec.type,
              value: rec.value,
            },
          },
          create: {
            subdomainId: subdomainRecord.id,
            type: rec.type,
            value: rec.value,
          },
          update: {},
        });
      }

      // 4. Tech Profiling
      logs.push(`Detecting technologies for ${sub.name}...`);
      const techs = await detectTechnologies(sub.name);
      for (const tech of techs) {
        await prisma.technology.upsert({
          where: {
            subdomainId_name: {
              subdomainId: subdomainRecord.id,
              name: tech.name,
            },
          },
          create: {
            subdomainId: subdomainRecord.id,
            name: tech.name,
            category: tech.category,
            version: tech.version,
          },
          update: {
            category: tech.category,
            version: tech.version,
          },
        });
      }

      // 5. Port Scanning (Only if we resolved an IP address)
      if (sub.ip) {
        logs.push(`Scanning open ports for IP ${sub.ip}...`);
        const openPorts = await scanPorts(sub.ip);
        for (const p of openPorts) {
          await prisma.portService.upsert({
            where: {
              subdomainId_port: {
                subdomainId: subdomainRecord.id,
                port: p.port,
              },
            },
            create: {
              subdomainId: subdomainRecord.id,
              port: p.port,
              protocol: p.protocol,
              serviceName: p.serviceName,
              riskLevel: p.riskLevel as any,
            },
            update: {
              protocol: p.protocol,
              serviceName: p.serviceName,
              riskLevel: p.riskLevel as any,
            },
          });
        }
      }
    }

    // 6. Complete scan
    logs.push('Scan completed successfully.');
    await prisma.scanResult.update({
      where: { id: scanResultId },
      data: {
        status: 'COMPLETED',
        endedAt: new Date(),
        summary: `Scan completed. Discovered ${subdomainCount} subdomains.`,
        logs: logs.join('\n'),
      },
    });

    // Create Notification
    const project = await prisma.project.findFirst({
      where: { domains: { some: { id: domainId } } },
    });
    if (project) {
      await prisma.notification.create({
        data: {
          userId: project.userId,
          title: 'Scan Completed',
          message: `The reconnaissance scan for ${domain.name} has finished. Discovered ${subdomainCount} assets.`,
          type: 'SUCCESS',
        },
      });
    }
  } catch (err: any) {
    await prisma.scanResult.update({
      where: { id: scanResultId },
      data: {
        status: 'FAILED',
        endedAt: new Date(),
        summary: 'Scan execution failed.',
        logs: err.message || JSON.stringify(err),
      },
    });
  }
};

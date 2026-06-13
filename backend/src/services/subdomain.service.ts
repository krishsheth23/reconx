import axios from 'axios';
import dns from 'dns';

export const resolveSubdomainStatus = (subdomain: string): Promise<{ ip: string | null; time: number; alive: boolean }> => {
  return new Promise((resolve) => {
    const start = Date.now();
    dns.resolve(subdomain, 'A', (err, addresses) => {
      const duration = Date.now() - start;
      if (err || !addresses || addresses.length === 0) {
        resolve({ ip: null, time: duration, alive: false });
      } else {
        resolve({ ip: addresses[0], time: duration, alive: true });
      }
    });
  });
};

export const fetchCrtShSubdomains = async (domain: string): Promise<string[]> => {
  try {
    const response = await axios.get(`https://crt.sh/?q=%.${domain}&output=json`, { timeout: 8000 });
    if (Array.isArray(response.data)) {
      const subdomains = new Set<string>();
      response.data.forEach((item: any) => {
        const nameValue = item.name_value;
        if (typeof nameValue === 'string') {
          nameValue.split('\n').forEach((sub: string) => {
            const cleanSub = sub.replace('*.', '').trim().toLowerCase();
            if (cleanSub.endsWith(domain) && cleanSub !== domain) {
              subdomains.add(cleanSub);
            }
          });
        }
      });
      return Array.from(subdomains);
    }
  } catch (error) {
    // Silently log and ignore
  }
  return [];
};

const COMMON_SUBDOMAINS = ['www', 'mail', 'api', 'dev', 'staging', 'prod', 'admin', 'vpn', 'blog', 'test', 'portal', 'secure', 'git', 'webmail', 'support', 'status', 'docs', 'app', 'internal'];

export const bruteForceSubdomains = async (domain: string): Promise<string[]> => {
  const discovered: string[] = [];
  const checks = COMMON_SUBDOMAINS.map(async (prefix) => {
    const target = `${prefix}.${domain}`;
    const res = await resolveSubdomainStatus(target);
    if (res.alive) {
      discovered.push(target);
    }
  });
  await Promise.all(checks);
  return discovered;
};

export const runSubdomainDiscovery = async (domain: string): Promise<{ name: string; ip: string | null; time: number; risk: string }[]> => {
  const passive = await fetchCrtShSubdomains(domain);
  const active = await bruteForceSubdomains(domain);
  const allSubdomains = Array.from(new Set([...passive, ...active]));
  
  const results: { name: string; ip: string | null; time: number; risk: string }[] = [];
  for (const sub of allSubdomains) {
    const status = await resolveSubdomainStatus(sub);
    if (status.alive) {
      let risk = 'NONE';
      if (sub.includes('admin') || sub.includes('vpn') || sub.includes('internal')) {
        risk = 'MEDIUM';
      }
      results.push({
        name: sub,
        ip: status.ip,
        time: status.time,
        risk
      });
    }
  }
  return results;
};

import axios from 'axios';

export interface TechDetails {
  name: string;
  category: string;
  version?: string;
}

export const detectTechnologies = async (subdomain: string): Promise<TechDetails[]> => {
  const detected: TechDetails[] = [];
  const protocols = ['https://', 'http://'];

  for (const protocol of protocols) {
    try {
      const url = `${protocol}${subdomain}`;
      const response = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 ReconX/1.0' },
        timeout: 5000,
        validateStatus: () => true, // resolve on any status
      });

      const headers = response.headers;
      const body = typeof response.data === 'string' ? response.data : '';

      // Check server header
      const server = headers['server'] ? String(headers['server']) : '';
      if (server) {
        detected.push({ name: server, category: 'Web-Server' });
      }

      // Check reverse proxies and CDNs
      if (headers['cf-ray'] || server.toLowerCase().includes('cloudflare')) {
        detected.push({ name: 'Cloudflare', category: 'CDN/Reverse-Proxy' });
      }
      if (headers['x-powered-by']) {
        detected.push({ name: String(headers['x-powered-by']), category: 'Backend-Framework' });
      }

      // CMS Check
      if (body.includes('/wp-content/') || body.includes('wp-includes')) {
        detected.push({ name: 'WordPress', category: 'CMS' });
      }

      // Frontend Frameworks Check
      if (body.includes('__NEXT_DATA__') || body.includes('/_next/')) {
        detected.push({ name: 'Next.js', category: 'Frontend-Framework' });
        detected.push({ name: 'React', category: 'Frontend-Library' });
      } else if (body.includes('ng-version') || body.includes('ng-app')) {
        detected.push({ name: 'Angular', category: 'Frontend-Framework' });
      } else if (body.includes('vue') || body.includes('Vue')) {
        detected.push({ name: 'Vue.js', category: 'Frontend-Framework' });
      }

      // If we found any protocol, stop checking the alternative
      if (detected.length > 0) {
        break;
      }
    } catch (error) {
      // Ignore connection error for this protocol
    }
  }

  // Fallback to Nginx / General detection if empty but we want standard structure
  if (detected.length === 0) {
    detected.push({ name: 'Web Server', category: 'Infrastructure' });
  }

  return detected;
};

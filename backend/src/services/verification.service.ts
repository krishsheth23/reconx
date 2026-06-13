import dns from 'dns';
import axios from 'axios';
import crypto from 'crypto';

export const generateVerificationToken = (domainName: string): string => {
  return crypto.createHash('sha256').update(`${domainName}-${Date.now()}-salt`).digest('hex');
};

export const verifyDnsTxt = (domain: string, token: string): Promise<boolean> => {
  return new Promise((resolve) => {
    dns.resolveTxt(`_reconx.${domain}`, (err, addresses) => {
      if (err) {
        // Fallback check root domain txt records just in case
        dns.resolveTxt(domain, (err2, addresses2) => {
          if (err2) {
            resolve(false);
            return;
          }
          const flat = addresses2.flat();
          const match = flat.some(record => record.includes(`reconx-verification=${token}`));
          resolve(match);
        });
        return;
      }
      const flat = addresses.flat();
      const match = flat.some(record => record.includes(`reconx-verification=${token}`));
      resolve(match);
    });
  });
};

export const verifyHttpChallenge = async (domain: string, token: string): Promise<boolean> => {
  try {
    const url = `http://${domain}/.well-known/reconx-challenge.txt`;
    const response = await axios.get(url, { timeout: 5000 });
    return response.data.trim() === token;
  } catch (error) {
    try {
      const secureUrl = `https://${domain}/.well-known/reconx-challenge.txt`;
      const response = await axios.get(secureUrl, { timeout: 5000 });
      return response.data.trim() === token;
    } catch (err) {
      return false;
    }
  }
};

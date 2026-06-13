import dns from 'dns';

export interface DNSRecordItem {
  type: string;
  value: string;
  ttl?: number;
}

const resolveRecord = (subdomain: string, type: 'A' | 'AAAA' | 'MX' | 'TXT' | 'NS' | 'CNAME'): Promise<DNSRecordItem[]> => {
  return new Promise((resolve) => {
    if (type === 'CNAME') {
      dns.resolveCname(subdomain, (err, addresses) => {
        if (err || !addresses) resolve([]);
        else resolve(addresses.map(addr => ({ type: 'CNAME', value: addr })));
      });
    } else if (type === 'A') {
      dns.resolve4(subdomain, (err, addresses) => {
        if (err || !addresses) resolve([]);
        else resolve(addresses.map(addr => ({ type: 'A', value: addr })));
      });
    } else if (type === 'AAAA') {
      dns.resolve6(subdomain, (err, addresses) => {
        if (err || !addresses) resolve([]);
        else resolve(addresses.map(addr => ({ type: 'AAAA', value: addr })));
      });
    } else if (type === 'MX') {
      dns.resolveMx(subdomain, (err, addresses) => {
        if (err || !addresses) resolve([]);
        else resolve(addresses.map(addr => ({ type: 'MX', value: `${addr.exchange} (Priority: ${addr.priority})` })));
      });
    } else if (type === 'NS') {
      dns.resolveNs(subdomain, (err, addresses) => {
        if (err || !addresses) resolve([]);
        else resolve(addresses.map(addr => ({ type: 'NS', value: addr })));
      });
    } else if (type === 'TXT') {
      dns.resolveTxt(subdomain, (err, addresses) => {
        if (err || !addresses) resolve([]);
        else resolve(addresses.flat().map(addr => ({ type: 'TXT', value: addr })));
      });
    } else {
      resolve([]);
    }
  });
};

export const fetchDnsRecords = async (subdomain: string): Promise<DNSRecordItem[]> => {
  const types: ('A' | 'AAAA' | 'MX' | 'TXT' | 'NS' | 'CNAME')[] = ['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME'];
  const promises = types.map(t => resolveRecord(subdomain, t));
  const results = await Promise.all(promises);
  return results.flat();
};

export const checkDnsMisconfigurations = (records: DNSRecordItem[]): string[] => {
  const warnings: string[] = [];
  const txtRecords = records.filter(r => r.type === 'TXT');
  
  const hasSpf = txtRecords.some(r => r.value.includes('v=spf1'));
  const hasDmarc = txtRecords.some(r => r.value.includes('v=DMARC1'));

  if (records.some(r => r.type === 'MX') && !hasSpf) {
    warnings.push('MX records configured but missing SPF anti-spoofing TXT record.');
  }
  if (records.some(r => r.type === 'MX') && !hasDmarc) {
    warnings.push('MX records configured but missing DMARC security policy TXT record.');
  }

  return warnings;
};

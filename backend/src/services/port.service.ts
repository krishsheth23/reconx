import net from 'net';

export interface DiscoveredPort {
  port: number;
  protocol: string;
  serviceName: string;
  version?: string;
  riskLevel: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

const COMMON_PORTS = [
  { port: 21, service: 'FTP', risk: 'HIGH' as const },
  { port: 22, service: 'SSH', risk: 'MEDIUM' as const },
  { port: 23, service: 'Telnet', risk: 'CRITICAL' as const },
  { port: 25, service: 'SMTP', risk: 'LOW' as const },
  { port: 53, service: 'DNS', risk: 'LOW' as const },
  { port: 80, service: 'HTTP', risk: 'NONE' as const },
  { port: 110, service: 'POP3', risk: 'LOW' as const },
  { port: 443, service: 'HTTPS', risk: 'NONE' as const },
  { port: 3306, service: 'MySQL', risk: 'HIGH' as const },
  { port: 5432, service: 'PostgreSQL', risk: 'HIGH' as const },
  { port: 8080, service: 'HTTP-Alt', risk: 'LOW' as const },
  { port: 8443, service: 'HTTPS-Alt', risk: 'LOW' as const },
];

const checkPort = (ip: string, port: number, timeout = 1500): Promise<boolean> => {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(timeout);

    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });

    socket.on('error', () => {
      socket.destroy();
      resolve(false);
    });

    socket.connect(port, ip);
  });
};

export const scanPorts = async (ip: string): Promise<DiscoveredPort[]> => {
  const openPorts: DiscoveredPort[] = [];
  const scanPromises = COMMON_PORTS.map(async (p) => {
    const isOpen = await checkPort(ip, p.port);
    if (isOpen) {
      openPorts.push({
        port: p.port,
        protocol: 'TCP',
        serviceName: p.service,
        riskLevel: p.risk,
      });
    }
  });

  await Promise.all(scanPromises);
  return openPorts;
};

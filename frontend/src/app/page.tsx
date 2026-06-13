'use client';

import React, { useState, useEffect } from 'react';
import { 
  Shield, Network, Globe, Plus, AlertTriangle, RefreshCw, CheckCircle2, 
  Terminal, Search, Download, Trash2, Cpu, Settings, Key, Layers
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import ReconGraph from '@/components/ReconGraph';

// Simulated default mock data to enable standalone execution out-of-the-box
const INITIAL_PROJECTS = [
  { id: 'proj-1', name: 'Corporate Infra', description: 'Internal and external web systems' },
];

const INITIAL_DOMAINS = [
  { 
    id: 'dom-1', 
    name: 'example.com', 
    projectId: 'proj-1', 
    isVerified: true, 
    verificationToken: 'rx_dfa90238a8e2bc91b64a6914f6b2', 
    environment: 'Production',
    subdomains: [
      { 
        id: 'sub-1', 
        name: 'api.example.com', 
        ipAddress: '93.184.216.34', 
        statusCode: 200, 
        responseTime: 120, 
        riskLevel: 'LOW',
        ports: [
          { port: 443, serviceName: 'HTTPS', riskLevel: 'NONE' },
          { port: 80, serviceName: 'HTTP', riskLevel: 'NONE' }
        ],
        technologies: [
          { name: 'Nginx', category: 'Web-Server' },
          { name: 'Next.js', category: 'Frontend-Framework' }
        ]
      },
      { 
        id: 'sub-2', 
        name: 'admin.example.com', 
        ipAddress: '93.184.216.35', 
        statusCode: 403, 
        responseTime: 180, 
        riskLevel: 'HIGH',
        ports: [
          { port: 22, serviceName: 'SSH', riskLevel: 'MEDIUM' },
          { port: 443, serviceName: 'HTTPS', riskLevel: 'NONE' },
          { port: 3306, serviceName: 'MySQL', riskLevel: 'HIGH' }
        ],
        technologies: [
          { name: 'Apache', category: 'Web-Server' },
          { name: 'PHP', category: 'Programming-Language' }
        ]
      },
      { 
        id: 'sub-3', 
        name: 'staging.example.com', 
        ipAddress: '93.184.216.36', 
        statusCode: 200, 
        responseTime: 150, 
        isVerified: true, 
        riskLevel: 'MEDIUM',
        ports: [
          { port: 8080, serviceName: 'HTTP-Alt', riskLevel: 'LOW' }
        ],
        technologies: [
          { name: 'WordPress', category: 'CMS' }
        ]
      }
    ]
  }
];

export default function DashboardPage() {
  // Authentication states
  const [apiKey, setApiKey] = useState('rx_4f8bc28d3ef71a48c903de092b3a1a74');

  // Hydration-safe live local time
  const [mounted, setMounted] = useState(false);
  const [timeString, setTimeString] = useState('');

  useEffect(() => {
    setMounted(true);
    setTimeString(new Date().toLocaleTimeString());
    const timer = setInterval(() => {
      setTimeString(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // App core states
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState('proj-1');
  const [domains, setDomains] = useState(INITIAL_DOMAINS);
  const [selectedDomainId, setSelectedDomainId] = useState('dom-1');
  
  // UI Interactive States
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newDomainName, setNewDomainName] = useState('');
  const [newDomainEnv, setNewDomainEnv] = useState('Production');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [scanStatus, setScanStatus] = useState<'IDLE' | 'PENDING' | 'RUNNING' | 'SUCCESS'>('IDLE');
  const [scanLogs, setScanLogs] = useState<string[]>([]);
  const [verifyModalDomain, setVerifyModalDomain] = useState<any | null>(null);

  // Trigger simulated scan runs
  const triggerScanSimulated = () => {
    const targetDomain = domains.find(d => d.id === selectedDomainId);
    if (!targetDomain) return;

    setScanStatus('PENDING');
    setScanLogs(['Initializing scanner module...', `Validating verification token for ${targetDomain.name}...`]);

    // Clear subdomains at start of scan to show active scanning and updates
    setDomains(prev => prev.map(dom => {
      if (dom.id === selectedDomainId) {
        return { ...dom, subdomains: [] };
      }
      return dom;
    }));
    
    setTimeout(() => {
      setScanStatus('RUNNING');
      setScanLogs(prev => [...prev, 'Verification matches. Starting DNS resolving...', `Querying crt.sh Certificate Transparency Logs for *.${targetDomain.name}...`]);
    }, 1500);

    setTimeout(() => {
      setScanLogs(prev => [
        ...prev, 
        `Discovered subdomains: api.${targetDomain.name}, admin.${targetDomain.name}, staging.${targetDomain.name}`, 
        'Detecting web headers & security banners...', 
        'Scanning open service ports...'
      ]);
    }, 3500);

    setTimeout(() => {
      setScanStatus('SUCCESS');
      setScanLogs(prev => [...prev, 'Scan completed. Discovered 3 active host endpoints.', 'Saved attack surface mapping data.']);
      
      // Populate discovered subdomains in state
      setDomains(prev => prev.map(dom => {
        if (dom.id === selectedDomainId) {
          return {
            ...dom,
            subdomains: [
              { 
                id: `sub-${Date.now()}-1`, 
                name: `api.${dom.name}`, 
                ipAddress: '93.184.216.34', 
                statusCode: 200, 
                responseTime: 120, 
                riskLevel: 'LOW',
                ports: [
                  { port: 443, serviceName: 'HTTPS', riskLevel: 'NONE' },
                  { port: 80, serviceName: 'HTTP', riskLevel: 'NONE' }
                ],
                technologies: [
                  { name: 'Nginx', category: 'Web-Server' },
                  { name: 'Next.js', category: 'Frontend-Framework' }
                ]
              },
              { 
                id: `sub-${Date.now()}-2`, 
                name: `admin.${dom.name}`, 
                ipAddress: '93.184.216.35', 
                statusCode: 403, 
                responseTime: 180, 
                riskLevel: 'HIGH',
                ports: [
                  { port: 22, serviceName: 'SSH', riskLevel: 'MEDIUM' },
                  { port: 443, serviceName: 'HTTPS', riskLevel: 'NONE' },
                  { port: 3306, serviceName: 'MySQL', riskLevel: 'HIGH' }
                ],
                technologies: [
                  { name: 'Apache', category: 'Web-Server' },
                  { name: 'PHP', category: 'Programming-Language' }
                ]
              },
              { 
                id: `sub-${Date.now()}-3`, 
                name: `staging.${dom.name}`, 
                ipAddress: '93.184.216.36', 
                statusCode: 200, 
                responseTime: 150, 
                riskLevel: 'MEDIUM',
                ports: [
                  { port: 8080, serviceName: 'HTTP-Alt', riskLevel: 'LOW' }
                ],
                technologies: [
                  { name: 'WordPress', category: 'CMS' }
                ]
              }
            ]
          };
        }
        return dom;
      }));
    }, 5500);
  };

  // Create Project handler
  const handleCreateProject = () => {
    if (!newProjectName.trim()) return;
    const newProj = {
      id: `proj-${Date.now()}`,
      name: newProjectName,
      description: newProjectDesc
    };
    setProjects([...projects, newProj]);
    setSelectedProjectId(newProj.id);
    setNewProjectName('');
    setNewProjectDesc('');
  };

  // Add target domain
  const handleAddDomain = () => {
    if (!newDomainName.trim()) return;
    const newDom = {
      id: `dom-${Date.now()}`,
      name: newDomainName,
      projectId: selectedProjectId,
      isVerified: false,
      verificationToken: `rx_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`,
      environment: newDomainEnv,
      subdomains: []
    };
    setDomains([...domains, newDom]);
    setSelectedDomainId(newDom.id);
    setNewDomainName('');
  };

  // Simulate domain verification
  const handleVerifyDomain = (domainId: string) => {
    setDomains(domains.map(dom => {
      if (dom.id === domainId) {
        return { ...dom, isVerified: true, subdomains: [] };
      }
      return dom;
    }));
    setVerifyModalDomain(null);
  };

  // Export report
  const downloadReport = (format: 'csv' | 'json') => {
    const currentDomain = domains.find(d => d.id === selectedDomainId);
    if (!currentDomain) return;

    let content = '';
    let mimeType = '';
    let filename = `reconx-report-${currentDomain.name}`;

    if (format === 'json') {
      content = JSON.stringify(currentDomain, null, 2);
      mimeType = 'application/json';
      filename += '.json';
    } else {
      const headers = ['Subdomain', 'IP Address', 'Status Code', 'Response Time', 'Risk Level'];
      const rows = currentDomain.subdomains.map(sub => 
        [sub.name, sub.ipAddress || 'N/A', sub.statusCode || 'N/A', sub.responseTime || 'N/A', sub.riskLevel].join(',')
      );
      content = [headers.join(','), ...rows].join('\n');
      mimeType = 'text/csv';
      filename += '.csv';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Filter list
  const currentDomain = domains.find(d => d.id === selectedDomainId) || domains[0];
  const filteredSubdomains = currentDomain?.subdomains.filter(sub => {
    const matchesSearch = sub.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (sub.ipAddress || '').includes(searchQuery);
    const matchesRisk = filterRisk === 'ALL' || sub.riskLevel === filterRisk;
    return matchesSearch && matchesRisk;
  }) || [];

  // Recharts metric generation
  const chartData = [
    { name: 'www', latency: 80, ports: 2 },
    { name: 'api', latency: 120, ports: 2 },
    { name: 'admin', latency: 180, ports: 3 },
    { name: 'staging', latency: 150, ports: 1 },
  ];



  return (
    <main className="min-h-screen bg-[#080b10] text-slate-100 flex flex-col font-sans">
      {/* Top Banner Navigation */}
      <header className="border-b border-slate-800 bg-[#0c121d]/90 sticky top-0 z-50 backdrop-blur-md px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-cyan-500/10 flex items-center justify-center border border-cyan-500/40">
            <Shield className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-mono tracking-wider flex items-center gap-2">
              RECON<span className="text-cyan-400">X</span>
              <span className="text-[10px] font-semibold bg-red-500/15 text-red-400 border border-red-500/30 px-2 py-0.5 rounded">SOC</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-900/60 px-3 py-1.5 border border-slate-850 rounded">
            <Key className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono text-slate-400">{apiKey.substring(0, 10)}...</span>
            <button 
              onClick={() => setApiKey(`rx_${Math.random().toString(36).substring(2, 15)}`)}
              title="Roll Key"
              className="text-slate-500 hover:text-cyan-400 ml-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>


        </div>
      </header>

      {/* Main Layout Workspace */}
      <div className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
        
        {/* Left Side: Scope & Targets */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Project Manager Panel */}
          <div className="cyber-panel p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-400" /> Projects
              </h2>
            </div>
            
            <select 
              value={selectedProjectId}
              onChange={e => setSelectedProjectId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 mb-4"
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <div className="space-y-2 border-t border-slate-800 pt-3">
              <input 
                type="text" 
                placeholder="New project name..."
                value={newProjectName}
                onChange={e => setNewProjectName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-750 rounded px-2.5 py-1 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
              />
              <button 
                onClick={handleCreateProject}
                className="w-full py-1 bg-slate-800 border border-slate-700 hover:border-cyan-500 hover:text-cyan-400 text-slate-300 font-semibold font-mono text-[11px] rounded transition-all"
              >
                + Add Project
              </button>
            </div>
          </div>

          {/* Domain Scope Targets */}
          <div className="cyber-panel p-4">
            <h2 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1.5 mb-3">
              <Globe className="w-4 h-4 text-cyan-400" /> Scoping Domains
            </h2>

            <div className="space-y-2 max-h-[220px] overflow-y-auto mb-4 pr-1">
              {domains.filter(d => d.projectId === selectedProjectId).map(dom => (
                <div 
                  key={dom.id}
                  onClick={() => setSelectedDomainId(dom.id)}
                  className={`p-2.5 rounded border cursor-pointer transition-all flex justify-between items-center ${
                    selectedDomainId === dom.id 
                      ? 'bg-cyan-500/10 border-cyan-500/60' 
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="font-mono text-xs font-semibold text-slate-200">{dom.name}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{dom.environment}</div>
                  </div>
                  {dom.isVerified ? (
                    <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded">Verified</span>
                  ) : (
                    <button 
                      onClick={(e) => { e.stopPropagation(); setVerifyModalDomain(dom); }}
                      className="text-[9px] font-mono bg-amber-500/20 text-amber-400 border border-amber-500/40 px-1.5 py-0.5 rounded hover:bg-amber-500 hover:text-slate-950 transition-all"
                    >
                      Verify
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-slate-800 pt-3">
              <input 
                type="text" 
                placeholder="apex-domain.com"
                value={newDomainName}
                onChange={e => setNewDomainName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-750 rounded px-2.5 py-1 text-xs text-slate-200 placeholder-slate-600 focus:outline-none"
              />
              <select
                value={newDomainEnv}
                onChange={e => setNewDomainEnv(e.target.value)}
                className="w-full bg-slate-900 border border-slate-750 rounded px-2.5 py-1 text-xs text-slate-400"
              >
                <option value="Production">Production</option>
                <option value="Staging">Staging</option>
                <option value="Development">Development</option>
              </select>
              <button 
                onClick={handleAddDomain}
                className="w-full py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 font-semibold font-mono text-[11px] rounded transition-all"
              >
                + Register Domain
              </button>
            </div>
          </div>

          {/* Active Scan Console Log */}
          {scanStatus !== 'IDLE' && (
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-[10px]">
              <div className="flex justify-between items-center mb-1 text-slate-500 border-b border-slate-900 pb-1">
                <span>Scan Console Output</span>
                {scanStatus === 'RUNNING' && <RefreshCw className="w-3 h-3 text-cyan-400 animate-spin" />}
              </div>
              <div className="max-h-[140px] overflow-y-auto space-y-1 text-slate-300">
                {scanLogs.map((log, i) => (
                  <div key={i} className="flex gap-1.5">
                    <span className="text-cyan-500">&gt;</span>
                    <span>{log}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Side: Dashboard Core Views */}
        <div className="lg:col-span-9 space-y-6">

          {/* Target Metric Dashboard Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="cyber-panel p-4 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Apex Scope</span>
                <div className="text-2xl font-bold font-mono text-slate-200 mt-1">{domains.length}</div>
              </div>
              <Globe className="w-8 h-8 text-cyan-500/25" />
            </div>

            <div className="cyber-panel p-4 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Subdomains Discovered</span>
                <div className="text-2xl font-bold font-mono text-slate-200 mt-1">
                  {currentDomain?.subdomains.length || 0}
                </div>
              </div>
              <Network className="w-8 h-8 text-indigo-500/25" />
            </div>

            <div className="cyber-panel p-4 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Active Port Listeners</span>
                <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
                  {currentDomain?.subdomains.reduce((acc, s) => acc + (s.ports?.length || 0), 0) || 0}
                </div>
              </div>
              <Cpu className="w-8 h-8 text-emerald-500/25" />
            </div>

            <div className="cyber-panel p-4 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Medium/High Risks</span>
                <div className="text-2xl font-bold font-mono text-rose-400 mt-1">
                  {currentDomain?.subdomains.filter(s => s.riskLevel === 'HIGH' || s.riskLevel === 'MEDIUM').length || 0}
                </div>
              </div>
              <AlertTriangle className="w-8 h-8 text-rose-500/25" />
            </div>
          </div>

          {/* Controls Bar */}
          <div className="cyber-panel p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative flex-grow md:flex-grow-0">
                <Search className="w-4 h-4 text-slate-500 absolute left-2.5 top-2.5" />
                <input 
                  type="text" 
                  placeholder="Filter by subdomain, IP..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="bg-slate-900 border border-slate-700 focus:border-cyan-500 focus:outline-none rounded pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-550 w-full md:w-[220px]"
                />
              </div>

              <select
                value={filterRisk}
                onChange={e => setFilterRisk(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-xs text-slate-400"
              >
                <option value="ALL">All Risk Levels</option>
                <option value="HIGH">High Risk</option>
                <option value="MEDIUM">Medium Risk</option>
                <option value="LOW">Low Risk</option>
                <option value="NONE">No Risk</option>
              </select>
            </div>

            <div className="flex gap-2 w-full md:w-auto justify-end">
              <button 
                onClick={triggerScanSimulated}
                disabled={currentDomain && !currentDomain.isVerified}
                className={`flex items-center gap-1 px-3 py-1.5 rounded font-semibold font-mono text-xs transition-all ${
                  currentDomain && !currentDomain.isVerified
                    ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                    : 'cyber-btn'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" /> Scan Target
              </button>

              <button 
                onClick={() => downloadReport('csv')}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 border border-slate-700 hover:border-cyan-500 hover:text-cyan-400 rounded font-semibold font-mono text-xs transition-all"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>

              <button 
                onClick={() => downloadReport('json')}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 border border-slate-700 hover:border-cyan-500 hover:text-cyan-400 rounded font-semibold font-mono text-xs transition-all"
              >
                <Download className="w-3.5 h-3.5" /> Export JSON
              </button>
            </div>
          </div>

          {/* Interactive Graph Visualizer */}
          {currentDomain && <ReconGraph data={currentDomain} />}

          {/* Assets Discovery Datatable */}
          <div className="cyber-panel p-4">
            <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase mb-3">Discovered Asset Inventory</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono">
                    <th className="py-2.5">Subdomain Target</th>
                    <th className="py-2.5">IP Address</th>
                    <th className="py-2.5">Status Code</th>
                    <th className="py-2.5">Response Time</th>
                    <th className="py-2.5">Risk Level</th>
                    <th className="py-2.5">Technologies</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {filteredSubdomains.map(sub => (
                    <tr key={sub.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 font-mono font-semibold text-slate-200">{sub.name}</td>
                      <td className="py-3 font-mono text-slate-400">{sub.ipAddress || 'Unresolved'}</td>
                      <td className="py-3 font-mono">
                        {sub.statusCode ? (
                          <span className={`px-1.5 py-0.5 rounded font-mono ${
                            sub.statusCode < 300 ? 'text-emerald-400 bg-emerald-550/10' : 'text-amber-400 bg-amber-550/10'
                          }`}>{sub.statusCode}</span>
                        ) : 'N/A'}
                      </td>
                      <td className="py-3 font-mono text-slate-400">{sub.responseTime ? `${sub.responseTime}ms` : 'N/A'}</td>
                      <td className="py-3">
                        <span className={`risk-badge risk-${sub.riskLevel.toLowerCase()}`}>
                          {sub.riskLevel}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1">
                          {sub.technologies.map((t, idx) => (
                            <span key={idx} className="bg-slate-900 border border-slate-700 px-1 rounded text-[10px] text-cyan-400">{t.name}</span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredSubdomains.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500 font-mono">No discovered subdomains found. Click &quot;Scan Target&quot; to begin asset discovery.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Metrics Latency Analytics Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="cyber-panel p-4">
              <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase mb-3">Endpoint Latency Profile (ms)</h3>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#0c121d', borderColor: '#1e293b' }} />
                    <Area type="monotone" dataKey="latency" stroke="#06b6d4" fillOpacity={1} fill="url(#colorLatency)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="cyber-panel p-4">
              <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase mb-3">Exposed Services Count</h3>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#0c121d', borderColor: '#1e293b' }} />
                    <Bar dataKey="ports" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Verification TXT Challenge Modal */}
      {verifyModalDomain && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#0c121d] border border-slate-700 rounded-lg p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-amber-500"></div>
            
            <h3 className="text-sm font-bold font-mono text-slate-200 mb-2">Verify Domain Ownership</h3>
            <p className="text-xs text-slate-400 mb-4">Before ReconX can launch active scanners against <span className="font-mono text-cyan-400 font-semibold">{verifyModalDomain.name}</span>, you must publish the following DNS TXT token to prevent unauthorized scans.</p>

            <div className="space-y-4 mb-6">
              <div>
                <span className="block text-[10px] font-mono text-slate-500 mb-1">Host/Name</span>
                <div className="bg-slate-900 border border-slate-850 px-3 py-1.5 rounded text-xs font-mono text-slate-200 flex justify-between select-all">
                  <span>_reconx.{verifyModalDomain.name}</span>
                </div>
              </div>

              <div>
                <span className="block text-[10px] font-mono text-slate-500 mb-1">Record Type</span>
                <div className="bg-slate-900 border border-slate-850 px-3 py-1.5 rounded text-xs font-mono text-slate-200">
                  <span>TXT</span>
                </div>
              </div>

              <div>
                <span className="block text-[10px] font-mono text-slate-500 mb-1">Value/Token</span>
                <div className="bg-slate-900 border border-slate-850 px-3 py-1.5 rounded text-xs font-mono text-slate-200 select-all">
                  <span>reconx-verification={verifyModalDomain.verificationToken}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end text-xs">
              <button 
                onClick={() => setVerifyModalDomain(null)}
                className="px-4 py-1.5 bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-250 rounded font-mono"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleVerifyDomain(verifyModalDomain.id)}
                className="px-4 py-1.5 bg-emerald-500 text-slate-950 font-bold font-mono rounded hover:bg-emerald-400 transition-all"
              >
                Verify Challenge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer System Status bar */}
      <footer className="border-t border-slate-800 bg-[#0c121d] px-6 py-2 flex justify-between items-center text-[10px] font-mono text-slate-500">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>ReconX Scan Core Engine Online</span>
        </div>
        <div>
          <span>Local Time: {mounted ? timeString : ''}</span>
        </div>
      </footer>
    </main>
  );
}

'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Network, Server, Globe, Cpu, AlertTriangle } from 'lucide-react';

interface Node {
  id: string;
  label: string;
  type: 'root' | 'subdomain' | 'ip' | 'service';
  x: number;
  y: number;
  radius: number;
  color: string;
}

interface Edge {
  from: string;
  to: string;
}

interface ReconGraphProps {
  data: {
    name: string;
    subdomains: Array<{
      name: string;
      ipAddress?: string | null;
      ports?: Array<{ port: number; serviceName?: string | null }>;
    }>;
  };
}

export default function ReconGraph({ data }: ReconGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [isPanning, setIsPanning] = useState(false);

  useEffect(() => {
    if (!data) return;

    // Generate graph nodes and links using structured layout
    const newNodes: Node[] = [];
    const newEdges: Edge[] = [];
    const width = 800;
    const height = 550;

    // 1. Root apex domain node
    const rootId = 'root';
    newNodes.push({
      id: rootId,
      label: data.name,
      type: 'root',
      x: width / 2,
      y: height / 2,
      radius: 25,
      color: '#06b6d4', // Cyan
    });

    const subdomains = data.subdomains || [];
    const angleStep = (2 * Math.PI) / Math.max(subdomains.length, 1);

    subdomains.forEach((sub, index) => {
      const subId = `sub-${index}`;
      const angle = index * angleStep;
      const distance = 160;

      // 2. Subdomain nodes
      const subX = width / 2 + Math.cos(angle) * distance;
      const subY = height / 2 + Math.sin(angle) * distance;

      newNodes.push({
        id: subId,
        label: sub.name,
        type: 'subdomain',
        x: subX,
        y: subY,
        radius: 15,
        color: '#6366f1', // Indigo
      });

      newEdges.push({ from: rootId, to: subId });

      // 3. IP address nodes
      if (sub.ipAddress) {
        const ipId = `ip-${index}`;
        const ipX = subX + Math.cos(angle) * 70;
        const ipY = subY + Math.sin(angle) * 70;

        newNodes.push({
          id: ipId,
          label: sub.ipAddress,
          type: 'ip',
          x: ipX,
          y: ipY,
          radius: 12,
          color: '#10b981', // Emerald
        });

        newEdges.push({ from: subId, to: ipId });

        // 4. Ports/Service nodes
        const ports = sub.ports || [];
        ports.forEach((port, pIndex) => {
          const portId = `port-${index}-${pIndex}`;
          const offsetAngle = angle + (pIndex + 1) * 0.4 - (ports.length * 0.2);
          const portX = ipX + Math.cos(offsetAngle) * 55;
          const portY = ipY + Math.sin(offsetAngle) * 55;

          newNodes.push({
            id: portId,
            label: `${port.port}/${port.serviceName || 'unknown'}`,
            type: 'service',
            x: portX,
            y: portY,
            radius: 8,
            color: '#f59e0b', // Amber
          });

          newEdges.push({ from: ipId, to: portId });
        });
      }
    });

    setNodes(newNodes);
    setEdges(newEdges);
    setTransform({ x: 0, y: 0, scale: 1 });
  }, [data]);

  // Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    // Apply pan/zoom transformations
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.scale, transform.scale);

    // Draw links/edges
    edges.forEach((edge) => {
      const fromNode = nodes.find((n) => n.id === edge.from);
      const toNode = nodes.find((n) => n.id === edge.to);

      if (fromNode && toNode) {
        ctx.beginPath();
        ctx.moveTo(fromNode.x, fromNode.y);
        ctx.lineTo(toNode.x, toNode.y);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });

    // Draw nodes
    nodes.forEach((node) => {
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, 2 * Math.PI);
      ctx.fillStyle = node.color;
      ctx.fill();

      // Glow effect if selected
      if (selectedNode?.id === node.id) {
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 15;
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      } else {
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#080b10';
        ctx.stroke();
      }

      // Draw node text labels
      ctx.fillStyle = '#f1f5f9';
      ctx.font = '10px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText(node.label, node.x, node.y - node.radius - 4);
    });

    ctx.restore();
  }, [nodes, edges, transform, selectedNode]);

  // Interaction handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    // Check hit test on nodes (reversing the transformation)
    const clickX = (clientX - transform.x) / transform.scale;
    const clickY = (clientY - transform.y) / transform.scale;

    const hit = nodes.find((node) => {
      const dist = Math.hypot(node.x - clickX, node.y - clickY);
      return dist <= node.radius + 5;
    });

    if (hit) {
      setSelectedNode(hit);
    } else {
      setSelectedNode(null);
      setDragStart({ x: e.clientX, y: e.clientY });
      setIsPanning(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isPanning || !dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setTransform((prev) => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDragStart(null);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const zoomFactor = 1.05;
    setTransform((prev) => {
      const nextScale = e.deltaY < 0 ? prev.scale * zoomFactor : prev.scale / zoomFactor;
      return {
        ...prev,
        scale: Math.max(0.3, Math.min(nextScale, 3)),
      };
    });
  };

  const resetView = () => {
    setTransform({ x: 0, y: 0, scale: 1 });
    setSelectedNode(null);
  };

  return (
    <div className="relative border border-slate-800 bg-slate-950/40 rounded-lg p-2 overflow-hidden h-[600px] flex flex-col justify-between">
      {/* Topology Title & Toolbar */}
      <div className="flex justify-between items-center z-10 p-2 border-b border-slate-800 bg-slate-950/80">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-cyan-400" />
          <h3 className="font-mono text-sm font-semibold tracking-wide text-slate-300">Attack Surface Topology Graph</h3>
        </div>
        <button 
          onClick={resetView}
          className="px-2 py-1 text-xs bg-slate-900 border border-slate-700 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 rounded transition-all"
        >
          Reset View
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={800}
        height={480}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className="cursor-grab active:cursor-grabbing flex-grow"
      />

      {/* Selected Node Inspector */}
      {selectedNode && (
        <div className="absolute bottom-4 left-4 right-4 bg-slate-900/95 border border-cyan-500/30 rounded p-3 text-xs flex justify-between items-center backdrop-blur shadow-lg">
          <div className="flex items-center gap-3">
            {selectedNode.type === 'root' && <Globe className="w-5 h-5 text-cyan-400" />}
            {selectedNode.type === 'subdomain' && <Server className="w-5 h-5 text-indigo-400" />}
            {selectedNode.type === 'ip' && <Cpu className="w-5 h-5 text-emerald-400" />}
            {selectedNode.type === 'service' && <AlertTriangle className="w-5 h-5 text-amber-400" />}
            <div>
              <div className="text-slate-400 uppercase font-mono text-[9px]">{selectedNode.type}</div>
              <div className="font-bold font-mono text-slate-200">{selectedNode.label}</div>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 font-mono">
            {selectedNode.type === 'root' && 'Verified Apex Domain Target'}
            {selectedNode.type === 'subdomain' && 'Discovered sub-asset'}
            {selectedNode.type === 'ip' && 'Resolved network host address'}
            {selectedNode.type === 'service' && 'Exposed application listener port'}
          </div>
        </div>
      )}
    </div>
  );
}

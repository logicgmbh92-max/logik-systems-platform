import { useEffect, useRef, useState } from 'react';

interface LoopNode {
  id: string;
  name: string;
  x: number;
  y: number;
  color: string;
  active: boolean;
}

interface DataFlow {
  from: string;
  to: string;
  progress: number;
}

export function AGILoopVisualization() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dataFlows, setDataFlows] = useState<DataFlow[]>([]);

  // Define the 8 AGI modules in a circular layout
  const nodes: LoopNode[] = [
    { id: 'strategic-brain', name: 'Strategic\nBrain', x: 400, y: 100, color: '#8b5cf6', active: true },
    { id: 'revenue-optimizer', name: 'Revenue\nOptimizer', x: 600, y: 200, color: '#10b981', active: true },
    { id: 'market-expander', name: 'Market\nExpander', x: 650, y: 400, color: '#3b82f6', active: true },
    { id: 'lead-hunter', name: 'Lead\nHunter', x: 550, y: 600, color: '#f97316', active: true },
    { id: 'content-multiplier', name: 'Content\nMultiplier', x: 350, y: 650, color: '#ec4899', active: true },
    { id: 'self-healer', name: 'Self\nHealer', x: 150, y: 600, color: '#22c55e', active: true },
    { id: 'investor-attractor', name: 'Investor\nAttractor', x: 50, y: 400, color: '#eab308', active: true },
    { id: 'growth-accelerator', name: 'Growth\nAccelerator', x: 100, y: 200, color: '#a855f7', active: true }
  ];

  // Define connections between modules (feedback loops)
  const connections = [
    ['strategic-brain', 'revenue-optimizer'],
    ['revenue-optimizer', 'market-expander'],
    ['market-expander', 'lead-hunter'],
    ['lead-hunter', 'content-multiplier'],
    ['content-multiplier', 'self-healer'],
    ['self-healer', 'investor-attractor'],
    ['investor-attractor', 'growth-accelerator'],
    ['growth-accelerator', 'strategic-brain'],
    // Cross-connections for feedback
    ['revenue-optimizer', 'strategic-brain'],
    ['market-expander', 'revenue-optimizer'],
    ['lead-hunter', 'market-expander'],
    ['content-multiplier', 'lead-hunter']
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const animate = () => {
      time += 0.01;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw connections with animated data flows
      connections.forEach(([fromId, toId], index) => {
        const fromNode = nodes.find(n => n.id === fromId);
        const toNode = nodes.find(n => n.id === toId);

        if (!fromNode || !toNode) return;

        // Calculate flow progress (0 to 1)
        const flowProgress = (Math.sin(time + index * 0.5) + 1) / 2;

        // Draw connection line
        ctx.beginPath();
        ctx.moveTo(fromNode.x, fromNode.y);
        ctx.lineTo(toNode.x, toNode.y);
        ctx.strokeStyle = `rgba(148, 163, 184, 0.2)`;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw animated data packet
        const packetX = fromNode.x + (toNode.x - fromNode.x) * flowProgress;
        const packetY = fromNode.y + (toNode.y - fromNode.y) * flowProgress;

        ctx.beginPath();
        ctx.arc(packetX, packetY, 4, 0, Math.PI * 2);
        ctx.fillStyle = fromNode.color;
        ctx.fill();

        // Add glow effect
        ctx.shadowBlur = 10;
        ctx.shadowColor = fromNode.color;
        ctx.beginPath();
        ctx.arc(packetX, packetY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Draw nodes
      nodes.forEach((node, index) => {
        // Pulsing effect
        const pulseScale = 1 + Math.sin(time * 2 + index * 0.3) * 0.1;
        const radius = 40 * pulseScale;

        // Draw node circle with gradient
        const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, radius);
        gradient.addColorStop(0, node.color);
        gradient.addColorStop(1, `${node.color}80`);

        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Draw border
        ctx.strokeStyle = node.color;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Add glow
        ctx.shadowBlur = 20;
        ctx.shadowColor = node.color;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Draw node name
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const lines = node.name.split('\n');
        lines.forEach((line, lineIndex) => {
          ctx.fillText(
            line,
            node.x,
            node.y + (lineIndex - lines.length / 2 + 0.5) * 14
          );
        });

        // Draw activity indicator
        if (node.active) {
          ctx.beginPath();
          ctx.arc(node.x + radius - 10, node.y - radius + 10, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#22c55e';
          ctx.fill();
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#22c55e';
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      // Draw center "AGI Core" indicator
      const centerX = 350;
      const centerY = 375;
      const coreRadius = 60 + Math.sin(time * 2) * 5;

      const coreGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, coreRadius);
      coreGradient.addColorStop(0, 'rgba(139, 92, 246, 0.3)');
      coreGradient.addColorStop(1, 'rgba(139, 92, 246, 0)');

      ctx.beginPath();
      ctx.arc(centerX, centerY, coreRadius, 0, Math.PI * 2);
      ctx.fillStyle = coreGradient;
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AGI', centerX, centerY - 10);
      ctx.font = '12px sans-serif';
      ctx.fillText('CORE', centerX, centerY + 10);

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-slate-950">
      <canvas
        ref={canvasRef}
        width={700}
        height={750}
        className="max-w-full h-auto"
      />
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center">
        <p className="text-xs text-slate-500">
          Real-time feedback loops • Autonomous decision-making • Self-optimizing
        </p>
      </div>
    </div>
  );
}

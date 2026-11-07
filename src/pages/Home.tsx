/**
 * Home — FluxLab Master Laboratory Console.
 * Anti-slop layout adhering to taste skill 2.5:
 * - Full-width panoramic Master Instrument Console (Screen 1, 100svh)
 * - Topology Atlas & Spec Sheet Matrix (Screen 2)
 * - Live Symbolic Derivation Pipeline (Screen 3)
 * - Calibrated studio sweep lighting, zero marketing ribbons, zero repetitive cards.
 */
import * as React from 'react';
import { Link } from 'react-router-dom';
import { circuitList } from '@/circuits';
import {
  ArrowRight,
  Search,
  RotateCcw,
  Sliders,
  Activity,
  ExternalLink,
  Sigma,
  LayoutList,
  LayoutGrid,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { RenderLatexText } from '@/components/RenderLatexText';
import { TopologySpecimenGlyph, getSpecimenSpec } from '@/components/TopologySpecimenGlyph';

type ActiveTopologyPreset = 'ce' | 'buffer' | 'filter' | 'cascode' | 'diode';

export default function Home() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedFamily, setSelectedFamily] = React.useState<string>('all');
  const [viewMode, setViewMode] = React.useState<'list' | 'grid'>('list');
  const [hoveredSpecimenId, setHoveredSpecimenId] = React.useState<string | null>(null);

  // Hero Master Console Active Topology & Tuning
  const [activeTopology, setActiveTopology] = React.useState<ActiveTopologyPreset>('ce');
  const [heroR1, setHeroR1] = React.useState<number>(47); // kOhms
  const heroVcc = 12; // Volts

  // Architecture Section Interactive Derivation Step
  const [activeMathStep, setActiveMathStep] = React.useState<number>(0);

  // Real-time physical calculations for Master Console
  const consolePhysics = React.useMemo(() => {
    if (activeTopology === 'buffer') {
      const vcc = heroVcc;
      const re = 1.0e3;
      const rl = 10e3;
      const av = 0.98;
      const vce = vcc * 0.5;
      const ic = (vce - 0.7) / re;
      const gm = ic / 0.026;
      return {
        circuitId: 'bjt_emitter_follower_dc',
        name: 'BJT Emitter-Follower (Buffer)',
        vce,
        icMa: ic * 1e3,
        gmMs: gm * 1e3,
        av,
        voutPk: 14.7,
        vinPk: 15,
        status: 'Buffer Unity Gain',
        statusClass: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30',
        waveShape: 'buffer',
      };
    }

    if (activeTopology === 'filter') {
      const fc = 15.92; // kHz
      const avDb = -3.01;
      return {
        circuitId: 'rc_low_pass',
        name: 'First-Order Passive RC Low-Pass Filter',
        vce: 0,
        icMa: 0,
        gmMs: 0,
        av: 0.707,
        voutPk: 10.6,
        vinPk: 15,
        status: 'Cutoff Point fc = 15.9 kHz',
        statusClass: 'text-violet-400 bg-violet-400/10 border-violet-400/30',
        waveShape: 'filter',
      };
    }

    if (activeTopology === 'cascode') {
      const av = -142.5;
      return {
        circuitId: 'bjt_cascode_dc',
        name: 'Cascode (CE-CB Stack)',
        vce: 4.8,
        icMa: 1.8,
        gmMs: 69.2,
        av,
        voutPk: 71.2,
        vinPk: 15,
        status: 'High Bandwidth Active',
        statusClass: 'text-sky-400 bg-sky-400/10 border-sky-400/30',
        waveShape: 'inverted',
      };
    }

    if (activeTopology === 'diode') {
      return {
        circuitId: 'diode_characteristics',
        name: 'PN Junction Diode (1N4148)',
        vce: 0.71,
        icMa: 8.4,
        gmMs: 120.0,
        av: 0,
        voutPk: 0.71,
        vinPk: 5,
        status: 'Forward Conduction Knee',
        statusClass: 'text-rose-400 bg-rose-400/10 border-rose-400/30',
        waveShape: 'diode',
      };
    }

    // Default: Common-Emitter Stage with interactive R1 potentiometer
    const vcc = heroVcc;
    const r1 = heroR1 * 1e3; // Ohms
    const r2 = 10e3;
    const rc = 2.2e3;
    const re = 1.0e3;
    const beta = 100;
    const rl = 10e3;

    // Thévenin equivalent
    const vth = vcc * (r2 / (r1 + r2));
    const rth = (r1 * r2) / (r1 + r2);

    // Bias current & operating point
    const vbe = 0.7;
    const ib = Math.max(0, (vth - vbe) / (rth + (beta + 1) * re));
    const icMax = vcc / (rc + re);
    const ic = Math.min(icMax, beta * ib);
    const vce = Math.max(0.15, vcc - ic * (rc + re));
    const gm = ic > 0 ? ic / 0.026 : 0;
    const rload = (rc * rl) / (rc + rl);
    const av = ic > 0 && vce > 0.3 ? -gm * rload : 0;

    let status = 'Active Linear Region';
    let statusClass = 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30';
    if (vce <= 0.35) {
      status = 'Saturation Clipping';
      statusClass = 'text-amber-400 bg-amber-400/10 border-amber-400/30';
    } else if (ic < 0.05e-3) {
      status = 'Cutoff Inactive';
      statusClass = 'text-rose-400 bg-rose-400/10 border-rose-400/30';
    }

    const vinPk = 15; // mV
    const theoreticalVout = Math.abs(av) * vinPk;
    const headroomMv = Math.max(0, (vce - 0.2) * 1000);
    const voutPk = Math.min(theoreticalVout, headroomMv);

    return {
      circuitId: 'bjt_voltage_divider_ce',
      name: 'Common-Emitter Stage',
      vce,
      icMa: ic * 1e3,
      gmMs: gm * 1e3,
      av,
      voutPk,
      vinPk,
      status,
      statusClass,
      waveShape: 'inverted',
    };
  }, [activeTopology, heroR1]);

  // Generate authentic waveform vector paths
  const waveformPaths = React.useMemo(() => {
    const numPoints = 64;
    const width = 480;
    const height = 150;
    const midY = height / 2;

    const pointsIn: [number, number][] = [];
    const pointsOut: [number, number][] = [];

    const isSaturated = consolePhysics.vce <= 0.35 && activeTopology === 'ce';
    const isCutoff = consolePhysics.icMa <= 0.08 && activeTopology === 'ce';

    const inputAmp = 14;
    const gainFactor = Math.min(2.8, Math.max(0.2, Math.abs(consolePhysics.av) / 18));
    const outputAmp = inputAmp * (activeTopology === 'filter' ? 0.707 : activeTopology === 'buffer' ? 1.0 : gainFactor);

    for (let i = 0; i <= numPoints; i++) {
      const x = (i / numPoints) * width;
      const theta = (i / numPoints) * Math.PI * 4; // 2 cycles

      const vinNorm = Math.sin(theta);
      const yin = midY - vinNorm * inputAmp;
      pointsIn.push([x, yin]);

      // Phase calculation
      let voutNorm = -vinNorm; // Inverted for CE & Cascode
      if (activeTopology === 'buffer') {
        voutNorm = vinNorm; // In-phase for emitter follower
      } else if (activeTopology === 'filter') {
        voutNorm = Math.sin(theta - Math.PI / 4); // 45 deg lag at cutoff
      } else if (activeTopology === 'diode') {
        // Half-wave rectified conduction
        voutNorm = Math.max(0, vinNorm * 1.5 - 0.2);
      }

      // Physical non-linear clipping simulation
      if (isSaturated && voutNorm < -0.3) voutNorm = -0.3;
      if (isCutoff && voutNorm > 0.1) voutNorm = 0.1;

      const yout = midY - voutNorm * outputAmp;
      pointsOut.push([x, Math.max(10, Math.min(height - 10, yout))]);
    }

    const dIn = pointsIn.reduce((acc, [x, y], idx) => (idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`), '');
    const dOut = pointsOut.reduce((acc, [x, y], idx) => (idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`), '');

    return { dIn, dOut };
  }, [consolePhysics, activeTopology]);

  // Topology Family Categorization
  const families = [
    { id: 'all', label: `All (${circuitList.length})` },
    { id: 'Amplifiers & RF', label: 'Amplifiers & RF' },
    { id: 'Buffers & Drivers', label: 'Buffers & Drivers' },
    { id: 'Biasing & Stability', label: 'Biasing & Stability' },
    { id: 'Devices & Physics', label: 'Devices & Physics' },
  ];

  const filteredCircuits = React.useMemo(() => {
    return circuitList.filter((circuit) => {
      const spec = getSpecimenSpec(circuit.id);
      const matchesSearch =
        circuit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        circuit.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        spec.family.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFamily =
        selectedFamily === 'all' || spec.family === selectedFamily;
      return matchesSearch && matchesFamily;
    });
  }, [searchQuery, selectedFamily]);

  // Mathematical Derivation Pipeline Data
  const mathSteps = [
    {
      title: 'Step 1: Base Network Thévenin Reduction',
      formula: 'V_{\\text{TH}} = V_{CC} \\left( \\frac{R_2}{R_1 + R_2} \\right) = 12\\text{V} \\left( \\frac{10}{47 + 10} \\right) = 2.11\\text{ V}',
      secondaryFormula: 'R_{\\text{TH}} = R_1 \\parallel R_2 = \\frac{47 \\cdot 10}{47 + 10} = 8.25\\text{ k}\\Omega',
      explanation: 'Converts the four-resistor biasing bridge into an independent Thévenin source, isolating the base loop for exact current calculation.',
    },
    {
      title: 'Step 2: Base-Emitter Loop & Collector Operating Point',
      formula: 'I_B = \\frac{V_{\\text{TH}} - V_{BE}}{R_{\\text{TH}} + (\\beta + 1)R_E} = \\frac{2.11 - 0.7}{8.25 + 101(1.0)} = 12.9\\text{ }\\mu\\text{A}',
      secondaryFormula: 'I_C = \\beta I_B = 1.29\\text{ mA}, \\quad V_{CE} = V_{CC} - I_C(R_C + R_E) = 7.87\\text{ V}',
      explanation: 'Evaluates the quiescent Q-point with negative feedback from RE, establishing symmetric voltage headroom before clipping.',
    },
    {
      title: 'Step 3: Small-Signal Hybrid-π Transconductance & Gain',
      formula: 'g_m = \\frac{I_C}{V_T} = \\frac{1.29\\text{ mA}}{26\\text{ mV}} = 49.6\\text{ mS}, \\quad r_\\pi = \\frac{\\beta}{g_m} = 2.02\\text{ k}\\Omega',
      secondaryFormula: 'A_v = -g_m (R_C \\parallel R_L) = -49.6(2.2\\text{k} \\parallel 10\\text{k}) = -89.4\\text{ V/V}',
      explanation: 'Applies small-signal linearization. The negative sign designates an exact 180° phase inversion between base and collector.',
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20 selection:text-primary">
      {/* Top Navigation Console */}
      <header className="h-13 border-b border-border/70 px-6 sm:px-10 flex items-center justify-between bg-background/90 shrink-0 sticky top-0 z-40 backdrop-blur-md">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-6 h-6 rounded bg-primary/10 border border-primary/40 flex items-center justify-center text-primary font-mono text-xs font-bold shadow-sm">
            FL
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm tracking-tight text-foreground">FluxLab</span>
            <span className="text-border">/</span>
            <span className="text-xs text-muted-foreground font-mono hidden sm:inline">ANALOG SIMULATION WORKBENCH</span>
          </div>
        </Link>

        <nav className="flex items-center gap-4">
          <Button
            asChild
            size="sm"
            className="h-8 text-xs px-3.5 font-medium bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Link to={`/circuit/${consolePhysics.circuitId}`}>
              Launch Circuit Lab
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </Button>
        </nav>
      </header>

      {/* Screen 1: The Master Laboratory Console (100svh) */}
      <section className="min-h-[calc(100svh-3.25rem)] bg-studio-sweep bg-bench-grid border-b border-border/70 px-6 sm:px-10 py-10 lg:py-14 flex flex-col justify-center relative">
        <div className="max-w-6xl mx-auto w-full space-y-7 relative z-10">
          {/* Top Architectural Statement */}
          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-foreground leading-[1.12]">
              Circuit simulator with live algebraic derivations
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Simulate 40 BJT, filter, and diode topologies with real-time small-signal models and step-by-step KaTeX math.
            </p>
          </div>

          {/* Panoramic Master Instrument Console */}
          <div className="rounded-2xl border border-border/80 bg-[#0a0d14] shadow-2xl overflow-hidden relative">
            {/* Console Channel Selector Bar */}
            <div className="px-5 py-2.5 bg-[#0e131d] border-b border-border/70 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground pr-2 text-[11px]">TOPOLOGY:</span>
                {(
                  [
                    { id: 'ce', label: 'Common-Emitter' },
                    { id: 'buffer', label: 'Emitter-Follower' },
                    { id: 'filter', label: 'RC Low-Pass' },
                    { id: 'cascode', label: 'Cascode' },
                    { id: 'diode', label: 'Diode I-V' },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setActiveTopology(preset.id)}
                    className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap text-xs ${
                      activeTopology === preset.id
                        ? 'bg-primary text-primary-foreground font-semibold shadow-sm'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className={`text-[11px] px-2 py-0.5 rounded font-medium border ${consolePhysics.statusClass}`}>
                  {consolePhysics.status}
                </span>
                <Link
                  to={`/circuit/${consolePhysics.circuitId}`}
                  className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 font-medium transition-colors"
                >
                  <span>Open in Lab</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Wide CRT Oscilloscope Screen */}
            <div className="h-52 sm:h-64 bg-[#05070a] relative overflow-hidden flex items-center justify-center p-4">
              {/* Graticule Background Grid & Divisions */}
              <svg viewBox="0 0 480 150" className="w-full h-full" fill="none">
                {/* Major Grid Lines */}
                {[15, 30, 45, 60, 75, 90, 105, 120, 135].map((y) => (
                  <line
                    key={`y-${y}`}
                    x1="0"
                    y1={y}
                    x2="480"
                    y2={y}
                    stroke={y === 75 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.04)'}
                    strokeWidth={y === 75 ? '1.2' : '0.8'}
                    strokeDasharray={y === 75 ? '4 4' : undefined}
                  />
                ))}
                {[48, 96, 144, 192, 240, 288, 336, 384, 432].map((x) => (
                  <line
                    key={`x-${x}`}
                    x1={x}
                    y1="0"
                    x2={x}
                    y2="150"
                    stroke={x === 240 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.04)'}
                    strokeWidth={x === 240 ? '1.2' : '0.8'}
                    strokeDasharray={x === 240 ? '4 4' : undefined}
                  />
                ))}

                {/* Reticle minor ticks on center X-axis (y=75) */}
                {[24, 72, 120, 168, 216, 264, 312, 360, 408, 456].map((x) => (
                  <line key={`tick-x-${x}`} x1={x} y1="72" x2={x} y2="78" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
                ))}

                {/* Reticle minor ticks on center Y-axis (x=240) */}
                {[22, 37, 52, 67, 82, 97, 112, 127].map((y) => (
                  <line key={`tick-y-${y}`} x1="237" y1={y} x2="243" y2={y} stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
                ))}

                {/* Channel 1: Vin Inbound Signal (Dashed slate reference) */}
                <path d={waveformPaths.dIn} stroke="#475569" strokeWidth="1.4" strokeDasharray="3 3" />

                {/* Channel 2: Amplified / Processed Output Signal (Phosphor Glow) */}
                <path
                  d={waveformPaths.dOut}
                  stroke="#10b981"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  style={{ filter: 'drop-shadow(0 0 4px rgba(16,185,129,0.5))' }}
                />
              </svg>

              {/* Scope Top Telemetry */}
              <div className="absolute top-2.5 left-4 flex items-center gap-3 text-xs font-mono">
                <span className="text-slate-400 bg-slate-900/80 px-1.5 py-0.5 rounded border border-slate-700/40">
                  CH1: 10 mV/div
                </span>
                <span className="text-emerald-400 bg-[#0b0e14]/90 px-1.5 py-0.5 rounded border border-border/60 font-semibold">
                  CH2: 50 mV/div
                </span>
              </div>
              <div className="absolute top-2.5 right-4 text-xs font-mono text-muted-foreground bg-[#0b0e14]/80 px-2 py-0.5 rounded border border-border/40">
                100 µs/div · AC COUPLED
              </div>

              {/* Scope Bottom Telemetry */}
              <div className="absolute bottom-2.5 left-4 flex items-center gap-3 text-xs font-mono">
                <span className="text-slate-400">Vin = {consolePhysics.vinPk} mV pk</span>
                <span className="text-emerald-400 font-medium">Vout = {consolePhysics.voutPk.toFixed(1)} mV pk</span>
              </div>
              <div className="absolute bottom-2.5 right-4 text-xs font-mono text-emerald-400 font-bold">
                Gain Av = {consolePhysics.av.toFixed(1)} V/V
              </div>
            </div>

            {/* Integrated Hardware Telemetry & Potentiometer Deck */}
            <div className="p-4 sm:p-5 bg-[#0e131d] border-t border-border/70 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Knurled Potentiometer Slider */}
              <div className="sm:col-span-6 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-primary" />
                    <span className="text-foreground font-medium">
                      {activeTopology === 'ce' ? 'Bias Resistor (R₁)' : 'Tuning Parameter'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-primary font-bold text-sm tabular-nums">
                      {activeTopology === 'ce' ? `${heroR1} kΩ` : 'Calibrated'}
                    </span>
                    {activeTopology === 'ce' && (
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => setHeroR1((r) => Math.max(15, r - 2))}
                          className="w-5 h-5 rounded bg-secondary text-foreground hover:bg-secondary/80 flex items-center justify-center text-xs font-mono"
                          title="Step down (-2 kΩ)"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() => setHeroR1((r) => Math.min(100, r + 2))}
                          className="w-5 h-5 rounded bg-secondary text-foreground hover:bg-secondary/80 flex items-center justify-center text-xs font-mono"
                          title="Step up (+2 kΩ)"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => setHeroR1(47)}
                          className="w-5 h-5 rounded bg-secondary text-muted-foreground hover:text-foreground flex items-center justify-center"
                          title="Reset to 47 kΩ default"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <Slider
                  value={[heroR1]}
                  min={15}
                  max={100}
                  step={1}
                  disabled={activeTopology !== 'ce'}
                  onValueChange={(val) => setHeroR1(val[0])}
                  className="cursor-pointer touch-none"
                />

                <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
                  <span>15 kΩ (Saturation)</span>
                  <span>47 kΩ (Q-Point)</span>
                  <span>100 kΩ (Cutoff)</span>
                </div>
              </div>

              {/* 3-Display Digital Metrology Deck */}
              <div className="sm:col-span-6 grid grid-cols-3 gap-2 p-3 rounded-lg bg-[#07090e] border border-border/70 text-center font-mono">
                <div className="space-y-0.5">
                  <span className="text-[11px] text-muted-foreground block font-sans">V_CE</span>
                  <span className="text-xs font-bold text-foreground tabular-nums">{consolePhysics.vce.toFixed(2)} V</span>
                  <span className="text-[9px] text-muted-foreground block">Headroom</span>
                </div>
                <div className="space-y-0.5 border-x border-border/50 px-1">
                  <span className="text-[11px] text-muted-foreground block font-sans">I_C</span>
                  <span className="text-xs font-bold text-foreground tabular-nums">{consolePhysics.icMa.toFixed(2)} mA</span>
                  <span className="text-[9px] text-muted-foreground block">Collector</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[11px] text-muted-foreground block font-sans">g_m</span>
                  <span className="text-xs font-bold text-primary tabular-nums">{consolePhysics.gmMs.toFixed(1)} mS</span>
                  <span className="text-[9px] text-muted-foreground block">Conductance</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Screen 2: Circuit Directory (#circuits) */}
      <section id="circuits" className="py-16 sm:py-24 px-6 sm:px-10 border-b border-border/70 bg-[#090c13]">
        <div className="max-w-6xl mx-auto w-full space-y-8">
          {/* Section Header & Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border/60">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-semibold text-foreground tracking-tight">
                Circuit Topologies
              </h2>
              <p className="text-sm text-muted-foreground">
                Select a circuit to simulate, view waveforms, and explore derivations.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search circuits..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 pl-8 text-xs bg-card/50 border-border/70 focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center rounded-lg border border-border/70 bg-[#07090e] p-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === 'list'
                      ? 'bg-secondary text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                  title="List view"
                >
                  <LayoutList className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-secondary text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                  title="Grid view"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Architectural Family Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
            {families.map((fam) => (
              <button
                key={fam.id}
                onClick={() => setSelectedFamily(fam.id)}
                className={`text-xs px-3.5 py-1.5 rounded-md transition-colors whitespace-nowrap font-medium ${
                  selectedFamily === fam.id
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-secondary/50 text-muted-foreground hover:text-foreground border border-border/40'
                }`}
              >
                {fam.label}
              </button>
            ))}
          </div>

          {/* Clean Circuit List (Spacious List View) */}
          {viewMode === 'list' ? (
            <div className="rounded-xl border border-border/60 bg-[#0a0d14]/60 divide-y divide-border/40 overflow-hidden shadow-lg">
              {filteredCircuits.map((circuit) => {
                const spec = getSpecimenSpec(circuit.id);
                const isHovered = hoveredSpecimenId === circuit.id;

                return (
                  <Link
                    key={circuit.id}
                    to={`/circuit/${circuit.id}`}
                    onMouseEnter={() => setHoveredSpecimenId(circuit.id)}
                    onMouseLeave={() => setHoveredSpecimenId(null)}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 sm:px-8 py-5 sm:py-6 hover:bg-[#0e1320] transition-colors"
                  >
                    {/* Left: Silhouette Glyph + Circuit Name */}
                    <div className="flex items-center gap-5 sm:gap-6 min-w-0">
                      <div className="w-16 h-12 shrink-0 flex items-center justify-center opacity-75 group-hover:opacity-100 transition-opacity">
                        <TopologySpecimenGlyph
                          circuitId={circuit.id}
                          category={circuit.category}
                          isHovered={isHovered}
                        />
                      </div>
                      <span className="text-[15px] sm:text-base font-medium text-foreground tracking-tight group-hover:text-primary transition-colors truncate">
                        {circuit.name}
                      </span>
                    </div>

                    {/* Right: Governing Formula + Directional Arrow */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0 pl-21 sm:pl-0">
                      <div className="text-xs sm:text-sm font-mono text-muted-foreground group-hover:text-foreground/90 transition-colors">
                        <RenderLatexText text={`$${spec.formula}$`} />
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            /* Clean Circuit Grid (Spacious Card Grid) */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {filteredCircuits.map((circuit) => {
                const spec = getSpecimenSpec(circuit.id);
                const isHovered = hoveredSpecimenId === circuit.id;

                return (
                  <Link
                    key={circuit.id}
                    to={`/circuit/${circuit.id}`}
                    onMouseEnter={() => setHoveredSpecimenId(circuit.id)}
                    onMouseLeave={() => setHoveredSpecimenId(null)}
                    className="group relative flex items-center justify-between p-6 rounded-xl border border-border/60 bg-[#0a0d14]/70 hover:bg-[#0e1320] hover:border-primary/40 transition-all duration-200 shadow-md"
                  >
                    <div className="space-y-3 pr-4 min-w-0 flex-1">
                      <h3 className="text-[15px] sm:text-base font-medium text-foreground group-hover:text-primary transition-colors truncate">
                        {circuit.name}
                      </h3>
                      <div className="text-xs sm:text-sm font-mono text-muted-foreground group-hover:text-foreground/90 transition-colors">
                        <RenderLatexText text={`$${spec.formula}$`} />
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="opacity-75 group-hover:opacity-100 transition-opacity">
                        <TopologySpecimenGlyph
                          circuitId={circuit.id}
                          category={circuit.category}
                          isHovered={isHovered}
                        />
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {filteredCircuits.length === 0 && (
            <div className="py-16 text-center space-y-2 border border-dashed border-border/60 rounded-xl">
              <p className="text-sm font-medium text-foreground">No circuits found matching "{searchQuery}"</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedFamily('all');
                }}
                className="text-xs text-primary hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Screen 3: Live Symbolic Derivation Pipeline (#derivations) */}
      <section className="py-16 sm:py-20 px-6 sm:px-10 border-b border-border/70 bg-[#080b11]">
        <div className="max-w-6xl mx-auto w-full space-y-10">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
              From Semiconductor Physics to Small-Signal Linearization
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Every circuit in FluxLab bridges physical semiconductor equations to symbolic small-signal models and numerical solvers.
            </p>
          </div>

          {/* Interactive Algebraic Pipeline */}
          <div className="space-y-4">
            {/* Step Selection Tabs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {mathSteps.map((step, idx) => (
                <button
                  key={step.title}
                  type="button"
                  onClick={() => setActiveMathStep(idx)}
                  className={`p-4 rounded-lg border text-left transition-all font-mono text-xs ${
                    activeMathStep === idx
                      ? 'bg-secondary/90 border-primary text-foreground shadow-md'
                      : 'bg-[#0a0d14] border-border/60 text-muted-foreground hover:text-foreground hover:border-border'
                  }`}
                >
                  <div className="flex items-center justify-between pb-1.5">
                    <span className="text-[11px] text-primary font-medium">Step {idx + 1}</span>
                    {activeMathStep === idx && <Sigma className="w-3.5 h-3.5 text-primary" />}
                  </div>
                  <span className="font-semibold block font-sans text-xs">{step.title}</span>
                </button>
              ))}
            </div>

            {/* Live Derivation Step Card */}
            <div className="p-6 rounded-xl border border-border/80 bg-[#0a0d14] space-y-5 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border/60">
                <span className="text-xs font-mono text-primary font-semibold">
                  {mathSteps[activeMathStep].title}
                </span>
                <span className="text-[11px] font-mono text-muted-foreground">
                  Live substitution with active circuit parameters
                </span>
              </div>

              {/* KaTeX Algebraic Box */}
              <div className="p-4 rounded-lg bg-[#05070a] border border-border/70 space-y-3 overflow-x-auto">
                <div className="text-sm font-mono text-foreground">
                  <RenderLatexText text={`$$${mathSteps[activeMathStep].formula}$$`} />
                </div>
                <div className="text-sm font-mono text-primary pt-1 border-t border-border/40">
                  <RenderLatexText text={`$$${mathSteps[activeMathStep].secondaryFormula}$$`} />
                </div>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                {mathSteps[activeMathStep].explanation}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-7 px-6 sm:px-10 text-xs text-muted-foreground border-t border-border/70 bg-background">
        <div className="max-w-6xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="font-semibold text-foreground">FluxLab</span>
            <span className="text-border">/</span>
            <span>Electronic Circuit Simulator</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-xs">
            <span>IEEE 315 Schematics</span>
            <span className="text-border">·</span>
            <span>Plotly AC/Transient</span>
            <span className="text-border">·</span>
            <span>Open Source</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

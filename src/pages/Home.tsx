/**
 * Home — FluxLab Landing Page.
 * Unslop craft pass: quiet chrome, generous breathing room, zero fake macOS dots or nested box clutter.
 */
import * as React from 'react';
import { Link } from 'react-router-dom';
import { circuitList } from '@/circuits';
import {
  ArrowRight,
  Cpu,
  Activity,
  Search,
  BookOpen,
  LineChart,
  Columns,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { RenderLatexText } from '@/components/RenderLatexText';

export default function Home() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');

  // Hero interactive workbench state
  const [heroR1, setHeroR1] = React.useState<number>(47); // kOhms
  const heroVcc = 12; // Volts

  // Live real-time physical calculations for Hero preview
  const heroCalculations = React.useMemo(() => {
    const vcc = heroVcc;
    const r1 = heroR1 * 1e3; // Ohms
    const r2 = 10e3; // Ohms
    const rc = 2.2e3; // Ohms
    const re = 1.0e3; // Ohms
    const beta = 100;
    const rl = 10e3; // Ohms

    // Thévenin equivalent
    const vth = vcc * (r2 / (r1 + r2));
    const rth = (r1 * r2) / (r1 + r2);

    // Base and collector currents
    const vbe = 0.7;
    const ib = Math.max(0, (vth - vbe) / (rth + (beta + 1) * re));
    const icMax = vcc / (rc + re);
    const ic = Math.min(icMax, beta * ib);
    const vce = Math.max(0.15, vcc - ic * (rc + re));
    const gm = ic > 0 ? ic / 0.026 : 0; // S
    const rload = (rc * rl) / (rc + rl);
    const av = ic > 0 && vce > 0.3 ? -gm * rload : 0;

    let status = 'Active linear';
    let statusClass = 'text-primary bg-primary/10';
    if (vce <= 0.35) {
      status = 'Saturation';
      statusClass = 'text-amber-400 bg-amber-400/10';
    } else if (ic < 0.05e-3) {
      status = 'Cutoff';
      statusClass = 'text-rose-400 bg-rose-400/10';
    }

    // Oscilloscope output peak (mV)
    const vinPk = 10; // mV
    const theoreticalVout = Math.abs(av) * vinPk;
    const headroomMv = Math.max(0, (vce - 0.2) * 1000);
    const voutPk = Math.min(theoreticalVout, headroomMv);

    return {
      vth,
      rth,
      ibUa: ib * 1e6,
      icMa: ic * 1e3,
      vce,
      gmMs: gm * 1e3,
      av,
      voutPk,
      status,
      statusClass,
    };
  }, [heroR1]);

  const categories = React.useMemo(() => {
    return Array.from(new Set(circuitList.map((c) => c.category)));
  }, []);

  const filteredCircuits = React.useMemo(() => {
    return circuitList.filter((circuit) => {
      const matchesSearch =
        circuit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        circuit.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat =
        selectedCategory === 'all' || circuit.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [searchQuery, selectedCategory]);

  const featuredCircuit = circuitList.find((c) => c.id === 'bjt-ce-amplifier') || circuitList[0];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top Header — Quiet & Minimal */}
      <header className="h-12 border-b border-border/50 px-6 sm:px-10 flex items-center justify-between bg-background/80 shrink-0 sticky top-0 z-30 backdrop-blur-md">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-5 h-5 rounded bg-primary/10 border border-primary/30 flex items-center justify-center">
            <span className="text-primary font-mono text-[11px] font-bold">FL</span>
          </div>
          <span className="font-medium text-sm tracking-tight text-foreground">
            FluxLab
          </span>
        </Link>

        <nav className="flex items-center gap-4">
          <Link
            to={`/circuit/${featuredCircuit.id}`}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors hidden sm:inline"
          >
            Featured: Common-Emitter
          </Link>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs px-3 font-normal border-border/60 hover:bg-secondary/60"
            onClick={() => {
              document.getElementById('circuits')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Browse circuits
          </Button>
        </nav>
      </header>

      {/* Hero Section — Calm, Room to Breathe */}
      <section className="min-h-[calc(100svh-3rem)] border-b border-border/50 px-6 sm:px-10 flex flex-col justify-center py-10 lg:py-16">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Direct Technical Value */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-medium tracking-tight text-foreground leading-[1.14]">
                Electronic circuit analysis with live mathematical derivations
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Simulate analog topologies, BJT amplifiers, and AC frequency responses.
                Inspect component values in real time with step-by-step analytical equations and oscilloscope waveforms.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                asChild
                size="default"
                className="h-9 px-4 text-xs font-normal"
              >
                <Link to={`/circuit/${featuredCircuit.id}`}>
                  Launch circuit lab
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="default"
                className="h-9 px-4 text-xs font-normal text-muted-foreground hover:text-foreground"
                onClick={() => {
                  document.getElementById('circuits')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Browse all {circuitList.length} circuits
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-border/40 text-xs text-muted-foreground">
              <div>
                <span className="font-mono font-medium text-foreground block text-base">{circuitList.length}</span>
                <span className="text-xs">Topologies</span>
              </div>
              <div>
                <span className="font-mono font-medium text-foreground block text-base">Real-time</span>
                <span className="text-xs">Bode & transients</span>
              </div>
              <div>
                <span className="font-mono font-medium text-foreground block text-base">Analytical</span>
                <span className="text-xs">Symbolic KaTeX</span>
              </div>
            </div>
          </div>

          {/* Right Column: Precision Calibrated Oscilloscope Instrument */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-border/60 bg-card/40 p-6 sm:p-7 space-y-6 shadow-sm">
              {/* Instrument Top Status Line */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    <h2 className="text-sm sm:text-base font-medium text-foreground tracking-tight">
                      Common-Emitter Stage · Live Scope
                    </h2>
                  </div>
                  <p className="text-xs text-muted-foreground pl-4">
                    12V VCC <span className="text-border mx-1">/</span> 1 kHz test input <span className="text-border mx-1">/</span> β = 100
                  </p>
                </div>
                <span className={`text-xs font-mono px-2.5 py-1 rounded font-medium ${heroCalculations.statusClass}`}>
                  {heroCalculations.status}
                </span>
              </div>

              {/* Wide High-Resolution Oscilloscope CRT Screen */}
              <div className="h-44 sm:h-52 rounded-xl bg-[#090b0e] border border-border/80 relative overflow-hidden flex items-center justify-center p-4">
                {/* Graticule Background Grid */}
                <svg viewBox="0 0 400 160" className="w-full h-full" fill="none">
                  {/* Grid divisions (10 horiz x 8 vert) */}
                  {[20, 40, 60, 80, 100, 120, 140].map((y) => (
                    <line
                      key={`y-${y}`}
                      x1="0"
                      y1={y}
                      x2="400"
                      y2={y}
                      stroke={y === 80 ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)"}
                      strokeWidth={y === 80 ? "1.2" : "1"}
                      strokeDasharray={y === 80 ? "3 3" : undefined}
                    />
                  ))}
                  {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => (
                    <line
                      key={`x-${x}`}
                      x1={x}
                      y1="0"
                      x2={x}
                      y2="160"
                      stroke={x === 200 ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)"}
                      strokeWidth={x === 200 ? "1.2" : "1"}
                      strokeDasharray={x === 200 ? "3 3" : undefined}
                    />
                  ))}

                  {/* Channel 1: Vin (Dashed reference wave, 10 mV peak) */}
                  <path
                    d="M0 80 Q50 68, 100 80 T200 80 T300 80 T400 80"
                    stroke="#64748b"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />

                  {/* Channel 2: Vout (Amplified phosphor signal, inverted phase) */}
                  {(() => {
                    const maxWaveHeight = 65;
                    const waveHeight = Math.min(maxWaveHeight, Math.max(3, (heroCalculations.voutPk / 1000) * 65));
                    const yTop = 80 + waveHeight;
                    return (
                      <path
                        d={`M0 80 Q50 ${yTop.toFixed(1)}, 100 80 T200 80 T300 80 T400 80`}
                        stroke="#10b981"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        filter="drop-shadow(0 0 3px rgba(16,185,129,0.4))"
                      />
                    );
                  })()}
                </svg>

                {/* Scope Top Telemetry */}
                <div className="absolute top-2.5 left-3 flex items-center gap-3 text-xs font-mono">
                  <span className="text-muted-foreground">CH1: 10 mV/div</span>
                  <span className="text-primary font-medium">CH2: 50 mV/div</span>
                </div>
                <div className="absolute top-2.5 right-3 text-xs font-mono text-muted-foreground">
                  1.00 kHz · Sine
                </div>

                {/* Scope Bottom Telemetry */}
                <div className="absolute bottom-2.5 left-3 flex items-center gap-3 text-xs font-mono">
                  <span className="text-muted-foreground">V_in = 10 mV pk</span>
                  <span className="text-primary font-medium">V_out = {heroCalculations.voutPk.toFixed(0)} mV pk</span>
                </div>
                <div className="absolute bottom-2.5 right-3 text-xs font-mono text-primary font-medium">
                  Gain: {heroCalculations.av.toFixed(1)} V/V
                </div>
              </div>

              {/* Lower Deck: Tactile Tuning Dial + DMM Readout Deck */}
              <div className="pt-2 border-t border-border/40 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                {/* Tuning Dial */}
                <div className="sm:col-span-6 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-foreground font-medium">Bias Resistor (R₁)</span>
                    <div className="flex items-center gap-2">
                      <span className="text-primary font-bold text-sm tabular-nums">{heroR1} kΩ</span>
                      <button
                        type="button"
                        onClick={() => setHeroR1(47)}
                        className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                        title="Reset to 47 kΩ default"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <Slider
                    value={[heroR1]}
                    min={15}
                    max={100}
                    step={1}
                    onValueChange={(val) => setHeroR1(val[0])}
                    className="cursor-pointer touch-none"
                  />
                  <p className="text-xs text-muted-foreground leading-normal">
                    Adjusts base current to swing the Q-point between cutoff and saturation
                  </p>
                </div>

                {/* DMM Digital Telemetry Deck */}
                <div className="sm:col-span-6 grid grid-cols-3 gap-2 p-3 rounded-lg bg-background/50 border border-border/50 text-center font-mono">
                  <div>
                    <span className="text-xs text-muted-foreground block font-sans">V_CE</span>
                    <span className="text-xs font-medium text-foreground tabular-nums">{heroCalculations.vce.toFixed(2)} V</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block font-sans">I_C</span>
                    <span className="text-xs font-medium text-foreground tabular-nums">{heroCalculations.icMa.toFixed(2)} mA</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block font-sans">g_m</span>
                    <span className="text-xs font-medium text-primary tabular-nums">{heroCalculations.gmMs.toFixed(1)} mS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Circuit Library Catalog Section */}
      <section id="circuits" className="min-h-[100svh] py-16 sm:py-20 px-6 sm:px-10 border-b border-border/50 flex flex-col justify-start">
        <div className="max-w-6xl mx-auto w-full space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border/50">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-medium text-foreground tracking-tight">
                Circuit catalog
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-xl leading-relaxed">
                Select an analog topology to launch real-time simulation, parameter tuning, and step-by-step mathematical derivations
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search topologies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pl-8 text-xs bg-card/40 border-border/60"
              />
            </div>
          </div>

          {/* Clean Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`text-xs px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-secondary text-foreground font-medium border border-border/60'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              All topologies ({circuitList.length})
            </button>
            {categories.map((cat) => {
              const count = circuitList.filter((c) => c.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-secondary text-foreground font-medium border border-border/60'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {cat.replace(/_/g, ' ')} ({count})
                </button>
              );
            })}
          </div>

          {/* Circuits Grid — Generous 3 Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
            {filteredCircuits.map((circuit) => (
              <Link
                key={circuit.id}
                to={`/circuit/${circuit.id}`}
                className="group p-6 rounded-xl border border-border/50 bg-card/30 hover:bg-card/70 hover:border-border transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                    {circuit.category.replace(/_/g, ' ')}
                  </div>
                  <h3 className="text-base font-medium text-foreground group-hover:text-primary transition-colors">
                    {circuit.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                    {circuit.description}
                  </p>
                </div>

                <div className="pt-5 mt-4 flex items-center justify-between text-xs font-mono text-muted-foreground border-t border-border/30">
                  <span>{circuit.componentCount ? `${circuit.componentCount} components` : 'Analog circuit'}</span>
                  <span className="px-2 py-0.5 rounded bg-secondary/50 text-foreground/80">
                    {circuit.hasDcBias ? 'DC + AC' : 'AC only'}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {filteredCircuits.length === 0 && (
            <div className="py-16 text-center text-xs sm:text-sm text-muted-foreground border border-dashed border-border/50 rounded-xl">
              No circuit matched "{searchQuery}".
            </div>
          )}
        </div>
      </section>

      {/* Calibrated Instrument Architecture Section — Open Architectural Pillars */}
      <section className="py-20 px-6 sm:px-10 border-b border-border/50 bg-card/5">
        <div className="max-w-6xl mx-auto w-full space-y-12">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-foreground">
              Engineered for rigorous circuit analysis
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Built from physical transistor equations, symbolic small-signal models, and interactive numerical solvers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {/* Pillar 1 */}
            <div className="space-y-4">
              <div className="border-t border-border/60 pt-4 flex items-center justify-between text-xs font-mono text-muted-foreground">
                <span>01 / INTERFACE</span>
                <Columns className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-base font-medium text-foreground">
                Dual-mode Laboratory Workspace
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Toggle between focused channel tabs and a 3-pane resizable workbench. Every slider, probe, and graticule sits on a strict 4px grid with zero visual clutter.
              </p>
              {/* Mini visual preview */}
              <div className="p-3 rounded-lg bg-card/40 border border-border/50 font-mono text-xs text-muted-foreground flex items-center justify-between gap-1 overflow-x-auto hide-scrollbar">
                <span className="px-2 py-1 rounded bg-secondary text-foreground font-medium text-xs">Schematic</span>
                <span className="px-2 py-1 text-xs">Equations</span>
                <span className="px-2 py-1 text-xs">Waveforms</span>
                <span className="px-2 py-1 text-xs">Results</span>
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="space-y-4">
              <div className="border-t border-border/60 pt-4 flex items-center justify-between text-xs font-mono text-muted-foreground">
                <span>02 / MATHEMATICS</span>
                <BookOpen className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-base font-medium text-foreground">
                Symbolic KaTeX Derivations
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Inspect Thévenin equivalents, transconductance formulas, and operating-point equations with live parameter values substituted at every algebraic step.
              </p>
              {/* Mini visual preview */}
              <div className="p-3 rounded-lg bg-card/40 border border-border/50 text-center font-mono text-xs overflow-x-auto">
                <RenderLatexText text="$$A_v = -g_m (R_C \parallel R_L) = -18.2\text{ V/V}$$" />
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="space-y-4">
              <div className="border-t border-border/60 pt-4 flex items-center justify-between text-xs font-mono text-muted-foreground">
                <span>03 / SIMULATION</span>
                <LineChart className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-base font-medium text-foreground">
                Plotly AC & Transient Engine
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Study interactive Bode magnitude and phase responses, time-domain transient waveforms, and transistor output characteristics with calibrated cursors.
              </p>
              {/* Mini visual preview */}
              <div className="p-3 rounded-lg bg-card/40 border border-border/50 h-[52px] flex items-center justify-between px-4 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-foreground">f_c = 15.9 kHz</span>
                </div>
                <span className="text-muted-foreground">|H(f)| = 38.2 dB</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-6 sm:px-10 text-xs text-muted-foreground border-t border-border/50 bg-background">
        <div className="max-w-6xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-medium text-foreground">FluxLab</span>
            <span className="text-border mx-1">/</span>
            <span>Electronic Circuit Simulator</span>
          </div>
          <span className="font-mono text-xs">Instruments-grade analog workbench</span>
        </div>
      </footer>
    </div>
  );
}

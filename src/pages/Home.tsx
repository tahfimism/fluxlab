/**
 * Home — FluxLab Landing Page with taste-skill layout rigor and live interactive workbench hero.
 * Follows House Rules: 1 section per screen, equal edges, micro-interactions, no photo captions.
 */
import * as React from 'react';
import { Link } from 'react-router-dom';
import { circuitList } from '@/circuits';
import {
  ArrowRight,
  Cpu,
  Activity,
  Sliders,
  Search,
  BookOpen,
  LineChart,
  LayoutGrid,
  Columns,
  Layers,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';

export default function Home() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');

  // Hero interactive workbench state
  const [heroR1, setHeroR1] = React.useState<number>(47); // kOhms
  const [heroVcc, setHeroVcc] = React.useState<number>(12); // Volts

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
    const gm = ic > 0 ? (ic / 0.026) : 0; // S
    const rload = (rc * rl) / (rc + rl);
    const av = ic > 0 && vce > 0.3 ? -gm * rload : 0;

    let status = 'Active linear';
    let statusClass = 'text-primary bg-primary/10 border-primary/30';
    if (vce <= 0.35) {
      status = 'Saturation';
      statusClass = 'text-amber-400 bg-amber-400/10 border-amber-400/30';
    } else if (ic < 0.05e-3) {
      status = 'Cutoff';
      statusClass = 'text-rose-400 bg-rose-400/10 border-rose-400/30';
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
  }, [heroR1, heroVcc]);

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
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      {/* Top Header */}
      <header className="h-12 border-b border-border/60 px-4 sm:px-8 flex items-center justify-between bg-card/30 shrink-0 sticky top-0 z-30 backdrop-blur-sm">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-primary/10 border border-primary/40 flex items-center justify-center">
            <span className="text-primary font-mono text-[11px] font-bold">FL</span>
          </div>
          <span className="font-medium text-sm tracking-tight text-foreground">
            FluxLab
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          <Link
            to={`/circuit/${featuredCircuit.id}`}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors hidden sm:inline"
          >
            Featured: Common-emitter
          </Link>
          <Button
            size="sm"
            className="h-7 text-xs px-3 font-normal transition-all duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.98]"
            onClick={() => {
              document.getElementById('circuits')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Browse {circuitList.length} circuits
          </Button>
        </nav>
      </header>

      {/* Hero Section: Exactly 100svh first screen (House Rule 3) */}
      <section className="min-h-[calc(100svh-3rem)] lg:h-[calc(100svh-3rem)] border-b border-border/60 px-4 sm:px-8 flex flex-col justify-between py-6 sm:py-8 lg:py-10 bg-radial-[at_50%_0%] from-secondary/15 via-background to-background">
        <div className="max-w-6xl mx-auto w-full my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Direct Technical Value */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-secondary/60 border border-border/60 text-xs text-muted-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span>Interactive circuit simulation</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-medium tracking-tight text-foreground leading-[1.12]">
                Electronic circuit analysis with live mathematical derivations
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xl">
                Simulate BJT amplifier stages, biasing topologies, and AC frequency responses.
                Inspect component values in real time with step-by-step analytical equations and oscilloscope waveforms.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                asChild
                size="default"
                className="h-9 px-4 text-xs font-normal transition-all duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <Link to={`/circuit/${featuredCircuit.id}`}>
                  Launch circuit lab
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="default"
                className="h-9 px-4 text-xs font-normal bg-card/60 transition-all duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.98]"
                onClick={() => {
                  document.getElementById('circuits')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Browse all {circuitList.length} circuits
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border/40 text-xs text-muted-foreground">
              <div>
                <span className="font-mono font-medium text-foreground block text-sm">{circuitList.length}</span>
                <span>Circuit topologies</span>
              </div>
              <div>
                <span className="font-mono font-medium text-foreground block text-sm">Real-time</span>
                <span>Bode & transient plots</span>
              </div>
              <div>
                <span className="font-mono font-medium text-foreground block text-sm">Step-by-step</span>
                <span>Symbolic KaTeX math</span>
              </div>
            </div>
          </div>

          {/* Right Column: Live Interactive Workbench Moment */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-border/70 bg-card/80 shadow-sm overflow-hidden flex flex-col">
              {/* Preview Window Header */}
              <div className="px-4 py-2 bg-secondary/40 border-b border-border/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-border" />
                    <div className="w-2.5 h-2.5 rounded-full bg-border" />
                    <div className="w-2.5 h-2.5 rounded-full bg-border" />
                  </div>
                  <span className="text-xs font-mono font-medium text-foreground ml-2">
                    BJT Common-Emitter Stage
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${heroCalculations.statusClass}`}>
                    {heroCalculations.status}
                  </span>
                </div>
              </div>

              {/* Interactive Parameter Slider Bar */}
              <div className="px-4 py-2.5 bg-secondary/20 border-b border-border/40 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 shrink-0">
                  <Sliders className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs font-mono text-foreground font-medium">
                    R₁ = {heroR1} kΩ
                  </span>
                </div>
                <div className="flex-1 max-w-[200px]">
                  <Slider
                    value={[heroR1]}
                    min={15}
                    max={100}
                    step={1}
                    onValueChange={(val) => setHeroR1(val[0])}
                    className="cursor-pointer"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setHeroR1(47)}
                  className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                  title="Reset R1 to 47k"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              </div>

              {/* Preview Content: Live Schematic & Live Oscilloscope */}
              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-background/50">
                {/* Schematic Card */}
                <div className="border border-border/60 rounded-lg p-3 bg-card/60 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
                      <Cpu className="w-3 h-3 text-primary" />
                      Voltage divider bias
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground">β = 100</span>
                  </div>

                  {/* SVG Circuit Graphic with Dynamic R1 Value */}
                  <div className="h-28 flex items-center justify-center py-1">
                    <svg viewBox="0 0 200 120" className="w-full h-full" fill="none">
                      {/* VCC rail */}
                      <line x1="20" y1="15" x2="180" y2="15" stroke="#94a3b8" strokeWidth="1.5" />
                      <circle cx="100" cy="15" r="2.5" fill="#10b981" />
                      <text x="100" y="10" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">VCC = 12V</text>

                      {/* R1 and RC */}
                      <path d="M50 15 V30 L46 34 L54 38 L46 42 L54 46 L46 50 L50 54 V65" stroke="#10b981" strokeWidth="1.5" />
                      <text x="20" y="45" fill="#10b981" fontSize="8" fontFamily="monospace" fontWeight="bold">R1={heroR1}k</text>

                      <path d="M150 15 V30 L146 34 L154 38 L146 42 L154 46 L146 50 L150 54 V65" stroke="#94a3b8" strokeWidth="1.5" />
                      <text x="160" y="45" fill="#94a3b8" fontSize="8" fontFamily="monospace">RC=2.2k</text>

                      {/* Transistor */}
                      <circle cx="150" cy="75" r="14" stroke="#10b981" strokeWidth="1.5" />
                      <line x1="85" y1="75" x2="142" y2="75" stroke="#94a3b8" strokeWidth="1.5" />
                      <line x1="142" y1="67" x2="142" y2="83" stroke="#10b981" strokeWidth="2" />
                      <line x1="142" y1="70" x2="150" y2="65" stroke="#10b981" strokeWidth="1.5" />
                      <line x1="142" y1="80" x2="150" y2="85" stroke="#10b981" strokeWidth="1.5" />
                      <polygon points="150,85 145,83 147,79" fill="#10b981" />

                      {/* R2 and RE */}
                      <path d="M50 65 V72 L46 76 L54 80 L46 84 L54 88 L46 92 L50 96 V105" stroke="#94a3b8" strokeWidth="1.5" />
                      <text x="25" y="85" fill="#94a3b8" fontSize="8" fontFamily="monospace">R2=10k</text>

                      <path d="M150 85 V90 L146 94 L154 98 L146 102 L154 106 L146 110 L150 114 V120" stroke="#94a3b8" strokeWidth="1.5" />
                      <text x="160" y="105" fill="#94a3b8" fontSize="8" fontFamily="monospace">RE=1k</text>
                    </svg>
                  </div>

                  <div className="text-[11px] font-mono text-muted-foreground pt-1 border-t border-border/40 flex justify-between">
                    <span>Input: 10 mV</span>
                    <span className="text-primary font-medium">Gain: {heroCalculations.av.toFixed(1)} V/V</span>
                  </div>
                </div>

                {/* Oscilloscope Waveform Card */}
                <div className="border border-border/60 rounded-lg p-3 bg-card/60 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
                      <Activity className="w-3 h-3 text-primary" />
                      Transient response
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground">1 kHz</span>
                  </div>

                  {/* Oscilloscope Grid & Live Dynamic Sine Wave */}
                  <div className="h-28 rounded bg-background border border-border/60 relative overflow-hidden flex items-center justify-center p-1">
                    <svg viewBox="0 0 160 80" className="w-full h-full" fill="none">
                      {/* Grid lines */}
                      <line x1="0" y1="20" x2="160" y2="20" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      <line x1="0" y1="40" x2="160" y2="40" stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="2 2" />
                      <line x1="0" y1="60" x2="160" y2="60" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      <line x1="40" y1="0" x2="40" y2="80" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      <line x1="80" y1="0" x2="80" y2="80" stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="2 2" />
                      <line x1="120" y1="0" x2="120" y2="80" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

                      {/* Vin: small reference wave */}
                      <path
                        d="M0 40 Q20 34, 40 40 T80 40 T120 40 T160 40"
                        stroke="#94a3b8"
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                      />

                      {/* Vout: inverted amplified signal with height dynamically scaled by voutPk */}
                      {(() => {
                        const maxWaveHeight = 32;
                        const waveHeight = Math.min(maxWaveHeight, Math.max(2, (heroCalculations.voutPk / 1000) * 32));
                        const yTop = 40 + waveHeight;
                        const yBot = 40 - waveHeight;
                        return (
                          <path
                            d={`M0 40 Q20 ${yTop.toFixed(1)}, 40 40 T80 40 T120 40 T160 40`}
                            stroke="#10b981"
                            strokeWidth="2"
                            className="transition-all duration-75"
                          />
                        );
                      })()}
                    </svg>

                    <div className="absolute bottom-1 right-2 flex items-center gap-2 text-[9px] font-mono">
                      <span className="text-muted-foreground">-- V_in</span>
                      <span className="text-primary font-medium">― V_out</span>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-muted-foreground pt-1 border-t border-border/40 flex justify-between">
                    <span>V_in = 10 mV</span>
                    <span className="text-primary font-medium">V_out = {heroCalculations.voutPk.toFixed(0)} mV</span>
                  </div>
                </div>
              </div>

              {/* Preview Footer: Computed DC Bias Strip */}
              <div className="px-4 py-2 bg-secondary/30 border-t border-border/60 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-muted-foreground block">Collector voltage</span>
                  <span className="font-mono text-foreground font-medium text-xs">
                    V_CE = {heroCalculations.vce.toFixed(2)} V
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Collector current</span>
                  <span className="font-mono text-foreground font-medium text-xs">
                    I_C = {heroCalculations.icMa.toFixed(3)} mA
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Transconductance</span>
                  <span className="font-mono text-primary font-medium text-xs">
                    g_m = {heroCalculations.gmMs.toFixed(1)} mS
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Foot: Clean Scroll Anchor (House Rule 3: Anchored tile) */}
        <div className="max-w-6xl mx-auto w-full pt-4 flex items-center justify-between text-xs text-muted-foreground/80 border-t border-border/30">
          <span className="font-mono text-[11px]">FluxLab Simulation Environment</span>
          <button
            type="button"
            onClick={() => {
              document.getElementById('circuits')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="flex items-center gap-1.5 hover:text-foreground transition-colors group cursor-pointer"
          >
            <span>Explore circuit library</span>
            <ChevronDown className="w-3.5 h-3.5 group-hover:translate-y-0.5 transition-transform" />
          </button>
        </div>
      </section>

      {/* Circuit Library Catalog Section (House Rule 3: Second Screen) */}
      <section id="circuits" className="min-h-[100svh] py-14 px-4 sm:px-8 border-b border-border/60 flex flex-col justify-start">
        <div className="max-w-6xl mx-auto w-full space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-border/60">
            <div>
              <h2 className="text-base font-medium text-foreground tracking-tight">
                Circuit library
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Select a topology to launch interactive simulation and mathematical analysis
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Filter circuits by name or type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 pl-8 text-xs bg-card/60"
              />
            </div>
          </div>

          {/* Category Filter Pills with Item Counts */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`text-xs px-3 py-1 rounded transition-all duration-150 ease-out whitespace-nowrap active:scale-[0.98] ${
                selectedCategory === 'all'
                  ? 'bg-secondary text-foreground font-medium border border-border'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
              }`}
            >
              All circuits ({circuitList.length})
            </button>
            {categories.map((cat) => {
              const count = circuitList.filter((c) => c.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs px-3 py-1 rounded transition-all duration-150 ease-out whitespace-nowrap active:scale-[0.98] ${
                    selectedCategory === cat
                      ? 'bg-secondary text-foreground font-medium border border-border'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
                  }`}
                >
                  {cat.replace(/_/g, ' ')} ({count})
                </button>
              );
            })}
          </div>

          {/* Circuits Grid with Micro-Interactions (House Rule 5) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 pt-2">
            {filteredCircuits.map((circuit) => (
              <Link
                key={circuit.id}
                to={`/circuit/${circuit.id}`}
                className="group p-4 rounded-lg border border-border/60 bg-card/60 hover:bg-secondary/40 hover:border-border hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-150 ease-out flex flex-col justify-between shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-muted-foreground px-1.5 py-0.5 rounded bg-secondary/60">
                      {circuit.category.replace(/_/g, ' ')}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/60 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <h3 className="text-xs font-medium text-foreground tracking-tight group-hover:text-primary transition-colors">
                    {circuit.name}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {circuit.description}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-border/40 flex items-center justify-between text-[11px] font-mono text-muted-foreground/75">
                  <span>{circuit.componentCount ? `${circuit.componentCount} components` : 'Analog circuit'}</span>
                  <span>{circuit.hasDcBias ? 'DC + AC' : 'AC only'}</span>
                </div>
              </Link>
            ))}
          </div>

          {filteredCircuits.length === 0 && (
            <div className="py-12 text-center text-xs text-muted-foreground border border-dashed border-border/60 rounded-lg">
              No circuit matched "{searchQuery}".
            </div>
          )}
        </div>
      </section>

      {/* Calibrated Instrument Architecture Section (House Rule 3: Third Screen) */}
      <section className="py-16 px-4 sm:px-8 border-b border-border/60 bg-card/20">
        <div className="max-w-6xl mx-auto w-full space-y-8">
          <div>
            <span className="text-xs font-mono text-primary uppercase tracking-wider block mb-1">
              Architecture & Method
            </span>
            <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-foreground">
              Calibrated instrument design for analog electronics
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-2xl leading-relaxed">
              Engineered with physical component models, analytical symbolic equations, and interactive oscilloscopes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-lg border border-border/60 bg-card/50 space-y-3">
              <div className="w-8 h-8 rounded bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
                <Columns className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-medium text-foreground tracking-tight">
                Multi-mode Ergonomics
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Seamlessly toggle between a 3-pane resizable Workbench, an all-in-one 2×2 Studio canvas, and focused single-tab navigation.
              </p>
            </div>

            <div className="p-5 rounded-lg border border-border/60 bg-card/50 space-y-3">
              <div className="w-8 h-8 rounded bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-medium text-foreground tracking-tight">
                Step-by-Step KaTeX Derivations
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Inspect Thévenin equivalents, transconductance formulas, and operating-point equations with live parameter values substituted step by step.
              </p>
            </div>

            <div className="p-5 rounded-lg border border-border/60 bg-card/50 space-y-3">
              <div className="w-8 h-8 rounded bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
                <LineChart className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-medium text-foreground tracking-tight">
                Waveforms & Plotly Engine
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Study Bode magnitude, phase response, time-domain transient waveforms, and transistor I-V characteristic curves with interactive cursors.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-8 text-xs text-muted-foreground/75 border-t border-border/60 bg-card/30">
        <div className="max-w-6xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-primary/10 border border-primary/40 flex items-center justify-center">
              <span className="text-primary font-mono text-[9px] font-bold">FL</span>
            </div>
            <span className="font-medium text-foreground">FluxLab</span>
            <span className="text-border">|</span>
            <span>Electronic Circuit Simulator</span>
          </div>
          <span className="font-mono text-[11px]">Calibrated instrument design</span>
        </div>
      </footer>
    </div>
  );
}

import * as React from 'react';
import { Link } from 'react-router-dom';
import { circuitList } from '@/circuits';
import {
  ArrowRight,
  Cpu,
  Activity,
  Sliders,
  Sigma,
  Search,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function Home() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');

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
      {/* Top Header */}
      <header className="h-12 border-b border-border/60 px-4 sm:px-8 flex items-center justify-between bg-card/30 shrink-0">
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
            className="h-7 text-xs px-3 font-normal"
            onClick={() => {
              document.getElementById('circuits')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Browse circuits
          </Button>
        </nav>
      </header>

      {/* Hero Section: Asymmetric Split */}
      <section className="border-b border-border/60 py-12 sm:py-20 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: Calm, Concrete Technical Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-secondary/50 border border-border/60 text-xs text-muted-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span>Interactive circuit simulation</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-foreground leading-[1.12]">
                Electronic circuit analysis with live mathematical derivations
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
                Simulate BJT amplifier stages, biasing topologies, and AC frequency responses.
                Inspect component values in real time with step-by-step analytical equations and oscilloscope waveforms.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="default" className="h-9 px-4 text-xs font-normal">
                <Link to={`/circuit/${featuredCircuit.id}`}>
                  Launch circuit lab
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="default"
                className="h-9 px-4 text-xs font-normal bg-card/60"
                onClick={() => {
                  document.getElementById('circuits')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Browse all {circuitList.length} circuits
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border/40 text-xs text-muted-foreground">
              <div>
                <span className="font-mono font-medium text-foreground block text-sm">20+</span>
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

          {/* Right: Live Interactive Workbench Preview Moment */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-border/70 bg-card/80 shadow-sm overflow-hidden flex flex-col">
              {/* Preview Window Header */}
              <div className="px-4 py-2.5 bg-secondary/40 border-b border-border/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-border" />
                    <div className="w-2.5 h-2.5 rounded-full bg-border" />
                    <div className="w-2.5 h-2.5 rounded-full bg-border" />
                  </div>
                  <span className="text-xs font-mono font-medium text-foreground ml-2">
                    BJT Common-Emitter Amplifier
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <span className="text-[11px] font-mono text-primary">Active Q-point</span>
                </div>
              </div>

              {/* Preview Content: Mini Schematic & Waveform */}
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-background/50">
                {/* Schematic Card */}
                <div className="border border-border/60 rounded-lg p-3 bg-card/60 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
                      <Cpu className="w-3 h-3 text-primary" />
                      Topology: Voltage Divider
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground">β = 100</span>
                  </div>

                  {/* SVG Circuit Graphic */}
                  <div className="h-32 flex items-center justify-center py-2">
                    <svg viewBox="0 0 200 120" className="w-full h-full" fill="none">
                      {/* VCC rail */}
                      <line x1="20" y1="15" x2="180" y2="15" stroke="#cbd5e1" strokeWidth="1.5" />
                      <circle cx="100" cy="15" r="2.5" fill="#10b981" />
                      <text x="100" y="10" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">VCC = 12V</text>

                      {/* R1 and RC */}
                      <path d="M50 15 V30 L46 34 L54 38 L46 42 L54 46 L46 50 L50 54 V65" stroke="#10b981" strokeWidth="1.5" />
                      <text x="25" y="45" fill="#f0f2f5" fontSize="8" fontFamily="monospace">R1=47k</text>

                      <path d="M150 15 V30 L146 34 L154 38 L146 42 L154 46 L146 50 L150 54 V65" stroke="#10b981" strokeWidth="1.5" />
                      <text x="160" y="45" fill="#f0f2f5" fontSize="8" fontFamily="monospace">RC=2.2k</text>

                      {/* Transistor */}
                      <circle cx="150" cy="75" r="14" stroke="#10b981" strokeWidth="1.5" />
                      <line x1="85" y1="75" x2="142" y2="75" stroke="#cbd5e1" strokeWidth="1.5" />
                      <line x1="142" y1="67" x2="142" y2="83" stroke="#10b981" strokeWidth="2" />
                      <line x1="142" y1="70" x2="150" y2="65" stroke="#10b981" strokeWidth="1.5" />
                      <line x1="142" y1="80" x2="150" y2="85" stroke="#10b981" strokeWidth="1.5" />
                      <polygon points="150,85 145,83 147,79" fill="#10b981" />

                      {/* R2 and RE */}
                      <path d="M50 65 V72 L46 76 L54 80 L46 84 L54 88 L46 92 L50 96 V105" stroke="#10b981" strokeWidth="1.5" />
                      <text x="25" y="85" fill="#f0f2f5" fontSize="8" fontFamily="monospace">R2=10k</text>

                      <path d="M150 85 V90 L146 94 L154 98 L146 102 L154 106 L146 110 L150 114 V120" stroke="#10b981" strokeWidth="1.5" />
                      <text x="160" y="105" fill="#f0f2f5" fontSize="8" fontFamily="monospace">RE=1k</text>
                    </svg>
                  </div>

                  <div className="text-[11px] font-mono text-muted-foreground pt-1 border-t border-border/40 flex justify-between">
                    <span>Input: 10 mV</span>
                    <span className="text-primary">Gain: -89.2 V/V</span>
                  </div>
                </div>

                {/* Oscilloscope Waveform Card */}
                <div className="border border-border/60 rounded-lg p-3 bg-card/60 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
                      <Activity className="w-3 h-3 text-primary" />
                      Transient response
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground">1 kHz</span>
                  </div>

                  {/* Oscilloscope Grid & Waveform */}
                  <div className="h-32 rounded bg-background border border-border/60 relative overflow-hidden flex items-center justify-center p-1">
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
                        d="M0 40 Q20 30, 40 40 T80 40 T120 40 T160 40"
                        stroke="#94a3b8"
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                      />

                      {/* Vout: inverted amplified signal */}
                      <path
                        d="M0 40 Q20 70, 40 40 T80 40 T120 40 T160 40"
                        stroke="#10b981"
                        strokeWidth="2"
                      />
                    </svg>

                    <div className="absolute bottom-1 right-2 flex items-center gap-2 text-[9px] font-mono">
                      <span className="text-muted-foreground">-- V_in</span>
                      <span className="text-primary font-medium">― V_out</span>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-muted-foreground pt-1 border-t border-border/40 flex justify-between">
                    <span>V_in = 10 mV</span>
                    <span className="text-primary">V_out = 892 mV</span>
                  </div>
                </div>
              </div>

              {/* Preview Footer: Computed DC Bias Strip */}
              <div className="px-4 py-2.5 bg-secondary/30 border-t border-border/60 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-[11px] text-muted-foreground block">Collector voltage</span>
                  <span className="font-mono text-foreground font-medium">V_CE = 7.871 V</span>
                </div>
                <div>
                  <span className="text-[11px] text-muted-foreground block">Collector current</span>
                  <span className="font-mono text-foreground font-medium">I_C = 1.286 mA</span>
                </div>
                <div>
                  <span className="text-[11px] text-muted-foreground block">Transconductance</span>
                  <span className="font-mono text-primary font-medium">g_m = 49.47 mS</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Circuit Library Catalog */}
      <section id="circuits" className="max-w-6xl mx-auto px-4 sm:px-8 py-12 flex-1 w-full space-y-6">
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

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`text-xs px-3 py-1 rounded transition-colors whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-secondary text-foreground font-medium border border-border'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
            }`}
          >
            All circuits ({circuitList.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs px-3 py-1 rounded transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-secondary text-foreground font-medium border border-border'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
              }`}
            >
              {cat.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        {/* Circuits Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 pt-2">
          {filteredCircuits.map((circuit) => (
            <Link
              key={circuit.id}
              to={`/circuit/${circuit.id}`}
              className="group p-4 rounded-lg border border-border/60 bg-card/60 hover:bg-secondary/40 hover:border-border transition-colors flex flex-col justify-between"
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
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 py-6 px-4 sm:px-8 text-center text-xs text-muted-foreground/75 flex flex-col sm:flex-row items-center justify-between gap-2 max-w-6xl mx-auto w-full">
        <span>FluxLab — Electronic circuit simulator</span>
        <span className="font-mono text-[11px]">Calibrated instrument design</span>
      </footer>
    </div>
  );
}

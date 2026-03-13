import { Link } from "react-router-dom";
import { circuitList } from "@/circuits";
import { ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const categories = Array.from(new Set(circuitList.map((c) => c.category)));

  return (
    <div className="min-h-screen text-foreground" style={{ backgroundColor: 'hsl(222, 47%, 5%)' }}>
      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-[100dvh] flex flex-col justify-center">
        {/* Subtle grid background */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{
            backgroundImage: 'linear-gradient(hsl(210, 40%, 60%) 1px, transparent 1px), linear-gradient(90deg, hsl(210, 40%, 60%) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        {/* Background glow — top right, smaller */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[10%] right-[10%] w-[350px] h-[350px] rounded-full bg-primary/10 blur-[120px] opacity-60" />
          <div className="absolute top-[5%] right-[25%] w-[200px] h-[200px] rounded-full bg-accent/8 blur-[100px] opacity-45" />
        </div>

        <div className="relative max-w-5xl mx-auto w-full px-6 text-center space-y-8 -mt-16">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-secondary/40 px-4 py-1.5 text-xs font-mono uppercase tracking-widest text-muted-foreground">
            <Zap className="w-3.5 h-3.5 text-primary" />
            Circuit Simulator
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.15]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Understand Circuits,
            <br />
            <span className="text-primary">Not Just Simulate Them.</span>
          </h1>

          {/* Subtext */}
          <p className="max-w-xl mx-auto text-base md:text-lg text-muted-foreground leading-relaxed">
            Interactive circuit analysis with step-by-step derivations and live graphs.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Button
              size="lg"
              className="font-mono text-sm tracking-wide px-8"
              onClick={() => {
                document.getElementById('circuits')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Explore Circuits
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      {/* Circuit Library */}
      <section id="circuits" className="max-w-6xl mx-auto px-6 py-14 md:py-20 space-y-10">
        <h2 className="text-xl font-mono font-semibold uppercase tracking-widest text-muted-foreground">
          Explore Example Circuits
        </h2>

        {categories.map((category) => (
          <div key={category} className="space-y-3">
            <h3 className="text-sm font-mono font-medium uppercase tracking-wider text-muted-foreground/70 border-b border-border/40 pb-1.5">
              {category}
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {circuitList
                .filter((c) => c.category === category)
                .map((circuit) => (
                  <Link
                    key={circuit.id}
                    to={`/circuit/${circuit.id}`}
                    className="group block rounded-lg border border-border/40 bg-card/20 backdrop-blur-md hover:bg-card/40 hover:border-primary/40 transition-all duration-300 hover:shadow-[0_0_20px_-6px_hsl(var(--primary)/0.15)]"
                  >
                    {/* Color bar */}
                    <div className="h-1 rounded-t-lg bg-gradient-to-r from-primary/30 to-accent/20 group-hover:from-primary/60 group-hover:to-accent/40 transition-all" />

                    <div className="p-4 pt-7 space-y-2">
                      <h4 className="text-sm font-mono font-medium leading-snug tracking-tight group-hover:text-primary transition-colors line-clamp-2">
                        {circuit.name}
                      </h4>
                      <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                        {circuit.description}
                      </p>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        ))}
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-6 text-center">
        <span className="text-xs font-mono text-muted-foreground/50 tracking-wider">
          FluxLab — Built for learning
        </span>
      </footer>
    </div>
  );
}

import { Link } from "react-router-dom";
import { circuitList } from "@/circuits";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  const categories = Array.from(new Set(circuitList.map((c) => c.category)));

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex items-center gap-4 border-b border-border pb-6">
          <div className="flex flex-col">
            <h1 className="text-3xl font-mono font-bold text-primary tracking-wide">
              FluxLab
            </h1>
            <span className="text-muted-foreground font-mono text-sm">
              CIRCUIT SIMULATOR
            </span>
          </div>
        </header>

        <main className="space-y-12">
          {categories.map((category) => (
            <section key={category} className="space-y-4">
              <h2 className="text-xl font-mono font-semibold uppercase tracking-widest text-muted-foreground border-b border-border pb-2">
                {category}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {circuitList
                  .filter((c) => c.category === category)
                  .map((circuit) => (
                    <Link key={circuit.id} to={`/circuit/${circuit.id}`} className="block group">
                      <Card className="h-full transition-colors hover:border-primary/50 bg-card">
                        <CardHeader>
                          <CardTitle className="text-lg font-mono tracking-tight group-hover:text-primary transition-colors">
                            {circuit.name}
                          </CardTitle>
                          <CardDescription className="text-xs uppercase tracking-wider font-mono">
                            {circuit.category}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">
                            Explore interactive derivations, parameters, and plots for this circuit.
                          </p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
              </div>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
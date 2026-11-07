import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Cpu, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground p-6">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto text-primary">
          <Cpu className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider block">
            HTTP 404
          </span>
          <h1 className="text-2xl font-medium text-foreground tracking-tight">
            Circuit topology not found
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            The requested circuit route <code className="font-mono text-xs bg-secondary/60 px-1.5 py-0.5 rounded text-foreground">{location.pathname}</code> does not exist in the FluxLab simulation library.
          </p>
        </div>

        <div className="pt-2">
          <Button asChild size="default" className="text-xs h-9 px-4 gap-2 font-normal">
            <Link to="/">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to circuit library</span>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

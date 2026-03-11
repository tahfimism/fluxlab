import { useParams } from 'react-router-dom';
import { CircuitLab } from '@/components/CircuitLab';

const Index = () => {
  const { circuitId } = useParams();
  // Pass the key to force re-mounting and re-initializing the useCircuitSolver hook when route changes
  return <CircuitLab key={circuitId} defaultCircuitId={circuitId} />;
};

export default Index;

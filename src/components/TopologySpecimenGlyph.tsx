import * as React from 'react';

interface TopologySpecimenGlyphProps {
  circuitId: string;
  category: string;
  className?: string;
  isHovered?: boolean;
}

/**
 * TopologySpecimenGlyph
 * Renders an authentic, vector-accurate hairline schematic silhouette
 * for each analog circuit archetype in FluxLab's Topology Atlas.
 */
export function TopologySpecimenGlyph({ circuitId, category, className = '', isHovered = false }: TopologySpecimenGlyphProps) {
  const strokeColor = isHovered ? '#10b981' : '#64748b';
  const wireColor = isHovered ? '#94a3b8' : '#475569';
  const accentColor = isHovered ? '#34d399' : '#0ea5e9';

  const id = circuitId.toLowerCase();

  if (id.includes('diode')) {
    return (
      <div className={`w-16 h-12 flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 64 48" className="w-full h-full" fill="none">
          {/* Diode V-I curve */}
          <line x1="8" y1="40" x2="56" y2="40" stroke="#334155" strokeWidth="1" />
          <line x1="20" y1="8" x2="20" y2="44" stroke="#334155" strokeWidth="1" />
          <path
            d="M 8 40 L 32 40 Q 36 40 40 28 L 46 8"
            stroke={accentColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Miniature diode symbol */}
          <polygon points="46,30 38,25 38,35" fill={strokeColor} />
          <line x1="46" y1="25" x2="46" y2="35" stroke={strokeColor} strokeWidth="1.2" />
        </svg>
      </div>
    );
  }

  if (id.includes('filter') || id.includes('low_pass') || category === 'filter') {
    return (
      <div className={`w-16 h-12 flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 64 48" className="w-full h-full" fill="none">
          {/* Bode -20dB/dec magnitude curve */}
          <line x1="8" y1="40" x2="56" y2="40" stroke="#334155" strokeWidth="1" />
          <line x1="8" y1="12" x2="56" y2="12" stroke="#334155" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="32" y1="10" x2="32" y2="42" stroke="#334155" strokeWidth="1" strokeDasharray="1 2" />
          <path
            d="M 8 12 L 26 12 Q 32 14 38 24 L 56 40"
            stroke={accentColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (id.includes('characteristics')) {
    return (
      <div className={`w-16 h-12 flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 64 48" className="w-full h-full" fill="none">
          {/* Family of IC-VCE curves */}
          <line x1="8" y1="40" x2="56" y2="40" stroke="#334155" strokeWidth="1" />
          <line x1="12" y1="8" x2="12" y2="42" stroke="#334155" strokeWidth="1" />
          <path d="M 12 40 Q 18 32 54 32" stroke={wireColor} strokeWidth="1.2" />
          <path d="M 12 40 Q 18 22 54 22" stroke={wireColor} strokeWidth="1.2" />
          <path d="M 12 40 Q 18 12 54 12" stroke={accentColor} strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  if (id.includes('cascode')) {
    return (
      <div className={`w-16 h-12 flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 64 48" className="w-full h-full" fill="none">
          {/* Stacked CE-CB pair */}
          <line x1="32" y1="4" x2="32" y2="12" stroke={wireColor} strokeWidth="1.2" />
          <circle cx="32" cy="18" r="6" stroke={strokeColor} strokeWidth="1.2" />
          <line x1="32" y1="24" x2="32" y2="28" stroke={accentColor} strokeWidth="1.2" />
          <circle cx="32" cy="34" r="6" stroke={strokeColor} strokeWidth="1.2" />
          <line x1="32" y1="40" x2="32" y2="46" stroke={wireColor} strokeWidth="1.2" />
        </svg>
      </div>
    );
  }

  if (id.includes('darlington')) {
    return (
      <div className={`w-16 h-12 flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 64 48" className="w-full h-full" fill="none">
          {/* Darlington dual pair */}
          <line x1="26" y1="8" x2="48" y2="8" stroke={wireColor} strokeWidth="1.2" />
          <circle cx="24" cy="20" r="6" stroke={strokeColor} strokeWidth="1.2" />
          <circle cx="44" cy="28" r="6" stroke={strokeColor} strokeWidth="1.2" />
          <line x1="26" y1="24" x2="40" y2="28" stroke={accentColor} strokeWidth="1.2" />
          <line x1="46" y1="34" x2="46" y2="44" stroke={wireColor} strokeWidth="1.2" />
        </svg>
      </div>
    );
  }

  if (id.includes('emitter_follower') || id.includes('emitterfollower')) {
    return (
      <div className={`w-16 h-12 flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 64 48" className="w-full h-full" fill="none">
          {/* Common-Collector Buffer */}
          <line x1="32" y1="4" x2="32" y2="16" stroke={wireColor} strokeWidth="1.2" />
          <circle cx="32" cy="24" r="7" stroke={strokeColor} strokeWidth="1.2" />
          <line x1="16" y1="24" x2="27" y2="24" stroke={wireColor} strokeWidth="1.2" />
          <line x1="35" y1="31" x2="35" y2="44" stroke={accentColor} strokeWidth="1.5" />
          <line x1="35" y1="38" x2="52" y2="38" stroke={accentColor} strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  // Default: Common-Emitter with Transistor Symbol
  return (
    <div className={`w-16 h-12 flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 64 48" className="w-full h-full" fill="none">
        {/* VCC to RC */}
        <line x1="34" y1="4" x2="34" y2="16" stroke={wireColor} strokeWidth="1.2" />
        {/* BJT Circle */}
        <circle cx="30" cy="24" r="7" stroke={strokeColor} strokeWidth="1.2" />
        {/* Base lead */}
        <line x1="14" y1="24" x2="25" y2="24" stroke={wireColor} strokeWidth="1.2" />
        {/* Collector lead out */}
        <line x1="34" y1="16" x2="34" y2="19" stroke={accentColor} strokeWidth="1.5" />
        <line x1="34" y1="16" x2="50" y2="16" stroke={accentColor} strokeWidth="1.2" />
        {/* Emitter lead to ground */}
        <line x1="34" y1="29" x2="34" y2="44" stroke={wireColor} strokeWidth="1.2" />
      </svg>
    </div>
  );
}

/**
 * Returns clean engineering specifications and governing formulas for each circuit.
 */
export function getSpecimenSpec(circuitId: string) {
  const id = circuitId.toLowerCase();

  if (id.includes('diode')) {
    return {
      formula: 'I_D = I_S (e^{\\frac{V_D}{n V_T}} - 1)',
      family: 'Devices & Physics',
      archetype: 'PN Junction',
      gain: 'Non-linear V-I',
      zIn: 'Dynamic r_d',
    };
  }

  if (id.includes('filter') || id.includes('low_pass')) {
    return {
      formula: 'f_c = \\frac{1}{2\\pi R C}',
      family: 'Passive Filters',
      archetype: '1st-Order Low-Pass',
      gain: '0 dB pass / -20 dB/dec',
      zIn: 'R + 1/(sC)',
    };
  }

  if (id.includes('cascode')) {
    return {
      formula: 'A_v \\approx -g_{m1} R_C',
      family: 'Amplifiers & RF',
      archetype: 'CE-CB Stack',
      gain: 'High Av, High BW',
      zIn: 'r_{\\pi 1}',
    };
  }

  if (id.includes('darlington')) {
    return {
      formula: '\\beta_{\\text{eff}} \\approx \\beta_1 \\cdot \\beta_2',
      family: 'Amplifiers & RF',
      archetype: 'Compound High-β',
      gain: 'High Current Gain',
      zIn: '\\beta_1 \\beta_2 R_E',
    };
  }

  if (id.includes('emitter_follower') || id.includes('emitterfollower')) {
    return {
      formula: 'A_v \\approx 1, \\quad Z_{\\text{out}} \\approx \\frac{1}{g_m}',
      family: 'Buffers & Drivers',
      archetype: 'Common-Collector',
      gain: 'Unity Gain (~0 dB)',
      zIn: 'High (\\beta R_E)',
    };
  }

  if (id.includes('common_base') || id.includes('commonbase')) {
    return {
      formula: 'A_v = g_m R_C, \\quad Z_{\\text{in}} \\approx \\frac{1}{g_m}',
      family: 'Amplifiers & RF',
      archetype: 'Common-Base',
      gain: 'Non-inverting Av',
      zIn: 'Low (1/g_m)',
    };
  }

  if (id.includes('feedback')) {
    return {
      formula: 'A_v \\approx -\\frac{R_F}{R_S}',
      family: 'Biasing & Stability',
      archetype: 'Collector Feedback',
      gain: 'Stabilized Av',
      zIn: 'r_{\\pi} \\parallel (R_F / |A_v|)',
    };
  }

  if (id.includes('cascaded')) {
    return {
      formula: 'A_{vT} = A_{v1} \\cdot A_{v2}',
      family: 'Amplifiers & RF',
      archetype: 'Multi-Stage System',
      gain: 'Compound Voltage Gain',
      zIn: 'Z_{i1}',
    };
  }

  if (id.includes('characteristics')) {
    return {
      formula: 'I_C = \\beta I_B',
      family: 'Devices & Physics',
      archetype: 'Parametric Curve Tracer',
      gain: 'Transconductance',
      zIn: 'r_\\pi',
    };
  }

  // Default: Common-Emitter Amplifier
  return {
    formula: 'A_v = -g_m (R_C \\parallel R_L)',
    family: 'Amplifiers & RF',
    archetype: 'Common-Emitter',
    gain: 'High Av (180° Inverting)',
    zIn: 'R_1 \\parallel R_2 \\parallel r_\\pi',
  };
}

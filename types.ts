
export interface AnalysisResult {
  symmetry: {
    score: number;
    balance: string;
    description: string;
  };
  shape: {
    type: string;
    jawline: string;
    prominence: string;
    tip: string;
  };
  skin: {
    type: string;
    blemishCount: string;
    elasticity: string;
    tip: string;
  };
  eyes: {
    color: string;
    distance: string;
    description: string;
  };
  nose: {
    shape: string;
    details: string;
  };
  mouth: {
    fullness: string;
    details: string;
  };
  summary: string;
}

export type AppStep = 'landing' | 'upload' | 'processing' | 'preview' | 'report';

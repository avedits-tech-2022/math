import React from 'react';
import { VisualizerType } from '../../types';
import {
  Vectors3DVisualizer,
  LPPVisualizer,
  CalculusVisualizer,
  InverseTrigVisualizer,
} from './CoreVisualizers';
import {
  MatrixDeterminantVisualizer,
  ContinuityVisualizer,
  DiffEqVisualizer,
  RelationsVisualizer,
  ProbabilityBayesVisualizer,
} from './ExtendedVisualizers';

interface MathVisualizerProps {
  type: VisualizerType;
}

export const MathVisualizer: React.FC<MathVisualizerProps> = ({ type }) => {
  switch (type) {
    case 'vectors':
      return <Vectors3DVisualizer mode="vectors" />;
    case 'geometry3d':
      return <Vectors3DVisualizer mode="geometry3d" />;
    case 'lpp':
      return <LPPVisualizer />;
    case 'aod':
      return <CalculusVisualizer mode="aod" />;
    case 'integrals':
      return <CalculusVisualizer mode="integrals" />;
    case 'aoi':
      return <CalculusVisualizer mode="aoi" />;
    case 'itf':
      return <InverseTrigVisualizer />;
    case 'matrices':
    case 'determinants':
      return <MatrixDeterminantVisualizer />;
    case 'continuity':
      return <ContinuityVisualizer />;
    case 'diffeq':
      return <DiffEqVisualizer />;
    case 'relations':
      return <RelationsVisualizer />;
    case 'probability':
      return <ProbabilityBayesVisualizer />;
    default:
      return <CalculusVisualizer mode="aod" />;
  }
};

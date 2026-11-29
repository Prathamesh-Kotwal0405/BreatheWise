import { useContext } from 'react';
import { BreathwiseContext, type BreathwiseContextValue } from '../context/breathwiseContextValue';

/**
 * Accesses the Breathwise global state and actions inside BreathwiseProvider.
 */
export function useBreathwise(): BreathwiseContextValue {
  const ctx = useContext(BreathwiseContext);
  if (!ctx) {
    throw new Error('useBreathwise must be used inside a BreathwiseProvider');
  }
  return ctx;
}

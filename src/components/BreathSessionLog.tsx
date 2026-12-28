import React from 'react';
import { BreathingHistory, BreathLogEntry } from './BreathingHistory';

export type { BreathLogEntry };

export const BreathSessionLog: React.FC = () => {
  return <BreathingHistory />;
};

export { BreathingHistory };
export default BreathingHistory;

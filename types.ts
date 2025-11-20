export interface MessageCard {
  id: string;
  text: string;
  timestamp: string;
  x: number;
  y: number;
  theme: 'paper' | 'lcd';
}

export enum ProcessingState {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  PRINTING = 'PRINTING'
}


export type Mood = 'calm' | 'happy' | 'energetic' | 'stressed' | 'tired';

export type Votes = { [key in Mood]: number } & { total: number };

export type MoodColorMap = { [key in Mood]: [number, number, number] }; // H, S, L

export interface Particle {
  x: number;
  y: number;
  a: number; // angle
  s: number; // speed factor
  vx: number; // velocity x
  vy: number; // velocity y
}

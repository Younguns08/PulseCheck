
import type { Mood, MoodColorMap } from './types';

export const MOODS: Mood[] = ['calm', 'happy', 'energetic', 'stressed', 'tired'];

export const MOOD_EMOJIS: Record<Mood, string> = {
  calm: '😌',
  happy: '😊',
  energetic: '⚡',
  stressed: '😵‍💫',
  tired: '🥱',
};

export const MOOD_COLORS: MoodColorMap = {
  calm: [200, 40, 50],
  happy: [45, 90, 60],
  energetic: [20, 90, 60],
  stressed: [230, 50, 40],
  tired: [260, 40, 40],
};

export const STOKE_PROMPTS: string[] = [
  'Draw your mood using one continuous line.',
  'Pick a color that describes how you feel and fill a small area with it.',
  'Sketch something you saw on your way here today.',
  'Draw a shape that represents your current energy.',
  'Create a quick character that shows how you feel inside.',
  'In 30 seconds, draw without lifting your pen — feel the flow.'
];

export const INITIAL_VOTES = {
  calm: 0,
  happy: 0,
  energetic: 0,
  stressed: 0,
  tired: 0,
  total: 0,
};

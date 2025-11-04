import React, { useState, useCallback, useMemo, useEffect } from 'react';
import type { Mood, Votes } from './types';
import { MOODS, STOKE_PROMPTS, INITIAL_VOTES } from './constants';
import SidePanel from './components/SidePanel';
import CanvasStage from './components/CanvasStage';

const App: React.FC = () => {
  const [votes, setVotes] = useState<Votes>(INITIAL_VOTES);
  const [stokePrompt, setStokePrompt] = useState<string>('Press New Stoke to start.');
  const [isPanelVisible, setIsPanelVisible] = useState<boolean>(true);

  const handleVote = useCallback((mood: Mood) => {
    setVotes((prevVotes) => ({
      ...prevVotes,
      [mood]: prevVotes[mood] + 1,
      total: prevVotes.total + 1,
    }));
  }, []);

  const handleNewStoke = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * STOKE_PROMPTS.length);
    setStokePrompt(STOKE_PROMPTS[randomIndex]);
  }, []);

  const handleTogglePanel = useCallback(() => {
    setIsPanelVisible((prev) => !prev);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'b') {
        handleTogglePanel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleTogglePanel]);

  const { dominantMood, classMoodLabel } = useMemo(() => {
    if (votes.total === 0) {
      return { dominantMood: 'calm' as Mood, classMoodLabel: '—' };
    }

    const sorted = MOODS.map((key) => ({ key, value: votes[key] })).sort(
      (a, b) => b.value - a.value
    );

    const newDominantMood = sorted[0].key;
    const newClassMoodLabel =
      sorted[0].value === 0
        ? '—'
        : sorted[0].key + (sorted[1].value > 0 ? '-' + sorted[1].key : '');

    return { dominantMood: newDominantMood, classMoodLabel: newClassMoodLabel };
  }, [votes]);

  return (
    <div
      className={`grid h-screen transition-all duration-500 ease-in-out ${
        isPanelVisible ? 'grid-cols-[320px_1fr]' : 'grid-cols-[0px_1fr]'
      }`}
    >
      <div className="overflow-hidden">
        <SidePanel
          votes={votes}
          onVote={handleVote}
          stokePrompt={stokePrompt}
          onNewStoke={handleNewStoke}
        />
      </div>
      <div className="min-w-0">
        <CanvasStage
            dominantMood={dominantMood}
            classMoodLabel={classMoodLabel}
            onTogglePanel={handleTogglePanel}
            isBreathingMode={!isPanelVisible}
        />
      </div>
    </div>
  );
};

export default App;

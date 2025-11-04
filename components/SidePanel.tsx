
import React from 'react';
import type { Mood, Votes } from '../types';
import { MOODS, MOOD_EMOJIS } from '../constants';

interface SidePanelProps {
  votes: Votes;
  onVote: (mood: Mood) => void;
  stokePrompt: string;
  onNewStoke: () => void;
}

const SidePanel: React.FC<SidePanelProps> = ({ votes, onVote, stokePrompt, onNewStoke }) => {
  const totalVotes = Math.max(1, votes.total);

  return (
    <aside className="bg-white/5 border-r border-white/5 p-4 flex flex-col gap-4 overflow-y-auto">
      <h2 className="mt-0 mb-0 text-lg font-bold">PulseCheck</h2>
      <div className="flex flex-col gap-2">
        {MOODS.map((mood) => (
          <div
            key={mood}
            onClick={() => onVote(mood)}
            className="flex items-center justify-between p-3 border border-white/10 rounded-xl cursor-pointer transition-colors hover:bg-white/10"
          >
            <b className="font-bold text-sm capitalize">{MOOD_EMOJIS[mood]} {mood}</b>
            <span className="bg-black/30 px-2 py-0.5 rounded-md text-xs font-mono">{votes[mood]}</span>
          </div>
        ))}
      </div>
      <div>
        <h2 className="mt-0 mb-2 text-base font-semibold">Distribution</h2>
        <div className="flex flex-col gap-1">
          {MOODS.map((mood) => {
            const percentage = (votes[mood] / totalVotes) * 100;
            return (
              <div key={mood} className="flex items-center gap-2 text-sm text-slate-400 my-0.5">
                <span className="w-20 capitalize">{mood}</span>
                <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 to-green-300 shadow-[0_0_8px_theme(colors.sky.400)] transition-all duration-500 ease-out"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="bg-white/5 p-3 rounded-xl flex flex-col gap-3 mt-2">
        <h2 className="mt-0 mb-0 text-base font-semibold">⚡ Stoke Exercise</h2>
        <p className="text-sm text-slate-300 min-h-[40px]">{stokePrompt}</p>
        <button
          onClick={onNewStoke}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/[.12] text-slate-100 cursor-pointer hover:bg-white/10 transition-colors"
        >
          New Stoke
        </button>
      </div>
    </aside>
  );
};

export default SidePanel;

import React, { useState } from 'react';
import {
  Trophy,
  Check,
  ChevronRight,
  X,
  Copy,
} from 'lucide-react';
import { CompletedWorkout } from '../types';
import { formatWorkoutForClipboard, copyToClipboard } from '../services/storage';

interface WorkoutSummaryModalProps {
  workout: CompletedWorkout | null;
  records: { name: string; weight: number; reps: number }[];
  onClose: () => void;
  onViewHistoryTab: () => void;
}

export const WorkoutSummaryModal: React.FC<WorkoutSummaryModalProps> = ({
  workout,
  records,
  onClose,
  onViewHistoryTab,
}) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  if (!workout) return null;

  const handleCopyWorkout = async () => {
    const text = formatWorkoutForClipboard(workout);
    const success = await copyToClipboard(text);
    setCopyStatus(success ? 'copied' : 'failed');
  };

  return (
    <div
      id="workout-summary-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn"
    >
      <div className="bg-[#141520] border border-[#282a3d] rounded-3xl max-w-sm w-full p-5 shadow-2xl space-y-4 my-auto">
        {/* Header Ribbon */}
        <div className="text-center space-y-1 relative">
          <button
            onClick={onClose}
            aria-label="Close workout summary"
            className="absolute -top-1 -right-1 p-1 rounded-xl text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-12 h-12 mx-auto rounded-2xl bg-theme-accent-bg border border-theme-border flex items-center justify-center text-theme-light shadow-lg">
            <Trophy className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black tracking-tight text-white mt-2">Workout Complete!</h2>
          <p className="text-xs text-slate-400">{workout?.title || 'Workout'}</p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-2 p-3.5 rounded-2xl bg-[#191a27] border border-[#292b3d] text-center">
          <div>
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">
              Duration
            </span>
            <span className="font-mono text-sm font-bold text-white mt-0.5 block">
              {workout.durationFormatted}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">
              Volume
            </span>
            <span className="font-mono text-sm font-bold text-theme-light truncate mt-0.5 block">
              {workout.totalVolume.toLocaleString()}{' '}
              <span className="text-[10px] text-slate-400">{workout.unit}</span>
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">Sets</span>
            <span className="font-mono text-sm font-bold text-white mt-0.5 block">
              {workout.completedSetsCount}
            </span>
          </div>
        </div>

        {records.length > 0 && (
          <div className="space-y-2 rounded-2xl border border-emerald-800 bg-emerald-950/50 p-3" aria-label="Personal records">
            <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-300">
              <Trophy className="h-4 w-4" /> New PR
            </h3>
            <ul className="space-y-1 text-sm text-emerald-100">
              {records.map(({ name, weight, reps }) => (
                <li key={name}>{name} · {weight} {workout.unit} × {reps} reps</li>
              ))}
            </ul>
          </div>
        )}

        {/* Exercises Summary Pill row */}
        <div className="flex flex-wrap gap-1.5">
          {workout.exercises.map((ex, i) => (
            <span
              key={i}
              className="text-[10px] px-2.5 py-1 rounded-xl bg-[#191a27] border border-[#282a3d] text-slate-300 font-medium"
            >
              {ex.name} ({ex.sets.filter((s) => s.completed).length} sets)
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-1">
          <button
            onClick={onClose}
            className="w-full py-3.5 rounded-2xl btn-theme-primary font-black text-xs uppercase tracking-wider transition-all shadow-lg"
          >
            Done
          </button>

          {copyStatus === 'failed' && (
            <div className="space-y-1">
              <p role="status" className="text-xs text-slate-300">Select the workout text to copy it manually.</p>
              <textarea
                aria-label="Workout text"
                className="w-full rounded-xl bg-[#191a27] p-2 text-xs text-white"
                rows={5}
                readOnly
                value={formatWorkoutForClipboard(workout)}
                onFocus={(event) => event.currentTarget.select()}
              />
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleCopyWorkout}
              className="py-2.5 px-3 rounded-2xl bg-[#191a27] hover:bg-[#222436] border border-[#292b3d] text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              title="Copy workout name, date, and completed sets"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-theme-accent" />
                  <span className="text-theme-accent">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-theme-accent" />
                  <span>Copy Workout</span>
                </>
              )}
            </button>

            <button
              onClick={onViewHistoryTab}
              className="py-2.5 px-3 rounded-2xl bg-[#191a27] hover:bg-[#222436] border border-[#292b3d] text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
            >
              <span>History</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { exerciseProgress } from '../services/records';
import type { CompletedWorkout, WeightUnit } from '../types';

interface ExerciseProgressProps {
  name: string;
  workouts: CompletedWorkout[];
  unit: WeightUnit;
  onClose: () => void;
}

export function ExerciseProgress({ name, workouts, unit, onClose }: ExerciseProgressProps) {
  const dateLabel = (time: number) => new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const sessions = exerciseProgress(workouts, name, unit);
  const latest = sessions.at(-1);

  return (
    <section aria-label={`Progress for ${name}`} className="logx-panel space-y-3 rounded-2xl border border-theme-border bg-[#141520] p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-bold text-white">{name} progress</h3>
        <button className="min-h-11 px-2 text-sm text-theme-light" onClick={onClose}>Close</button>
      </div>
      <p className="text-sm text-slate-300">
        {latest ? `Latest best set: ${latest.weight} ${unit} × ${latest.reps} reps` : 'No completed sets yet.'}
      </p>
      {sessions.length > 1 && (
        <div className="h-52 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sessions} margin={{ top: 9, right: 15, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="#ffffff22" />
              <XAxis dataKey="time" tickFormatter={(time) => new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} tick={{ fill: '#cbd5e1', fontSize: 11 }} minTickGap={24} />
              <YAxis width={42} tick={{ fill: '#cbd5e1', fontSize: 11 }} unit={` ${unit}`} />
              <Tooltip labelFormatter={(time) => dateLabel(Number(time))} contentStyle={{ background: '#151922', borderColor: '#64748b' }}
                formatter={(value, _, item) => [`${value} ${unit} × ${item.payload.reps} reps`, 'Best set']} />
              <Line type="linear" dataKey="weight" stroke="var(--theme-accent)" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      {sessions.length === 1 && <p className="text-sm text-slate-400">Log another session with this exercise to see the chart.</p>}
      {sessions.length > 0 && (
        <details className="text-sm text-slate-300">
          <summary className="cursor-pointer text-theme-light">Session results</summary>
          <ul className="mt-2 space-y-1">
            {sessions.slice().reverse().map(({ time, weight, reps }, index) => (
              <li key={`${time}-${index}`}>{dateLabel(time)} · {weight} {unit} × {reps} reps</li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

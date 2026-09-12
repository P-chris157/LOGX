import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowUpRight, Check, Clock3, Dumbbell, Flame } from 'lucide-react';
import { db } from '../db/database';
import './HomePage.css';

type HomePageProps = {
  onOpenWorkout: () => void;
};

function formatElapsed(seconds: number) {
  if (seconds < 60) return 'Just started';

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function pluralize(count: number, singular: string, plural?: string) {
  if (count === 1) return `${count} ${singular}`;
  return `${count} ${plural ?? `${singular}s`}`;
}

export function HomePage({ onOpenWorkout }: HomePageProps) {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const activeWorkout = useLiveQuery(async () => {
    const workouts = await db.workouts.toArray();
    const active = workouts.find(w => !w.completedAt) ?? null;
    if (!active) return null;

    const workoutExercises = await db.workoutExercises.where('workoutId').equals(active.id).toArray();
    const workoutExerciseIds = workoutExercises.map(we => we.id);
    const sets = await db.sets.filter(s => workoutExerciseIds.includes(s.workoutExerciseId)).toArray();

    let startedAt = new Date();
    if (sets.length > 0) {
      const earliest = sets.map(s => s.completedAt).filter(Boolean).sort()[0];
      if (earliest) startedAt = new Date(earliest);
    }

    return {
      ...active,
      exerciseCount: workoutExercises.length,
      elapsedSeconds: Math.max(0, Math.floor((Date.now() - startedAt.getTime()) / 1000))
    };
  }, []);

  const weeklyStats = useLiveQuery(async () => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    const startStr = start.toISOString().slice(0, 10);

    const workouts = await db.workouts
      .filter(w => w.date >= startStr && !!w.completedAt)
      .toArray();

    const totalMinutes = workouts.reduce((sum, w) => sum + (w.duration ?? 0), 0);

    return {
      workouts: workouts.length,
      minutes: totalMinutes,
    };
  }, []);

  const recentWorkouts = useLiveQuery(async () => {
    const workouts = await db.workouts.orderBy('date').reverse().toArray();
    return workouts.filter(w => !!w.completedAt).slice(0, 3);
  }, []);

  const streak = useLiveQuery(async () => {
    const workouts = await db.workouts.orderBy('date').reverse().toArray();
    const completedDates = [...new Set(workouts.filter(w => !!w.completedAt).map(w => w.date))].sort().reverse();

    if (completedDates.length === 0) return 0;

    let count = 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);

    for (;;) {
      const iso = cursor.toISOString().slice(0, 10);

      if (completedDates.includes(iso)) {
        count++;
        cursor.setDate(cursor.getDate() - 1);
        continue;
      }

      if (count === 0) {
        cursor.setDate(cursor.getDate() - 1);
        const yesterday = cursor.toISOString().slice(0, 10);
        if (completedDates.includes(yesterday)) {
          count++;
          cursor.setDate(cursor.getDate() - 1);
          continue;
        }
      }

      break;
    }

    return count;
  }, []);

  const activeMeta = useMemo(() => {
    if (!activeWorkout) return null;

    const exerciseText = pluralize(activeWorkout.exerciseCount, 'exercise');
    const timeText = formatElapsed(activeWorkout.elapsedSeconds);

    return `${exerciseText} • ${timeText}`;
  }, [activeWorkout]);

  return (
    <div className="home-page">
      <header className="home-header">
        <div>
          <p className="home-kicker">Training log</p>
          <h1 className="home-title">LOGX<span>.</span></h1>
        </div>
        <div className="home-avatar" aria-label="Profile">C</div>
      </header>

      <p className="home-date">{today}</p>

      <section className="hero-card">
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-ring hero-ring-one" />
          <div className="hero-ring hero-ring-two" />
          <Dumbbell size={42} strokeWidth={1.5} />
        </div>

        <div className="hero-content">
          <div className="hero-badge">
            <span className="live-dot" />
            {activeWorkout ? 'Session in progress' : 'Ready when you are'}
          </div>

          <h2 className="hero-title">
            {activeWorkout ? activeWorkout.name : 'Make today count.'}
          </h2>

          <p className="hero-subtitle">
            {activeWorkout
              ? 'Your session is waiting. Pick up exactly where you left off.'
              : 'A focused workout starts with one logged set.'}
          </p>

          {activeMeta && <p className="hero-meta">{activeMeta}</p>}

          <button className="hero-button" onClick={onOpenWorkout}>
            <span>{activeWorkout ? 'Continue workout' : 'Start workout'}</span>
            <ArrowUpRight size={20} />
          </button>
        </div>
      </section>

      <section className="stats-section">
        <div className="section-row">
          <h3 className="section-title">This week</h3>
          <span className="section-caption">Last 7 days</span>
        </div>
        <div className="stats-grid two-up">
          <div className="stat-card">
            <div className="stat-icon"><Dumbbell size={18} /></div>
            <div className="stat-value">{weeklyStats?.workouts ?? 0}<span>sessions</span></div>
            <div className="stat-label">Workouts logged</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><Clock3 size={18} /></div>
            <div className="stat-value">{weeklyStats?.minutes ?? 0}<span>min</span></div>
            <div className="stat-label">Time under tension</div>
          </div>
        </div>
      </section>

      <section className="streak-card">
        <div className="streak-icon"><Flame size={22} /></div>
        <div className="streak-copy">
          <p>Current streak</p>
          <strong>{streak ?? 0} day{streak === 1 ? '' : 's'}</strong>
        </div>
        <div className="streak-track" aria-hidden="true"><span style={{ width: `${Math.min(100, ((streak ?? 0) / 7) * 100)}%` }} /></div>
      </section>

      <section className="recent-section">
        <div className="section-row">
          <h3 className="section-title">Recent activity</h3>
        </div>

        {recentWorkouts && recentWorkouts.length > 0 ? (
          recentWorkouts.map(workout => (
            <div key={workout.id} className="recent-workout-card">
              <div className="recent-workout-icon"><Check size={18} /></div>
              <div className="recent-workout-copy">
                <p className="recent-workout-title">{workout.name}</p>
                <p className="recent-workout-date">
                  {workout.date}
                  {workout.duration ? ` • ${workout.duration}m` : ''}
                </p>
              </div>
              <ArrowUpRight size={18} className="recent-workout-arrow" />
            </div>
          ))
        ) : (
          <div className="recent-empty">
            <div className="recent-empty-icon"><Dumbbell size={22} /></div>
            <p className="recent-empty-title">Your log starts here</p>
            <p className="recent-empty-subtitle">
              Start your first workout and your recent sessions will show up here.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

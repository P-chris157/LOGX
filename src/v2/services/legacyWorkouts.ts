import { db } from '../../db/database';
import { getSettings } from '../../utils/settings';
import type { ActiveExercise, CompletedWorkout, MuscleCategory } from '../types';

const categories = new Set<MuscleCategory>([
  'Chest', 'Back', 'Shoulders', 'Legs', 'Glutes', 'Calves',
  'Biceps', 'Triceps', 'Forearms', 'Core', 'Cardio',
]);

function categoryFor(group: string): MuscleCategory {
  const category = group.charAt(0).toUpperCase() + group.slice(1).toLowerCase();
  if (categories.has(category as MuscleCategory)) return category as MuscleCategory;
  if (/quad|hamstring|leg/i.test(group)) return 'Legs';
  return 'Core';
}

export async function readLegacyWorkouts(): Promise<CompletedWorkout[]> {
  const unit = getSettings().units === 'kg' ? 'kg' : 'lbs';
  return db.transaction('r', [db.workouts, db.workoutExercises, db.exercises, db.sets], async () => {
    const [workouts, workoutExercises, exercises, sets] = await Promise.all([
      db.workouts.toArray(), db.workoutExercises.toArray(), db.exercises.toArray(), db.sets.toArray(),
    ]);
    const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
    return workouts.flatMap((workout) => {
      if (!workout.completedAt) return [];
      const endTime = Date.parse(workout.completedAt);
      if (!Number.isFinite(endTime)) return [];
      const durationSeconds = Math.max(0, Math.round((workout.duration ?? 0) * 60));
      const entries: ActiveExercise[] = workoutExercises
        .filter((entry) => entry.workoutId === workout.id)
        .sort((a, b) => a.order - b.order)
        .map((entry) => {
          const exercise = exerciseById.get(entry.exerciseId);
          return {
            id: entry.id,
            exerciseId: entry.exerciseId,
            name: exercise?.name ?? 'Unknown exercise',
            category: categoryFor(exercise?.muscleGroup ?? ''),
            equipment: exercise?.equipment,
            sets: sets
              .filter((set) => set.workoutExerciseId === entry.id)
              .sort((a, b) => a.setNumber - b.setNumber)
              .map(({ id, setNumber, reps, weight }) => ({ id, setNumber, reps, weight, completed: true })),
          };
        });
      const completedSets = entries.flatMap((entry) => entry.sets);
      return [{
        id: `legacy:${workout.id}`,
        title: workout.name,
        startTime: endTime - durationSeconds * 1000,
        endTime,
        durationSeconds,
        durationFormatted: `${Math.floor(durationSeconds / 60)}m ${durationSeconds % 60}s`,
        totalVolume: completedSets.reduce((sum, set) => sum + Number(set.weight) * Number(set.reps), 0),
        unit,
        completedSetsCount: completedSets.length,
        exercises: entries,
      }];
    });
  });
}

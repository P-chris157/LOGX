import type { ActiveExercise, CompletedWorkout, WeightUnit } from '../types';

export function convertWeight(weight: number, from: WeightUnit, to: WeightUnit): number {
  if (from === to) return weight;
  const converted = from === 'kg' ? weight / 0.45359237 : weight * 0.45359237;
  return Math.round(converted * 100) / 100;
}

const exerciseKey = (name: string) => name.trim().toLowerCase();

function bestSet(exercises: ActiveExercise[], name: string) {
  return exercises
    .filter((exercise) => exerciseKey(exercise.name) === exerciseKey(name))
    .flatMap((exercise) => exercise.sets)
    .filter((set) => set.completed && typeof set.weight === 'number' && typeof set.reps === 'number' && set.reps > 0)
    .sort((a, b) => Number(b.weight) - Number(a.weight) || Number(b.reps) - Number(a.reps))[0];
}

export function exerciseProgress(workouts: CompletedWorkout[], name: string, unit: WeightUnit) {
  return workouts.flatMap((workout) => {
    const set = bestSet(workout.exercises, name);
    if (!set) return [];
    return [{ time: workout.endTime, weight: convertWeight(Number(set.weight), workout.unit, unit), reps: Number(set.reps) }];
  }).sort((a, b) => a.time - b.time);
}

export function workoutRecords(workout: CompletedWorkout, history: CompletedWorkout[]) {
  const names = new Map(workout.exercises.map((exercise) => [exerciseKey(exercise.name), exercise.name]));
  return [...names.values()].flatMap((name) => {
    const current = bestSet(workout.exercises, name);
    if (!current) return [];
    const previous = exerciseProgress(
      history.filter((entry) => entry.id !== workout.id && entry.endTime <= workout.startTime),
      name,
      workout.unit,
    ).sort((a, b) => b.weight - a.weight || b.reps - a.reps)[0];
    const weight = Number(current.weight);
    const reps = Number(current.reps);
    // Ignore small rounding differences when a previous session used different units.
    const difference = previous ? weight - previous.weight : 0;
    const improved = previous && (difference > 0.05 || (Math.abs(difference) <= 0.05 && reps > previous.reps));
    return improved ? [{ name, weight, reps }] : [];
  });
}

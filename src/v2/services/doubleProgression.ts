import {
  CompletedWorkout,
  ExerciseProgressionStatus,
  MuscleCategory,
  TrainingRoutine,
  WeightUnit,
} from '../types';
import { TRAINING_ROUTINES } from '../data/trainingPlans';

// Helper to parse rep range e.g. "8–10 reps" or "10–12 reps per leg" or "5–6 reps"
export function parseRepBracket(targetRepsStr: string): { minReps: number; maxReps: number } {
  const match = targetRepsStr.match(/(\d+)\s*[-–—]\s*(\d+)/);
  if (match) {
    return {
      minReps: parseInt(match[1], 10),
      maxReps: parseInt(match[2], 10),
    };
  }
  const singleMatch = targetRepsStr.match(/(\d+)/);
  if (singleMatch) {
    const val = parseInt(singleMatch[1], 10);
    return { minReps: val, maxReps: val };
  }
  return { minReps: 8, maxReps: 12 };
}

// Lookup or infer the target rep bracket for an exercise
export function getExerciseTargetRepBracket(
  exerciseName: string,
  category?: MuscleCategory
): { minReps: number; maxReps: number } {
  const normName = exerciseName.toLowerCase().trim();

  // 1. Exact match in training routines
  for (const routine of TRAINING_ROUTINES) {
    const found = routine.exercises.find(
      (e) => e.name.toLowerCase().trim() === normName
    );
    if (found && found.targetReps) {
      return parseRepBracket(found.targetReps);
    }
  }

  // 2. Substring match in training routines
  for (const routine of TRAINING_ROUTINES) {
    const found = routine.exercises.find((e) => {
      const eNorm = e.name.toLowerCase().trim();
      return normName.includes(eNorm) || eNorm.includes(normName);
    });
    if (found && found.targetReps) {
      return parseRepBracket(found.targetReps);
    }
  }

  // 3. Exercise pattern heuristics
  if (normName.includes('deadlift') && !normName.includes('romanian') && !normName.includes('rdl')) {
    return { minReps: 5, maxReps: 6 }; // Heavy deadlift
  }
  if (normName.includes('squat') && (normName.includes('back') || normName.includes('barbell'))) {
    return { minReps: 6, maxReps: 8 }; // Heavy back squat
  }
  if (
    normName.includes('bench press') ||
    normName.includes('overhead press') ||
    normName.includes('military press') ||
    normName.includes('chest-supported row') ||
    normName.includes('barbell row') ||
    normName.includes('bent-over row')
  ) {
    return { minReps: 8, maxReps: 10 }; // Primary compound presses & rows (Graduate at 10 reps!)
  }
  if (
    normName.includes('lateral raise') ||
    normName.includes('face pull') ||
    normName.includes('cable pushdown') ||
    normName.includes('triceps pushdown') ||
    normName.includes('extension') ||
    normName.includes('rear delt') ||
    normName.includes('calf') ||
    normName.includes('shrug')
  ) {
    return { minReps: 12, maxReps: 15 }; // Small muscle isolation (Graduate at 15 reps)
  }

  // Default hypertrophy range (e.g. curls, leg press, lunges, rdl, lat pulldown)
  return { minReps: 10, maxReps: 12 };
}

// Determine if an exercise is a heavy lower body compound
function isHeavyLowerCompound(name: string, category: MuscleCategory): boolean {
  const lower = name.toLowerCase();
  return (
    lower.includes('squat') ||
    lower.includes('deadlift') ||
    lower.includes('leg press') ||
    (category === 'Legs' && !lower.includes('curl') && !lower.includes('extension'))
  );
}

// Find previous session records for an exercise
export function getExerciseHistoryRecord(
  exerciseName: string,
  workoutsHistory: CompletedWorkout[]
) {
  if (!workoutsHistory || workoutsHistory.length === 0) return null;
  const sorted = [...workoutsHistory].sort((a, b) => b.endTime - a.endTime);

  for (const w of sorted) {
    const matched = w.exercises.find(
      (e) => e.name.toLowerCase().trim() === exerciseName.toLowerCase().trim()
    );
    if (matched && matched.sets && matched.sets.length > 0) {
      const validSets = matched.sets.filter(
        (s) => s.completed && typeof s.weight === 'number' && typeof s.reps === 'number' && s.reps > 0
      );
      if (validSets.length > 0) {
        return {
          workoutDate: w.endTime,
          unit: w.unit,
          sets: validSets,
          maxWeight: Math.max(...validSets.map((s) => Number(s.weight))),
          minWeight: Math.min(...validSets.map((s) => Number(s.weight))),
          avgReps:
            validSets.reduce((sum, s) => sum + Number(s.reps), 0) / validSets.length,
          allReps: validSets.map((s) => Number(s.reps)),
          repCount: validSets.length,
        };
      }
    }
  }
  return null;
}

// Evaluates double progression readiness and provides in-workout reminders
export function getExerciseProgressionStatus(
  exerciseName: string,
  category: MuscleCategory,
  workoutsHistory: CompletedWorkout[],
  unit: WeightUnit = 'lbs'
): ExerciseProgressionStatus {
  const { minReps, maxReps } = getExerciseTargetRepBracket(exerciseName, category);
  const isLower = isHeavyLowerCompound(exerciseName, category);
  const weightInc = unit === 'lbs' ? (isLower ? 10 : 5) : (isLower ? 5 : 2.5);
  const history = getExerciseHistoryRecord(exerciseName, workoutsHistory);

  if (!history || history.sets.length === 0) {
    return {
      isGraduated: false,
      minReps,
      maxReps,
      currentWeight: null,
      suggestedWeight: null,
      weightInc,
      lastReps: [],
      message: `Target: ${minReps}–${maxReps} reps · Hit ${maxReps} on all sets to bump +${weightInc} ${unit}`,
    };
  }

  const currentWeight = history.maxWeight;
  const lastReps = history.allReps;
  // Double progression graduation requirement:
  // Must have completed at least 2 working sets, and EVERY set must hit or exceed the ceiling (maxReps)
  const isGraduated = lastReps.length >= 2 && lastReps.every((r) => r >= maxReps);
  const suggestedWeight = isGraduated ? currentWeight + weightInc : currentWeight;

  let message = '';
  if (isGraduated) {
    message = `⚡ Ready to increase: Bump weight by +${weightInc} ${unit} to ${suggestedWeight} ${unit}! (Aim for ${minReps} reps)`;
  } else {
    message = `Target: ${minReps}–${maxReps} reps at ${currentWeight} ${unit} · Hit ${maxReps} reps on all sets to bump +${weightInc} ${unit}`;
  }

  return {
    isGraduated,
    minReps,
    maxReps,
    currentWeight,
    suggestedWeight,
    weightInc,
    lastReps,
    message,
  };
}

// Determine next routine in the 3-day split: Workout A -> Workout B -> Workout C -> Workout A
// Freestyle and custom workouts do not advance the routine.
export function determineNextRoutine(
  latestWorkout?: CompletedWorkout | null,
  routines: TrainingRoutine[] = TRAINING_ROUTINES
): TrainingRoutine | null {
  if (!latestWorkout) {
    return routines[0] || TRAINING_ROUTINES[0];
  }

  const titleLower = (latestWorkout?.title || '').toLowerCase();

  if (titleLower.includes('workout a') || titleLower.includes('squat & horizontal')) {
    return (
      routines.find((r) => r.id === 'workout-b') ||
      routines[1] ||
      TRAINING_ROUTINES[1]
    );
  }

  if (titleLower.includes('workout b') || titleLower.includes('hinge & vertical')) {
    return (
      routines.find((r) => r.id === 'workout-c') ||
      routines[2] ||
      TRAINING_ROUTINES[2]
    );
  }

  if (titleLower.includes('workout c') || titleLower.includes('hypertrophy & unilateral')) {
    return (
      routines.find((r) => r.id === 'workout-a') ||
      routines[0] ||
      TRAINING_ROUTINES[0]
    );
  }

  // Freestyle or custom session: do not force Workout A/B/C rotation
  return null;
}

export type MuscleCategory =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Legs'
  | 'Glutes'
  | 'Calves'
  | 'Biceps'
  | 'Triceps'
  | 'Forearms'
  | 'Core'
  | 'Cardio';

export type WeightUnit = 'lbs' | 'kg';

export interface ExerciseTemplate {
  id: string;
  name: string;
  category: MuscleCategory;
  equipment: 'Barbell' | 'Dumbbell' | 'Cable' | 'Machine' | 'Bodyweight' | 'Other';
  defaultRestSeconds: number;
  isCustom?: boolean;
}

export interface WorkoutSet {
  id: string;
  setNumber: number;
  weight: number | '';
  reps: number | '';
  completed: boolean;
  previous?: string; // e.g. "185 lb × 8"
}

export interface ActiveExercise {
  id: string; // unique instance in current workout
  exerciseId: string; // reference to template id
  name: string;
  category: MuscleCategory;
  equipment?: string;
  sets: WorkoutSet[];
}

export interface ExerciseProgressionStatus {
  isGraduated: boolean;
  minReps: number;
  maxReps: number;
  currentWeight: number | null;
  suggestedWeight: number | null;
  weightInc: number;
  lastReps: number[];
  message: string;
}

export interface CompletedWorkout {
  id: string;
  title: string;
  startTime: number;
  endTime: number;
  durationSeconds: number;
  durationFormatted: string;
  totalVolume: number;
  unit: WeightUnit;
  completedSetsCount: number;
  exercises: ActiveExercise[];
}

export type AppTheme = 'midnight' | 'electric' | 'lime' | 'monochrome' | 'christmas' | 'lodge';

export interface UserSettings {
  unit: WeightUnit;
  defaultRestSeconds: number;
  restTimerEnabled: boolean;
  soundEnabled: boolean;
  athleteName?: string;
  theme: AppTheme;
  autoCollapseCompleted?: boolean;
}

export type TabType = 'home' | 'workout' | 'plan' | 'history' | 'settings';

export interface RoutineExerciseTarget {
  name: string;
  category: MuscleCategory;
  equipment: string;
  targetSets: number;
  targetReps: string; // e.g. "8–12" or "45–60s"
  guidance: string; // e.g. "Choose your starting load"
  restDuration?: string; // e.g. "2 min rest"
  restSeconds?: number;
}

export interface TrainingRoutine {
  id: string;
  shortTitle?: string; // e.g. "Workout A"
  title: string; // e.g. "Workout A: Squat & Horizontal Push/Pull"
  focusTag: string; // e.g. "Squat & Horizontal Push/Pull"
  description: string;
  exercises: RoutineExerciseTarget[];
}

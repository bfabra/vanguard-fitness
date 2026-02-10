
export type Role = 'Member' | 'Trainer' | 'Admin';

export interface User {
  email: string;
  role: Role;
  name: string;
  avatar?: string;
}

export interface Exercise {
  id: string;
  name: string;
  sets: string;
  reps: string;
  weight?: string;
  rest: string;
  status: 'pending' | 'completed';
  notes?: string;
  image?: string;
  type?: 'Primary' | 'Accessory' | 'Finisher';
}

export interface MealOption {
  title: string;
  items: string[];
  macros: { p: number; c: number; f: number; kcal: number };
}

export interface Meal {
  id: string;
  name: string;
  time: string;
  options: MealOption[];
}

export interface WorkoutSession {
  day: string;
  duration: number;
  calories: number;
}

export interface Achievement {
  id: string;
  title: string;
  date: string;
  icon: string;
}

export interface Permission {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
}

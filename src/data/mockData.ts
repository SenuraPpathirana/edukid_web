// Mock data for EduKid app

export interface KidProfile {
  id: string;
  name: string;
  avatar: string;
  isPremium: boolean;
  age: number;
  progress: number;
}

export interface LearningMaterial {
  id: string;
  title: string;
  category: 'math' | 'english' | 'science';
  thumbnail: string;
  isPremium: boolean;
  isDownloaded: boolean;
}

export interface Game {
  id: string;
  title: string;
  thumbnail: string;
  difficulty: 'easy' | 'medium' | 'hard';
  isPremium: boolean;
}

export interface Activity {
  id: string;
  name: string;
  duration: string;
  date: string;
  percentage: number;
}

export interface Language {
  id: string;
  name: string;
  code: string;
  flag: string;
}

export const languages: Language[] = [
  { id: '1', name: 'English', code: 'en', flag: '🇬🇧' },
  { id: '2', name: 'Sinhala', code: 'si', flag: '🇱🇰' },
  { id: '3', name: 'Tamil', code: 'ta', flag: '🇮🇳' },
];

export const kidProfiles: KidProfile[] = [
  {
    id: '1',
    name: 'Emma',
    avatar: 'E',
    isPremium: true,
    age: 7,
    progress: 78,
  },
  {
    id: '2',
    name: 'Lucas',
    avatar: 'L',
    isPremium: false,
    age: 5,
    progress: 45,
  },
];

export const learningMaterials: LearningMaterial[] = [
  { id: '1', title: 'Counting 1-10', category: 'math', thumbnail: '🔢', isPremium: false, isDownloaded: true },
  { id: '2', title: 'Addition', category: 'math', thumbnail: '➕', isPremium: false, isDownloaded: false },
  { id: '3', title: 'Subtraction', category: 'math', thumbnail: '➖', isPremium: true, isDownloaded: false },
  { id: '4', title: 'Shapes', category: 'math', thumbnail: '🔷', isPremium: false, isDownloaded: true },
  { id: '5', title: 'ABCs', category: 'english', thumbnail: '🔤', isPremium: false, isDownloaded: true },
  { id: '6', title: 'Simple Words', category: 'english', thumbnail: '📝', isPremium: false, isDownloaded: false },
  { id: '7', title: 'Reading', category: 'english', thumbnail: '📖', isPremium: true, isDownloaded: false },
  { id: '8', title: 'Grammar', category: 'english', thumbnail: '✍️', isPremium: true, isDownloaded: false },
  { id: '9', title: 'Animals', category: 'science', thumbnail: '🦁', isPremium: false, isDownloaded: true },
  { id: '10', title: 'Plants', category: 'science', thumbnail: '🌱', isPremium: true, isDownloaded: false },
];

export const games: Game[] = [
  { id: '1', title: 'Memory Match', thumbnail: '🧠', difficulty: 'easy', isPremium: false },
  { id: '2', title: 'Math Race', thumbnail: '🏎️', difficulty: 'medium', isPremium: false },
  { id: '3', title: 'Word Puzzle', thumbnail: '🧩', difficulty: 'medium', isPremium: true },
  { id: '4', title: 'Science Lab', thumbnail: '🔬', difficulty: 'hard', isPremium: true },
  { id: '5', title: 'Animal Quiz', thumbnail: '🐾', difficulty: 'easy', isPremium: false },
  { id: '6', title: 'Art Studio', thumbnail: '🎨', difficulty: 'easy', isPremium: true },
];

export const recentActivities: Activity[] = [
  { id: '1', name: 'Counting 1-10', duration: '15 min', date: 'Today', percentage: 100 },
  { id: '2', name: 'ABCs', duration: '20 min', date: 'Today', percentage: 85 },
  { id: '3', name: 'Memory Match', duration: '10 min', date: 'Yesterday', percentage: 92 },
  { id: '4', name: 'Addition', duration: '25 min', date: 'Yesterday', percentage: 78 },
];

export const quizQuestions = [
  {
    id: 1,
    question: 'What is 2 + 3?',
    options: ['4', '5', '6', '7'],
    correct: 1,
  },
  {
    id: 2,
    question: 'Which animal says "Moo"?',
    options: ['Dog', 'Cat', 'Cow', 'Bird'],
    correct: 2,
  },
  {
    id: 3,
    question: 'What color is the sky?',
    options: ['Red', 'Green', 'Blue', 'Yellow'],
    correct: 2,
  },
];

export const screenTimeLimits = [
  { kidId: '1', kidName: 'Emma', dailyLimit: 60, isActive: true },
  { kidId: '2', kidName: 'Lucas', dailyLimit: 45, isActive: false },
];


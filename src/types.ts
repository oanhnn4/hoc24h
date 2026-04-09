export type UserRole = 'student' | 'teacher' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
  createdAt: string;
}

export type QuestionType = 'multiple_choice' | 'true_false';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  type: QuestionType;
  topic: string;
  difficulty: Difficulty;
  content: string;
  options: string[]; // For D2, these are the statements
  correctAnswer: any; // D1: number (index), D2: Record<number, boolean>
  explanation: string;
  createdBy: string;
  createdAt: string;
}

export interface QuizResult {
  id: string;
  userId: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  answers: any[];
  aiFeedback: string;
  createdAt: string;
}

export interface QuizSet {
  id: string;
  title: string;
  questionIds: string[];
  createdBy: string;
  createdAt: string;
}

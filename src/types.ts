export interface StudentProfile {
  fullName: string;
  classroom: string;
  studentNumber: string;
}

export interface LearningObjectives {
  indicator: string;
  knowledge: string;
  process: string;
  attitude: string;
}

export type PresentationBlock =
  | {
      type: 'narrative';
      title: string;
      paragraphs: string[];
      highlight?: string;
    }
  | {
      type: 'accordion';
      title: string;
      subtitle?: string;
      items: {
        id: string;
        heading: string;
        summary: string;
        points: string[];
      }[];
    }
  | {
      type: 'tabs';
      title: string;
      subtitle?: string;
      tabs: {
        id: string;
        label: string;
        headline: string;
        description: string;
        bullets: string[];
        example?: string;
      }[];
    }
  | {
      type: 'carousel';
      title: string;
      subtitle?: string;
      cards: {
        id: string;
        kicker: string;
        title: string;
        body: string;
        caption: string;
        visualType:
          | 'capitalism'
          | 'socialism'
          | 'mixed'
          | 'trade'
          | 'invest'
          | 'tech'
          | 'oil'
          | 'land'
          | 'gold'
          | 'coal'
          | 'forest'
          | 'retail'
          | 'imd'
          | 'quality'
          | 'income'
          | 'production'
          | 'survival';
      }[];
    }
  | {
      type: 'model';
      modelId:
        | 'economic-spectrum'
        | 'asia-interdependence'
        | 'resource-balance'
        | 'competition-imd'
        | 'trade-impact';
      title: string;
      caption: string;
    };

export type PracticeQuestion =
  | {
      id: string;
      type: 'mcq';
      prompt: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }
  | {
      id: string;
      type: 'tf';
      prompt: string;
      correctAnswer: boolean;
      explanation: string;
    }
  | {
      id: string;
      type: 'fill';
      promptBefore: string;
      promptAfter: string;
      wordBank: string[];
      correctWord: string;
      explanation: string;
    }
  | {
      id: string;
      type: 'match';
      prompt: string;
      pairs: {
        id: string;
        left: string;
        right: string;
      }[];
      explanation: string;
    };

export interface LessonStep {
  id: string;
  stepNumber: number;
  title: string;
  subtitle: string;
  blocks: PresentationBlock[];
  thinkPrompt: {
    question: string;
    sampleAnswer: string;
  };
  practiceQuestions: PracticeQuestion[];
}

export interface QuizQuestion {
  id: string;
  objectiveTag: 'K' | 'P' | 'A';
  prompt: string;
  options: [string, string, string, string, string]; // 5 choices strictly
  correctIndex: number;
  explanation: string;
}

export interface FlashCardItem {
  id: string;
  frontTitle: string;
  frontQuestion: string;
  backSummary: string;
  backKeyPoints: string[];
}

export interface LessonData {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  objectives: LearningObjectives;
  steps: LessonStep[];
  quiz: QuizQuestion[]; // 10 questions per lesson
  flashCards: FlashCardItem[];
}

export interface LessonProgress {
  completedStepIds: string[];
  practiceScoreByStep: Record<string, { score: number; total: number }>;
  practiceTotalScore: number;
  practiceTotalPossible: number;
  lessonCompleted: boolean;
  quizScore: number | null;
  quizTotal: number;
  quizLocked: boolean;
  quizCompletedAt: string | null;
}

export type AllProgressMap = Record<string, LessonProgress>;

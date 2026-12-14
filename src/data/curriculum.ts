import { LESSONS_1_TO_3 } from './lessons1to3';
import { LESSONS_4_TO_5 } from './lessons4to5';
import { AllProgressMap, LessonData, LessonProgress } from '../types';

export const COURSE_INFO = {
  subjectName: 'สังคมศึกษาฯ',
  subjectCode: 'ส22103',
  unitTitle: 'ระบบเศรษฐกิจ การพึ่งพา การแข่งขันทางเศรษฐกิจในทวีปเอเชีย',
  gradeLevel: 'ชั้นมัธยมศึกษาปีที่ 2',
  shortGrade: 'ม.2',
};

export const LESSONS: LessonData[] = [...LESSONS_1_TO_3, ...LESSONS_4_TO_5];

export function createInitialLessonProgress(lesson: LessonData): LessonProgress {
  const totalPractice = lesson.steps.reduce(
    (sum, s) => sum + s.practiceQuestions.length,
    0,
  );
  return {
    completedStepIds: [],
    practiceScoreByStep: {},
    practiceTotalScore: 0,
    practiceTotalPossible: totalPractice,
    lessonCompleted: false,
    quizScore: null,
    quizTotal: lesson.quiz.length,
    quizLocked: false,
    quizCompletedAt: null,
  };
}

export function createInitialProgressMap(): AllProgressMap {
  const map: AllProgressMap = {};
  for (const lesson of LESSONS) {
    map[lesson.id] = createInitialLessonProgress(lesson);
  }
  return map;
}

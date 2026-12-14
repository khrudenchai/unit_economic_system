import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { COURSE_INFO, LESSONS, createInitialProgressMap } from './data/curriculum';
import { AllProgressMap, LessonData, StudentProfile } from './types';
import { LoginScreen } from './components/LoginScreen';
import { LessonHub } from './components/LessonHub';
import { LessonPlayer } from './components/LessonPlayer';
import { QuizView } from './components/QuizView';
import { FlashCardModal } from './components/FlashCardModal';
import { ConfettiBurst } from './components/ConfettiBurst';
import {
  ensureAudioContext,
  getSoundMuted,
  initAudioUnlock,
  playTapSound,
  setSoundMuted,
} from './utils/sound';
import { stopSpeaking } from './utils/tts';

const STORAGE_STUDENT_KEY = 's22103_student_profile_v1';
const STORAGE_PROGRESS_KEY = 's22103_progress_v1';

type ActiveView =
  | { screen: 'login' }
  | { screen: 'hub' }
  | { screen: 'lesson'; lessonId: string }
  | { screen: 'quiz'; lessonId: string };

export default function App() {
  const [student, setStudent] = useState<StudentProfile | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_STUDENT_KEY);
      return raw ? (JSON.parse(raw) as StudentProfile) : null;
    } catch {
      return null;
    }
  });

  const [progressMap, setProgressMap] = useState<AllProgressMap>(() => {
    const fallback = createInitialProgressMap();
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as AllProgressMap;
      return { ...fallback, ...parsed };
    } catch {
      return fallback;
    }
  });

  const [view, setView] = useState<ActiveView>(() =>
    student ? { screen: 'hub' } : { screen: 'login' },
  );
  const [flashCardLesson, setFlashCardLesson] = useState<LessonData | null>(null);
  const [muted, setMuted] = useState<boolean>(() => getSoundMuted());
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  useEffect(() => {
    return initAudioUnlock();
  }, []);

  useEffect(() => {
    try {
      if (student) {
        localStorage.setItem(STORAGE_STUDENT_KEY, JSON.stringify(student));
      } else {
        localStorage.removeItem(STORAGE_STUDENT_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [student]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progressMap));
    } catch {
      // Ignore storage errors
    }
  }, [progressMap]);

  const toggleMute = async () => {
    await ensureAudioContext();
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) {
      void playTapSound();
    }
  };

  const triggerCelebrate = () => {
    setConfettiTrigger((c) => c + 1);
  };

  const handleLogin = (profile: StudentProfile) => {
    setStudent(profile);
    setView({ screen: 'hub' });
  };

  const handleSwitchStudent = () => {
    stopSpeaking();
    setStudent(null);
    setView({ screen: 'login' });
  };

  const handleUpdateStepScore = (lessonId: string, stepId: string, score: number, total: number) => {
    setProgressMap((prev) => {
      const current = prev[lessonId];
      if (!current) return prev;
      const nextByStep = { ...current.practiceScoreByStep, [stepId]: { score, total } };
      const totalScore = Object.values(nextByStep).reduce((sum, item) => sum + item.score, 0);
      return {
        ...prev,
        [lessonId]: {
          ...current,
          practiceScoreByStep: nextByStep,
          practiceTotalScore: totalScore,
        },
      };
    });
  };

  const handleCompleteStep = (lessonId: string, stepId: string) => {
    setProgressMap((prev) => {
      const current = prev[lessonId];
      if (!current) return prev;
      if (current.completedStepIds.includes(stepId)) return prev;
      return {
        ...prev,
        [lessonId]: {
          ...current,
          completedStepIds: [...current.completedStepIds, stepId],
        },
      };
    });
  };

  const handleCompleteLesson = (lessonId: string) => {
    setProgressMap((prev) => {
      const current = prev[lessonId];
      if (!current) return prev;
      return {
        ...prev,
        [lessonId]: {
          ...current,
          lessonCompleted: true,
          // Completing lesson again unlocks the quiz for a fresh attempt
          quizLocked: false,
        },
      };
    });
  };

  const handleResetAndRestudy = (lessonId: string) => {
    setProgressMap((prev) => {
      const current = prev[lessonId];
      if (!current) return prev;
      return {
        ...prev,
        [lessonId]: {
          ...current,
          completedStepIds: [],
          practiceScoreByStep: {},
          practiceTotalScore: 0,
          lessonCompleted: false,
          quizLocked: false,
        },
      };
    });
  };

  const handleFinishQuiz = (lessonId: string, score: number) => {
    const nowFormatted = new Date().toLocaleString('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    setProgressMap((prev) => {
      const current = prev[lessonId];
      if (!current) return prev;
      return {
        ...prev,
        [lessonId]: {
          ...current,
          quizScore: score,
          quizLocked: true,
          quizCompletedAt: nowFormatted,
        },
      };
    });
  };

  const activeLesson =
    view.screen === 'lesson' || view.screen === 'quiz'
      ? LESSONS.find((l) => l.id === view.lessonId)
      : undefined;

  return (
    <div className="min-h-dvh flex flex-col bg-[#F5F5F7] text-[#1D1D1F]">
      <ConfettiBurst triggerKey={confettiTrigger} />

      {/* Clean Sticky Top Navigation Bar with Safe Area Clearance & Top-Right Speaker Toggle */}
      <header className="sticky top-0 z-40 apple-glass border-b border-black/8 safe-header-offset px-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              if (student) {
                setView({ screen: 'hub' });
              }
            }}
            className="text-left text-base sm:text-lg font-bold tracking-tight text-[#1D1D1F] whitespace-nowrap shrink-0"
          >
            {COURSE_INFO.subjectName} {COURSE_INFO.subjectCode}
          </button>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6E6E73]">
            {student && (
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setView({ screen: 'hub' });
                }}
                className="hover:text-[#1D1D1F] transition-colors whitespace-nowrap shrink-0"
              >
                บทเรียนทั้งหมด
              </button>
            )}
            <span className="truncate max-w-[320px] text-[#48484A]">
              {activeLesson ? `บทที่ ${activeLesson.number}: ${activeLesson.title}` : COURSE_INFO.shortGrade}
            </span>
          </div>

          {/* Top-right Speaker Mute/Unmute Toggle Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'เปิดเสียงเอฟเฟกต์' : 'ปิดเสียงเอฟเฟกต์'}
              title={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] ${
                muted
                  ? 'border-black/10 bg-[#E5E5EA] text-[#6E6E73]'
                  : 'border-[#0071E3]/20 bg-white text-[#0071E3] shadow-xs hover:bg-[#F5F5F7]'
              }`}
            >
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view.screen === 'login' && (
          <LoginScreen initialProfile={student} onLogin={handleLogin} />
        )}

        {view.screen === 'hub' && student && (
          <LessonHub
            student={student}
            progressMap={progressMap}
            onSelectLesson={(lesson) => {
              // If already completed previously and quiz locked, reset completion flag so restudying unlocks quiz
              if (progressMap[lesson.id]?.quizLocked) {
                handleResetAndRestudy(lesson.id);
              }
              setView({ screen: 'lesson', lessonId: lesson.id });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartQuiz={(lesson) => {
              setView({ screen: 'quiz', lessonId: lesson.id });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenFlashCards={(lesson) => setFlashCardLesson(lesson)}
            onSwitchStudent={handleSwitchStudent}
          />
        )}

        {view.screen === 'lesson' && student && activeLesson && (
          <LessonPlayer
            student={student}
            lesson={activeLesson}
            progress={progressMap[activeLesson.id]}
            onUpdateStepScore={(stepId, score, total) =>
              handleUpdateStepScore(activeLesson.id, stepId, score, total)
            }
            onCompleteStep={(stepId) => handleCompleteStep(activeLesson.id, stepId)}
            onCompleteLesson={() => handleCompleteLesson(activeLesson.id)}
            onResetAndRestudy={() => handleResetAndRestudy(activeLesson.id)}
            onGoToQuiz={() => {
              setView({ screen: 'quiz', lessonId: activeLesson.id });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenFlashCards={() => setFlashCardLesson(activeLesson)}
            onBackToHub={() => setView({ screen: 'hub' })}
            onCelebrate={triggerCelebrate}
          />
        )}

        {view.screen === 'quiz' && student && activeLesson && (
          <QuizView
            student={student}
            lesson={activeLesson}
            progress={progressMap[activeLesson.id]}
            onFinishQuiz={(score) => handleFinishQuiz(activeLesson.id, score)}
            onBackToHub={() => setView({ screen: 'hub' })}
            onGoToLesson={() => {
              if (progressMap[activeLesson.id]?.quizLocked) {
                handleResetAndRestudy(activeLesson.id);
              }
              setView({ screen: 'lesson', lessonId: activeLesson.id });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onCelebrate={triggerCelebrate}
          />
        )}
      </main>

      {/* Flash Card Modal */}
      {flashCardLesson && (
        <FlashCardModal
          lesson={flashCardLesson}
          onClose={() => setFlashCardLesson(null)}
        />
      )}
    </div>
  );
}

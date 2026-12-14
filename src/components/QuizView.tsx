import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { LessonData, LessonProgress, StudentProfile } from '../types';
import { SpeakButton } from './SpeakButton';
import { ScoreCard } from './ScoreCard';
import { playCorrectSound, playTapSound, playWrongSound } from '../utils/sound';
import { stopSpeaking } from '../utils/tts';

interface QuizViewProps {
  student: StudentProfile;
  lesson: LessonData;
  progress: LessonProgress;
  onFinishQuiz: (score: number) => void;
  onBackToHub: () => void;
  onGoToLesson: () => void;
  onCelebrate: () => void;
}

const THAI_CHOICE_LABELS = ['ก', 'ข', 'ค', 'ง', 'จ'];

export function QuizView({
  student,
  lesson,
  progress,
  onFinishQuiz,
  onBackToHub,
  onGoToLesson,
  onCelebrate,
}: QuizViewProps) {
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  // If already locked (finished earlier without restudying), show ScoreCard directly!
  if (progress.quizLocked && progress.quizScore !== null) {
    return (
      <ScoreCard
        student={student}
        lesson={lesson}
        progress={progress}
        onBackToHub={onBackToHub}
        onRestudyLesson={onGoToLesson}
      />
    );
  }

  // If student hasn't completed the lesson steps yet, gently guide them to study first
  if (!progress.lessonCompleted) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 safe-bottom-pad">
        <div className="apple-card rounded-3xl bg-white p-7 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F5F7] text-[#6E6E73]">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-bold text-[#1D1D1F]">
            เข้าเรียนบทเรียนก่อนทำแบบทดสอบเก็บคะแนน
          </h2>
          <p className="text-sm leading-relaxed text-[#48484A]">
            กรุณาศึกษาเนื้อหาและทำแบบฝึกทักษะใน <strong>บทที่ {lesson.number}: {lesson.title}</strong> ให้ครบทุกขั้นตอนก่อน
            จึงจะปลดล็อกแบบทดสอบเก็บคะแนน 10 ข้อ (5 ตัวเลือก) ได้
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onGoToLesson}
              className="flex flex-1 min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0062C3] transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              <span>เข้าเรียนบทที่ {lesson.number}</span>
            </button>
            <button
              type="button"
              onClick={onBackToHub}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#F5F5F7] px-5 py-2.5 text-sm font-medium text-[#1D1D1F] hover:bg-[#E8E8ED] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>กลับหน้าหลัก</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const total = lesson.quiz.length;
  const currentQ = lesson.quiz[qIndex] ?? lesson.quiz[0];
  const selectedChoice = answers[currentQ.id] ?? null;
  const hasAnswered = selectedChoice !== null;
  const isCorrect = selectedChoice === currentQ.correctIndex;

  const objectiveLabel = {
    K: 'ด้านความรู้ (K)',
    P: 'ด้านทักษะ/กระบวนการ (P)',
    A: 'ด้านเจตคติ (A)',
  }[currentQ.objectiveTag];

  const handleSelectOption = (optIdx: number) => {
    if (hasAnswered) return;
    const nextAnswers = { ...answers, [currentQ.id]: optIdx };
    setAnswers(nextAnswers);

    if (optIdx === currentQ.correctIndex) {
      void playCorrectSound();
      onCelebrate();
    } else {
      void playWrongSound();
    }
  };

  const handleNextQuestion = () => {
    stopSpeaking();
    if (qIndex < total - 1) {
      void playTapSound();
      setQIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Calculate final score and lock quiz!
      const finalScore = lesson.quiz.reduce(
        (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
        0,
      );
      if (finalScore >= 6) {
        void playCorrectSound();
        onCelebrate();
      } else {
        void playTapSound();
      }
      onFinishQuiz(finalScore);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 safe-bottom-pad">
      {/* Top Quiz Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            onBackToHub();
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#1D1D1F] border border-black/8 hover:bg-[#E8E8ED] transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>กลับหน้าเลือกบทเรียน</span>
        </button>

        <div className="text-right">
          <p className="text-xs font-semibold text-[#0071E3]">
            แบบทดสอบเก็บคะแนน · บทที่ {lesson.number}
          </p>
          <p className="font-mono text-sm font-semibold text-[#1D1D1F] tabular-nums">
            ข้อที่ {qIndex + 1} / {total}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-[#E5E5EA]">
        <div
          className="h-full rounded-full bg-[#0071E3] transition-all duration-300"
          style={{ width: `${Math.round(((qIndex + (hasAnswered ? 1 : 0)) / total) * 100)}%` }}
        />
      </div>

      {/* Split Question Area & Options Area (Apple-style spacious proportion) */}
      <motion.div
        key={currentQ.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-5"
      >
        {/* Question Zone */}
        <section className="apple-card rounded-3xl bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#6E6E73]">
              คำถามข้อที่ {qIndex + 1} · {objectiveLabel}
            </span>
            <SpeakButton
              text={`ข้อที่ ${qIndex + 1}. ${currentQ.prompt}`}
              id={`quiz-q-${currentQ.id}`}
              label="ฟังโจทย์"
            />
          </div>

          <h2 className="mt-4 text-lg sm:text-2xl font-semibold leading-relaxed text-[#1D1D1F] [text-wrap:balance]">
            {currentQ.prompt}
          </h2>
        </section>

        {/* Options Zone (5 Choices, each with Listen button) */}
        <section className="apple-card rounded-3xl bg-white p-5 sm:p-7 space-y-3">
          <p className="text-xs font-medium text-[#6E6E73]">
            เลือกคำตอบที่ถูกต้องที่สุดเพียง 1 ข้อ (ปรนัย 5 ตัวเลือก)
          </p>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, idx) => {
              const isPicked = selectedChoice === idx;
              const isRightOption = idx === currentQ.correctIndex;

              let btnStyle =
                'border-black/10 bg-[#FAFAFC] hover:bg-[#F0F0F5] text-[#1D1D1F]';
              if (hasAnswered) {
                if (isRightOption) {
                  btnStyle = 'border-[#059669] bg-[#ECFDF5] text-[#065F46]';
                } else if (isPicked) {
                  btnStyle = 'border-[#E11D48] bg-[#FFF1F2] text-[#9F1239]';
                } else {
                  btnStyle = 'border-black/5 bg-[#FAFAFC] text-[#8E8E93]';
                }
              }

              return (
                <div key={idx} className="flex items-stretch gap-2">
                  <button
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex flex-1 min-h-[52px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm sm:text-base transition-colors ${btnStyle}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white border border-black/10 text-xs font-semibold text-[#1D1D1F]">
                        {THAI_CHOICE_LABELS[idx]}
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </div>
                    {hasAnswered && isRightOption && (
                      <CheckCircle2 className="h-5 w-5 text-[#059669] shrink-0" />
                    )}
                    {hasAnswered && isPicked && !isRightOption && (
                      <XCircle className="h-5 w-5 text-[#E11D48] shrink-0" />
                    )}
                  </button>
                  <div className="flex items-center">
                    <SpeakButton
                      text={`ตัวเลือก ${THAI_CHOICE_LABELS[idx]}. ${opt}`}
                      id={`quiz-q-${currentQ.id}-opt-${idx}`}
                      compact
                      label={`ฟังตัวเลือก ${THAI_CHOICE_LABELS[idx]}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Feedback & Next Button */}
          {hasAnswered && (
            <div className="pt-3 space-y-4">
              <div
                className={`rounded-2xl border p-4 text-sm leading-relaxed ${
                  isCorrect
                    ? 'border-[#059669]/25 bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#E11D48]/25 bg-[#FFF1F2] text-[#9F1239]'
                }`}
              >
                <p className="font-semibold">
                  {isCorrect
                    ? 'คำตอบถูกต้อง!'
                    : `คำตอบที่ถูกต้องคือข้อ ${THAI_CHOICE_LABELS[currentQ.correctIndex]}`}
                </p>
                <p className="mt-1 text-[#1D1D1F]">{currentQ.explanation}</p>
              </div>

              <button
                type="button"
                onClick={handleNextQuestion}
                className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-6 py-3 text-base font-semibold text-white hover:bg-[#0062C3] transition-colors"
              >
                <span>{qIndex < total - 1 ? 'ข้อถัดไป' : 'ส่งคำตอบและดูการ์ดสรุปคะแนน'}</span>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </section>
      </motion.div>
    </div>
  );
}

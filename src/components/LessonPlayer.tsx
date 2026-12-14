import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Layers,
  RotateCcw,
  Target,
} from 'lucide-react';
import { motion } from 'motion/react';
import { LessonData, LessonProgress, StudentProfile } from '../types';
import { PresentationBlocks } from './PresentationBlocks';
import { PracticeSection } from './PracticeSection';
import { playCorrectSound, playTapSound } from '../utils/sound';
import { stopSpeaking } from '../utils/tts';

interface LessonPlayerProps {
  student: StudentProfile;
  lesson: LessonData;
  progress: LessonProgress;
  onUpdateStepScore: (stepId: string, score: number, total: number) => void;
  onCompleteStep: (stepId: string) => void;
  onCompleteLesson: () => void;
  onResetAndRestudy: () => void;
  onGoToQuiz: () => void;
  onOpenFlashCards: () => void;
  onBackToHub: () => void;
  onCelebrate: () => void;
}

export function LessonPlayer({
  student,
  lesson,
  progress,
  onUpdateStepScore,
  onCompleteStep,
  onCompleteLesson,
  onResetAndRestudy,
  onGoToQuiz,
  onOpenFlashCards,
  onBackToHub,
  onCelebrate,
}: LessonPlayerProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [showObjectives, setShowObjectives] = useState(false);
  const [showSummaryCard, setShowSummaryCard] = useState(false);

  const totalSteps = lesson.steps.length;
  const currentStep = lesson.steps[stepIndex] ?? lesson.steps[0];
  const isLastStep = stepIndex === totalSteps - 1;

  const handleStepSelect = (idx: number) => {
    void playTapSound();
    stopSpeaking();
    setShowSummaryCard(false);
    setStepIndex(idx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextStep = () => {
    stopSpeaking();
    onCompleteStep(currentStep.id);

    if (!isLastStep) {
      void playTapSound();
      setStepIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      void playCorrectSound();
      onCelebrate();
      onCompleteLesson();
      setShowSummaryCard(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    void playTapSound();
    stopSpeaking();
    if (showSummaryCard) {
      setShowSummaryCard(false);
      return;
    }
    if (stepIndex > 0) {
      setStepIndex((i) => i - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Compute live practice tally from progressMap
  const totalPracticeScore = Object.values(progress.practiceScoreByStep).reduce(
    (sum, item) => sum + item.score,
    0,
  );
  const totalPracticePossible = lesson.steps.reduce(
    (sum, s) => sum + s.practiceQuestions.length,
    0,
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 safe-bottom-pad">
      {/* Lesson Top Breadcrumb & Step Bar */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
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

          <button
            type="button"
            onClick={() => {
              void playTapSound();
              onOpenFlashCards();
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0071E3] border border-[#0071E3]/25 hover:bg-[#0071E3]/5 transition-colors"
          >
            <Layers className="h-4 w-4" />
            <span>flash card-ทบทวนเนื้อหา</span>
          </button>
        </div>

        {/* Lesson Title & Collapsible Learning Objectives */}
        <div className="apple-card rounded-3xl p-5 sm:p-6 bg-white">
          <p className="text-xs font-semibold text-[#0071E3]">
            บทเรียนที่ {lesson.number} · {lesson.objectives.indicator}
          </p>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-[#1D1D1F]">
            {lesson.title}
          </h1>

          {/* K-P-A Learning Objectives Toggle */}
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowObjectives((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-[#F5F5F7] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#1D1D1F] hover:bg-[#E8E8ED] transition-colors"
            >
              <Target className="h-4 w-4 text-[#0071E3]" />
              <span>จุดประสงค์การเรียนรู้ (K · P · A)</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showObjectives ? 'rotate-180' : ''}`}
              />
            </button>

            {showObjectives && (
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 rounded-2xl bg-[#FAFAFC] border border-black/6 p-4 text-xs sm:text-sm">
                <div>
                  <p className="font-semibold text-[#0071E3]">K (ด้านความรู้)</p>
                  <p className="mt-1 leading-relaxed text-[#48484A]">{lesson.objectives.knowledge}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#059669]">P (ด้านทักษะ/กระบวนการ)</p>
                  <p className="mt-1 leading-relaxed text-[#48484A]">{lesson.objectives.process}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#D97706]">A (ด้านเจตคติ)</p>
                  <p className="mt-1 leading-relaxed text-[#48484A]">{lesson.objectives.attitude}</p>
                </div>
              </div>
            )}
          </div>

          {/* Stepper Pills */}
          <div className="mt-5 flex flex-wrap gap-2">
            {lesson.steps.map((s, idx) => {
              const isActive = !showSummaryCard && idx === stepIndex;
              const isDone = progress.completedStepIds.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleStepSelect(idx)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0071E3] text-white'
                      : isDone
                        ? 'bg-[#ECFDF5] text-[#059669] border border-[#059669]/20'
                        : 'bg-[#F5F5F7] text-[#48484A] hover:bg-[#E8E8ED]'
                  }`}
                >
                  {isDone && !isActive && <CheckCircle2 className="h-3.5 w-3.5" />}
                  <span className="tabular-nums">ขั้นตอนที่ {s.stepNumber}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area: Either Active Step OR Sub-topic Practice Summary Card */}
      {!showSummaryCard ? (
        <motion.div
          key={currentStep.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-7"
        >
          {/* Step Heading */}
          <div className="px-1">
            <p className="text-xs font-semibold text-[#6E6E73] tabular-nums">
              ขั้นตอนที่ {currentStep.stepNumber} จาก {totalSteps}
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#1D1D1F]">
              {currentStep.title}
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#6E6E73]">{currentStep.subtitle}</p>
          </div>

          {/* Interactive Content Blocks (Narrative, Accordion, Tabs, Carousel, Interactive Model) */}
          <PresentationBlocks blocks={currentStep.blocks} stepId={currentStep.id} />

          {/* Think Prompt & Practice Questions */}
          <PracticeSection
            stepId={currentStep.id}
            thinkPrompt={currentStep.thinkPrompt}
            questions={currentStep.practiceQuestions}
            onStepScoreUpdate={(score, total) => onUpdateStepScore(currentStep.id, score, total)}
            onCelebrate={onCelebrate}
          />

          {/* Step Navigation Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-black/8">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={handlePrevStep}
              className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors ${
                stepIndex === 0
                  ? 'bg-[#E5E5EA] text-[#8E8E93] cursor-not-allowed'
                  : 'bg-white border border-black/10 text-[#1D1D1F] hover:bg-[#F5F5F7]'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>ขั้นตอนก่อนหน้า</span>
            </button>

            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0071E3] px-6 py-2.5 text-sm sm:text-base font-semibold text-white hover:bg-[#0062C3] transition-colors"
            >
              <span>{isLastStep ? 'จบบทเรียนและดูสรุปคะแนนฝึกทักษะ' : 'ไปยังขั้นตอนถัดไป'}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      ) : (
        /* Sub-topic Practice Summary Card */
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="apple-card rounded-3xl p-6 sm:p-8 bg-white space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-[#059669]">เรียนจบครบทุกขั้นตอนแล้ว</span>
              <h2 className="mt-1 text-2xl font-bold text-[#1D1D1F]">
                การ์ดสรุปคะแนนแบบฝึกทักษะ · บทที่ {lesson.number}
              </h2>
              <p className="mt-1 text-sm text-[#6E6E73]">
                {student.fullName} · ชั้น {student.classroom} · เลขที่ {student.studentNumber}
              </p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#059669]">
              <Award className="h-7 w-7" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#F5F5F7] p-5">
            <div>
              <p className="text-xs text-[#6E6E73]">คะแนนแบบฝึกทักษะรวมทุกขั้นตอน</p>
              <p className="mt-1 font-mono text-3xl font-bold text-[#1D1D1F] tabular-nums">
                {totalPracticeScore}{' '}
                <span className="text-base font-medium text-[#6E6E73]">/ {totalPracticePossible}</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6E6E73]">ความพร้อมก่อนทำแบบทดสอบเก็บคะแนน</p>
              <p className="mt-1 text-sm font-medium text-[#1D1D1F]">
                พร้อมทำแบบทดสอบปรนัย 5 ตัวเลือก จำนวน 10 ข้อ
              </p>
              <p className="mt-0.5 text-xs text-[#059669]">
                ปลดล็อกสิทธิ์ทำแบบทดสอบเก็บคะแนนเรียบร้อยแล้ว
              </p>
            </div>
          </div>

          {/* Per-step breakdown */}
          <div className="space-y-2">
            {lesson.steps.map((s) => {
              const st = progress.practiceScoreByStep[s.id];
              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-black/6 px-4 py-3 text-sm"
                >
                  <span className="font-medium text-[#1D1D1F]">
                    ขั้นตอนที่ {s.stepNumber}: {s.title}
                  </span>
                  <span className="font-mono font-semibold text-[#0071E3] tabular-nums">
                    {st ? `${st.score}/${st.total}` : `0/${s.practiceQuestions.length}`}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                void playTapSound();
                onGoToQuiz();
              }}
              className="flex flex-1 min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-5 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#0062C3] transition-colors"
            >
              <ClipboardCheck className="h-5 w-5" />
              <span>เข้าทำแบบทดสอบเก็บคะแนน (10 ข้อ · 5 ตัวเลือก)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void playTapSound();
                onResetAndRestudy();
                setShowSummaryCard(false);
                setStepIndex(0);
              }}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#F5F5F7] px-5 py-3 text-sm font-medium text-[#1D1D1F] hover:bg-[#E8E8ED] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>เรียนซ้ำและฝึกทักษะใหม่</span>
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

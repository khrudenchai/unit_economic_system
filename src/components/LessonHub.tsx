import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  Lock,
  LogOut,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { COURSE_INFO, LESSONS } from '../data/curriculum';
import { AllProgressMap, LessonData, StudentProfile } from '../types';
import { playTapSound } from '../utils/sound';

interface LessonHubProps {
  student: StudentProfile;
  progressMap: AllProgressMap;
  onSelectLesson: (lesson: LessonData) => void;
  onStartQuiz: (lesson: LessonData) => void;
  onOpenFlashCards: (lesson: LessonData) => void;
  onSwitchStudent: () => void;
}

export function LessonHub({
  student,
  progressMap,
  onSelectLesson,
  onStartQuiz,
  onOpenFlashCards,
  onSwitchStudent,
}: LessonHubProps) {
  const completedLessonsCount = LESSONS.filter((l) => progressMap[l.id]?.quizScore !== null).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 safe-bottom-pad">
      {/* Header Summary Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="apple-card rounded-3xl p-6 sm:p-8 bg-white"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6E6E73]">
              <span>วิชา{COURSE_INFO.subjectName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[#0071E3]">{COURSE_INFO.subjectCode}</span>
              <span aria-hidden="true">·</span>
              <span>{COURSE_INFO.shortGrade}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F] [text-wrap:balance]">
              หน่วยการเรียนรู้: {COURSE_INFO.unitTitle}
            </h1>
            <p className="text-sm text-[#6E6E73]">
              เลือกบทเรียนทั้ง 5 เรื่องตามลำดับ ฝึกทบทวนระหว่างเรียน และทำแบบทดสอบเก็บคะแนนท้ายบท
            </p>
          </div>

          {/* Student Info & Switcher */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 rounded-2xl bg-[#F5F5F7] p-4 shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0071E3] shadow-xs">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1D1D1F]">{student.fullName}</p>
                <p className="text-xs text-[#6E6E73] tabular-nums">
                  ชั้น {student.classroom} · เลขที่ {student.studentNumber} · ส่งผลสอบแล้ว{' '}
                  {completedLessonsCount}/5 บท
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                void playTapSound();
                onSwitchStudent();
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-medium text-[#48484A] border border-black/8 hover:text-[#1D1D1F] transition-colors whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>เปลี่ยนผู้เรียน</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* 5 Lessons Grid */}
      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
        {LESSONS.map((lesson, idx) => {
          const prog = progressMap[lesson.id];
          const stepsDone = prog?.completedStepIds.length ?? 0;
          const totalSteps = lesson.steps.length;
          const hasScore = prog?.quizScore !== null && prog?.quizScore !== undefined;
          const isLocked = Boolean(prog?.quizLocked);

          return (
            <motion.article
              key={lesson.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
              className={`apple-card rounded-3xl p-6 flex flex-col justify-between bg-white ${
                idx === 4 ? 'md:col-span-2' : ''
              }`}
            >
              <div>
                {/* Top Meta Line */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E6E73]">
                  <span className="font-semibold text-[#0071E3] tabular-nums">
                    บทเรียนที่ {lesson.number} · {totalSteps} ขั้นตอน
                  </span>
                  <span className="tabular-nums">
                    {hasScore ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        คะแนนสอบ {prog.quizScore}/{prog.quizTotal}
                      </span>
                    ) : (
                      <span>เรียนแล้ว {stepsDone}/{totalSteps} ขั้นตอน</span>
                    )}
                  </span>
                </div>

                {/* Title & Subtitle */}
                <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#1D1D1F]">
                  {lesson.number}. {lesson.title}
                </h2>
                <p className="mt-1 text-sm text-[#48484A]">{lesson.subtitle}</p>

                {/* Learning Objective Indicator */}
                <div className="mt-4 rounded-xl bg-[#FAFAFC] border border-black/6 p-3.5">
                  <p className="text-xs font-semibold text-[#1D1D1F]">ตัวชี้วัดและจุดประสงค์หลัก</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E6E73]">
                    {lesson.objectives.indicator} — {lesson.objectives.knowledge}
                  </p>
                </div>

                {/* Step Progress Bar */}
                <div className="mt-4">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E5EA]">
                    <div
                      className="h-full rounded-full bg-[#0071E3] transition-all duration-300"
                      style={{ width: `${Math.round((stepsDone / totalSteps) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons including Required "Flash Card - ทบทวนเนื้อหา" at bottom */}
              <div className="mt-5 pt-4 border-t border-black/6 flex flex-col gap-2.5">
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      void playTapSound();
                      onSelectLesson(lesson);
                    }}
                    className="flex flex-1 min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0062C3] transition-colors whitespace-nowrap"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>{prog?.lessonCompleted ? 'เข้าเรียนทบทวนซ้ำ' : 'เข้าเรียนบทเรียน'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      void playTapSound();
                      onStartQuiz(lesson);
                    }}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                      isLocked
                        ? 'border-black/10 bg-[#F5F5F7] text-[#48484A] hover:bg-[#E8E8ED]'
                        : prog?.lessonCompleted
                          ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#059669] hover:bg-[#D1FAE5]'
                          : 'border-black/10 bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]'
                    }`}
                  >
                    {isLocked ? <Lock className="h-4 w-4" /> : <ClipboardCheck className="h-4 w-4" />}
                    <span>
                      {isLocked
                        ? 'ดูการ์ดสรุปคะแนน'
                        : 'แบบทดสอบเก็บคะแนน (10 ข้อ)'}
                    </span>
                  </button>
                </div>

                {/* Required Flash Card button at the bottom of every lesson topic */}
                <button
                  type="button"
                  onClick={() => {
                    void playTapSound();
                    onOpenFlashCards(lesson);
                  }}
                  className="flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#F5F5F7] px-4 py-2 text-sm font-medium text-[#1D1D1F] hover:bg-[#E8E8ED] transition-colors"
                >
                  <Layers className="h-4 w-4 text-[#0071E3]" />
                  <span>flash card-ทบทวนเนื้อหา</span>
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}

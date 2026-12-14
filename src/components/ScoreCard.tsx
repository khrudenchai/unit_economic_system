import { Award, Camera, ChevronLeft, Lock, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { COURSE_INFO } from '../data/curriculum';
import { LessonData, LessonProgress, StudentProfile } from '../types';

interface ScoreCardProps {
  student: StudentProfile;
  lesson: LessonData;
  progress: LessonProgress;
  onBackToHub: () => void;
  onRestudyLesson: () => void;
}

export function ScoreCard({
  student,
  lesson,
  progress,
  onBackToHub,
  onRestudyLesson,
}: ScoreCardProps) {
  const score = progress.quizScore ?? 0;
  const total = progress.quizTotal;
  const percent = Math.round((score / total) * 100);

  const evaluation =
    score >= 8
      ? { label: 'ดีเยี่ยม', tone: 'text-[#059669] bg-[#ECFDF5] border-[#059669]/20' }
      : score >= 6
        ? { label: 'ผ่านเกณฑ์ดี', tone: 'text-[#0071E3] bg-[#EFF6FF] border-[#0071E3]/20' }
        : { label: 'ควรทบทวนเพิ่มเติม', tone: 'text-[#D97706] bg-[#FFFBEB] border-[#D97706]/25' };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-2xl px-4 py-6 sm:py-10 safe-bottom-pad"
    >
      {/* Official Screenshot-Ready Score Card */}
      <div className="apple-card overflow-hidden rounded-3xl bg-white">
        {/* Top Accent Banner */}
        <div className="bg-[#1D1D1F] px-6 py-6 text-white sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-white/70">
                วิชา{COURSE_INFO.subjectName} · รหัสวิชา {COURSE_INFO.subjectCode} · {COURSE_INFO.shortGrade}
              </p>
              <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight">
                การ์ดสรุปคะแนนแบบทดสอบเก็บคะแนน
              </h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/12">
              <Award className="h-6 w-6 text-[#60A5FA]" />
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Student Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl bg-[#F5F5F7] p-4 sm:p-5">
            <div className="sm:col-span-2">
              <p className="text-xs text-[#6E6E73]">ชื่อ - นามสกุล ผู้เรียน</p>
              <p className="mt-0.5 text-base font-semibold text-[#1D1D1F]">{student.fullName}</p>
            </div>
            <div className="flex sm:flex-col justify-between gap-2">
              <div>
                <p className="text-xs text-[#6E6E73]">ชั้น / เลขที่</p>
                <p className="mt-0.5 text-base font-semibold text-[#1D1D1F] tabular-nums">
                  {student.classroom} · เลขที่ {student.studentNumber}
                </p>
              </div>
            </div>
          </div>

          {/* Topic & Score */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 border-y border-black/8 py-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#6E6E73]">บทเรียนที่ {lesson.number}</p>
              <h3 className="text-lg font-semibold text-[#1D1D1F]">{lesson.title}</h3>
              <p className="text-xs text-[#6E6E73]">{lesson.objectives.indicator}</p>
              {progress.quizCompletedAt && (
                <p className="pt-1 text-xs text-[#8E8E93] tabular-nums">
                  บันทึกผลเมื่อ: {progress.quizCompletedAt}
                </p>
              )}
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 rounded-2xl bg-[#FAFAFC] border border-black/6 px-5 py-4">
              <div className="text-left sm:text-right">
                <p className="text-xs text-[#6E6E73]">คะแนนที่ได้</p>
                <p className="font-mono text-3xl sm:text-4xl font-bold text-[#1D1D1F] tabular-nums">
                  {score}
                  <span className="text-lg font-medium text-[#6E6E73]"> / {total}</span>
                </p>
              </div>
              <span
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums ${evaluation.tone}`}
              >
                {evaluation.label} ({percent}%)
              </span>
            </div>
          </div>

          {/* D-Classroom Screenshot Instruction */}
          <div className="rounded-2xl border border-[#0071E3]/25 bg-[#EFF6FF] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0071E3] text-white">
                <Camera className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1D1D1F]">
                  คำแนะนำการส่งงานในระบบ D-Classroom
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#3A3A3C]">
                  ให้นักเรียน<strong>ถ่ายภาพหน้าจอ (Screenshot)</strong> “การ์ดสรุปคะแนน” หน้านี้ให้เห็นชื่อ ชั้น เลขที่
                  ชื่อเรื่อง และคะแนนชัดเจน แล้วนำไปอัปโหลดส่งครูในระบบ <strong>D-Classroom</strong>
                </p>
              </div>
            </div>
          </div>

          {/* Quiz Lock Notice */}
          {progress.quizLocked && (
            <div className="flex items-start gap-2.5 rounded-xl bg-[#F5F5F7] p-3.5 text-xs sm:text-sm text-[#48484A]">
              <Lock className="h-4 w-4 mt-0.5 shrink-0 text-[#6E6E73]" />
              <span>
                แบบทดสอบเก็บคะแนนเรื่องนี้ถูกล็อกแล้ว นักเรียนไม่สามารถทำซ้ำได้ทันที
                หากต้องการสอบใหม่จะต้องกลับไปเข้าเรียนและทบทวนบทที่ {lesson.number} ซ้ำอีกครั้งจนจบก่อน
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onBackToHub}
              className="flex flex-1 min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-5 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#0062C3] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>ย้อนกลับไปยังหน้าเลือกบทเรียนหลัก</span>
            </button>

            <button
              type="button"
              onClick={onRestudyLesson}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#F5F5F7] px-5 py-3 text-sm font-medium text-[#1D1D1F] hover:bg-[#E8E8ED] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>เข้าเรียนซ้ำเพื่อปลดล็อกสอบใหม่</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

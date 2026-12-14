import { FormEvent, useState } from 'react';
import { ArrowRight, BookOpenCheck, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';
import { COURSE_INFO } from '../data/curriculum';
import { StudentProfile } from '../types';
import { ensureAudioContext, playTapSound } from '../utils/sound';

interface LoginScreenProps {
  initialProfile: StudentProfile | null;
  onLogin: (profile: StudentProfile) => void;
}

export function LoginScreen({ initialProfile, onLogin }: LoginScreenProps) {
  const [fullName, setFullName] = useState(initialProfile?.fullName ?? '');
  const [classroom, setClassroom] = useState(initialProfile?.classroom ?? '');
  const [studentNumber, setStudentNumber] = useState(initialProfile?.studentNumber ?? '');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await ensureAudioContext();
    void playTapSound();

    const trimmedName = fullName.trim();
    const trimmedClass = classroom.trim();
    const trimmedNo = studentNumber.trim();

    if (!trimmedName || !trimmedClass || !trimmedNo) {
      setError('กรุณากรอกชื่อ-นามสกุล ชั้น และเลขที่ให้ครบถ้วนก่อนเข้าสู่บทเรียน');
      return;
    }

    setError('');
    onLogin({
      fullName: trimmedName,
      classroom: trimmedClass,
      studentNumber: trimmedNo,
    });
  };

  return (
    <div className="min-h-[calc(100dvh-72px)] flex items-center justify-center px-4 py-10 safe-bottom-pad">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        {/* Left: Course Identity Panel */}
        <div className="lg:col-span-6 apple-card rounded-3xl p-7 sm:p-9 flex flex-col justify-between bg-white">
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0071E3]/10 text-[#0071E3]">
              <BookOpenCheck className="h-6 w-6" />
            </div>

            <p className="mt-5 text-xs font-semibold tracking-wide text-[#0071E3]">
              สื่อการเรียนการสอนเชิงโต้ตอบ
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F] [text-wrap:balance]">
              วิชา{COURSE_INFO.subjectName}
            </h1>

            <dl className="mt-6 space-y-3.5 border-t border-black/8 pt-5 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[#6E6E73] shrink-0">รหัสวิชา</dt>
                <dd className="font-mono font-semibold text-[#1D1D1F] tabular-nums">
                  {COURSE_INFO.subjectCode}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[#6E6E73] shrink-0">ระดับชั้น</dt>
                <dd className="font-semibold text-[#1D1D1F]">{COURSE_INFO.shortGrade}</dd>
              </div>
              <div className="pt-1">
                <dt className="text-[#6E6E73]">หน่วยการเรียนรู้</dt>
                <dd className="mt-1 font-medium leading-relaxed text-[#1D1D1F]">
                  เรื่อง {COURSE_INFO.unitTitle}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 rounded-2xl bg-[#F5F5F7] p-4 text-xs sm:text-sm leading-relaxed text-[#48484A]">
            <div className="flex items-center gap-2 font-semibold text-[#1D1D1F]">
              <GraduationCap className="h-4 w-4 text-[#0071E3]" />
              <span>โครงสร้างการเรียน 5 บทเรียน</span>
            </div>
            <p className="mt-1">
              ศึกษาเนื้อหาทีละขั้นตอน ฝึกทักษะด้วยคำถามหลากหลายรูปแบบ ทบทวนด้วย Flash Card
              และทำแบบทดสอบเก็บคะแนน 10 ข้อเพื่อรับการ์ดสรุปคะแนนส่งครูใน D-Classroom
            </p>
          </div>
        </div>

        {/* Right: Student Login Form */}
        <div className="lg:col-span-6 apple-card rounded-3xl p-7 sm:p-9 flex flex-col justify-center bg-white">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F]">
              ลงชื่อเข้าสู่บทเรียน
            </h2>
            <p className="mt-1.5 text-sm text-[#6E6E73]">
              ข้อมูลของนักเรียนจะปรากฏบนการ์ดสรุปคะแนนท้ายบทเรียน
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="student-name" className="block text-sm font-medium text-[#1D1D1F]">
                ชื่อ - นามสกุล
              </label>
              <input
                id="student-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="เช่น เด็กหญิงปวีณา รักเรียน"
                autoComplete="name"
                className="mt-1.5 w-full min-h-[46px] rounded-xl border border-black/12 bg-[#FAFAFC] px-4 py-2.5 text-base text-[#1D1D1F] placeholder:text-[#8E8E93] focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="student-class" className="block text-sm font-medium text-[#1D1D1F]">
                  ชั้น
                </label>
                <input
                  id="student-class"
                  type="text"
                  value={classroom}
                  onChange={(e) => setClassroom(e.target.value)}
                  placeholder="เช่น ม.2/1"
                  className="mt-1.5 w-full min-h-[46px] rounded-xl border border-black/12 bg-[#FAFAFC] px-4 py-2.5 text-base text-[#1D1D1F] placeholder:text-[#8E8E93] focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 transition-all"
                />
              </div>

              <div>
                <label htmlFor="student-no" className="block text-sm font-medium text-[#1D1D1F]">
                  เลขที่
                </label>
                <input
                  id="student-no"
                  type="text"
                  inputMode="numeric"
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value)}
                  placeholder="เช่น 12"
                  className="mt-1.5 w-full min-h-[46px] rounded-xl border border-black/12 bg-[#FAFAFC] px-4 py-2.5 text-base font-mono tabular-nums text-[#1D1D1F] placeholder:font-sans placeholder:text-[#8E8E93] focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 transition-all"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-[#FFF1F2] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#E11D48]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 flex w-full min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-6 py-3 text-base font-semibold text-white hover:bg-[#0062C3] active:scale-[0.99] transition-all"
            >
              <span>เข้าสู่บทเรียน</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

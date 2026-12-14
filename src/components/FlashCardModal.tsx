import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, Shuffle, X } from 'lucide-react';
import { motion } from 'motion/react';
import { LessonData } from '../types';
import { SpeakButton } from './SpeakButton';
import { playTapSound } from '../utils/sound';
import { stopSpeaking } from '../utils/tts';

interface FlashCardModalProps {
  lesson: LessonData;
  onClose: () => void;
}

export function FlashCardModal({ lesson, onClose }: FlashCardModalProps) {
  const [cards, setCards] = useState(lesson.flashCards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const current = cards[index] ?? cards[0];
  if (!current) return null;

  const handleClose = () => {
    stopSpeaking();
    onClose();
  };

  const handleFlip = () => {
    void playTapSound();
    setFlipped((f) => !f);
  };

  const handleNext = () => {
    void playTapSound();
    stopSpeaking();
    setFlipped(false);
    setIndex((i) => (i + 1) % cards.length);
  };

  const handlePrev = () => {
    void playTapSound();
    stopSpeaking();
    setFlipped(false);
    setIndex((i) => (i - 1 + cards.length) % cards.length);
  };

  const handleShuffle = () => {
    void playTapSound();
    stopSpeaking();
    setFlipped(false);
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setIndex(0);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 safe-top-pad safe-bottom-pad backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Flash Card ทบทวนบทที่ ${lesson.number}`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl rounded-3xl bg-[#F5F5F7] p-5 sm:p-7 shadow-2xl border border-black/10"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#0071E3]">
              Flash Card - ทบทวนเนื้อหา · บทที่ {lesson.number}
            </p>
            <h3 className="mt-0.5 text-lg sm:text-xl font-semibold text-[#1D1D1F]">
              {lesson.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="ปิดหน้าต่าง Flash Card"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1D1D1F] shadow-xs hover:bg-[#E5E5EA] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Counter & Shuffle */}
        <div className="mt-4 flex items-center justify-between text-xs sm:text-sm text-[#6E6E73]">
          <span className="font-mono font-medium tabular-nums">
            ใบที่ {index + 1} / {cards.length}
          </span>
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-[#1D1D1F] border border-black/8 hover:bg-[#E8E8ED] transition-colors"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>สลับลำดับการ์ด</span>
          </button>
        </div>

        {/* 3D Card */}
        <div
          onClick={handleFlip}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleFlip();
            }
          }}
          className="mt-4 cursor-pointer perspective-1200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0071E3]"
        >
          <div
            className={`relative min-h-[290px] sm:min-h-[320px] w-full transition-transform duration-500 preserve-3d ${
              flipped ? 'rotate-y-180' : ''
            }`}
          >
            {/* Front Face */}
            <div className="absolute inset-0 backface-hidden rounded-2xl bg-white p-6 sm:p-8 shadow-sm border border-black/8 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0071E3]">{current.frontTitle}</span>
                <SpeakButton
                  text={`${current.frontTitle}. ${current.frontQuestion}`}
                  id={`fc-front-${current.id}`}
                  compact
                  label="ฟังคำถาม"
                />
              </div>

              <div className="my-auto py-4 text-center">
                <p className="text-lg sm:text-2xl font-semibold leading-snug text-[#1D1D1F] [text-wrap:balance]">
                  {current.frontQuestion}
                </p>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#6E6E73]">
                <RotateCw className="h-3.5 w-3.5" />
                <span>แตะการ์ดเพื่อพลิกดูสรุปคำตอบ</span>
              </div>
            </div>

            {/* Back Face */}
            <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-[#1D1D1F] p-6 sm:p-8 text-white shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#60A5FA]">คำตอบสรุป · {current.frontTitle}</span>
                <SpeakButton
                  text={`${current.backSummary}. ${current.backKeyPoints.join(' ')}`}
                  id={`fc-back-${current.id}`}
                  compact
                  label="ฟังคำตอบ"
                />
              </div>

              <div className="my-auto space-y-3 py-2">
                <p className="text-base sm:text-lg font-semibold leading-relaxed text-white">
                  {current.backSummary}
                </p>
                <ul className="space-y-1.5 text-xs sm:text-sm text-white/85">
                  {current.backKeyPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#60A5FA]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-xs text-white/60">
                <RotateCw className="h-3.5 w-3.5" />
                <span>แตะเพื่อพลิกกลับด้านหน้า</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Footer */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handlePrev}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-medium text-[#1D1D1F] border border-black/8 hover:bg-[#E8E8ED] transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>การ์ดก่อนหน้า</span>
          </button>

          <button
            type="button"
            onClick={handleFlip}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-medium text-[#0071E3] border border-[#0071E3]/25 hover:bg-[#0071E3]/5 transition-colors"
          >
            <RotateCw className="h-4 w-4" />
            <span>พลิกการ์ด</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0071E3] px-4 py-2 text-sm font-medium text-white hover:bg-[#0062C3] transition-colors"
          >
            <span>การ์ดถัดไป</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}

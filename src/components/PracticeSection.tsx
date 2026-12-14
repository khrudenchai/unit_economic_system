import { useState } from 'react';
import { CheckCircle2, HelpCircle, Lightbulb, RotateCcw, XCircle } from 'lucide-react';
import { PracticeQuestion } from '../types';
import { SpeakButton } from './SpeakButton';
import { playCorrectSound, playWrongSound } from '../utils/sound';

interface PracticeSectionProps {
  stepId: string;
  thinkPrompt: {
    question: string;
    sampleAnswer: string;
  };
  questions: PracticeQuestion[];
  onStepScoreUpdate: (score: number, total: number) => void;
  onCelebrate: () => void;
}

export function PracticeSection({
  stepId,
  thinkPrompt,
  questions,
  onStepScoreUpdate,
  onCelebrate,
}: PracticeSectionProps) {
  const [showSampleThought, setShowSampleThought] = useState(false);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [resetCounter, setResetCounter] = useState(0);

  const handleAnswered = (questionId: string, isCorrect: boolean) => {
    const nextResults = { ...results, [questionId]: isCorrect };
    setResults(nextResults);

    const score = Object.values(nextResults).filter(Boolean).length;
    onStepScoreUpdate(score, questions.length);

    if (isCorrect) {
      void playCorrectSound();
      onCelebrate();
    } else {
      void playWrongSound();
    }
  };

  const handleResetPractice = () => {
    setResults({});
    setResetCounter((c) => c + 1);
    onStepScoreUpdate(0, questions.length);
  };

  const answeredCount = Object.keys(results).length;
  const correctCount = Object.values(results).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Think Prompt Card */}
      <div className="apple-card rounded-2xl p-5 sm:p-6 bg-[#FAFAFC]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#D97706]">
            <Lightbulb className="h-4 w-4 shrink-0" />
            <span>คำถามชวนคิดประจำขั้นตอน</span>
          </div>
          <SpeakButton
            text={`${thinkPrompt.question}. แนวคิดคำตอบ: ${thinkPrompt.sampleAnswer}`}
            id={`${stepId}-think`}
            label="ฟังคำถามชวนคิด"
          />
        </div>
        <p className="mt-2.5 text-[15px] sm:text-base font-medium leading-relaxed text-[#1D1D1F]">
          {thinkPrompt.question}
        </p>

        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowSampleThought((v) => !v)}
            className="min-h-[38px] rounded-xl bg-white border border-black/10 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#0071E3] hover:bg-[#F5F5F7] transition-colors"
          >
            {showSampleThought ? 'ซ่อนแนวคำตอบ' : 'ดูแนวคำตอบชวนคิด'}
          </button>
          {showSampleThought && (
            <div className="mt-3 rounded-xl bg-white border border-black/8 p-4 text-sm leading-relaxed text-[#3A3A3C]">
              <strong className="font-semibold text-[#1D1D1F]">แนวคำตอบ: </strong>
              {thinkPrompt.sampleAnswer}
            </div>
          )}
        </div>
      </div>

      {/* Practice Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div>
          <h3 className="text-lg font-semibold text-[#1D1D1F]">แบบฝึกทักษะตรวจสอบความเข้าใจ</h3>
          <p className="text-sm text-[#6E6E73] tabular-nums">
            ตอบแล้ว {answeredCount} / {questions.length} ข้อ · ได้คะแนน {correctCount} คะแนน
          </p>
        </div>
        {answeredCount > 0 && (
          <button
            type="button"
            onClick={handleResetPractice}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] hover:bg-[#E8E8ED] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>ลองทำขั้นตอนนี้ใหม่</span>
          </button>
        )}
      </div>

      {/* Question List */}
      <div className="space-y-4">
        {questions.map((q, idx) => (
          <PracticeQuestionCard
            key={`${q.id}-${resetCounter}`}
            index={idx + 1}
            question={q}
            onAnswered={(isCorrect) => handleAnswered(q.id, isCorrect)}
          />
        ))}
      </div>
    </div>
  );
}

function PracticeQuestionCard({
  index,
  question,
  onAnswered,
}: {
  index: number;
  question: PracticeQuestion;
  onAnswered: (isCorrect: boolean) => void;
}) {
  const typeLabel = {
    mcq: 'ปรนัย',
    tf: 'ถูก / ผิด',
    fill: 'เติมคำ',
    match: 'จับคู่',
  }[question.type];

  return (
    <div className="apple-card rounded-2xl p-5 sm:p-6">
      <div className="mb-3 flex items-center justify-between gap-2 text-xs text-[#6E6E73]">
        <span className="font-medium tabular-nums">
          ข้อที่ {index} · รูปแบบ{typeLabel}
        </span>
      </div>

      {question.type === 'mcq' && <McqPractice question={question} onAnswered={onAnswered} />}
      {question.type === 'tf' && <TfPractice question={question} onAnswered={onAnswered} />}
      {question.type === 'fill' && <FillPractice question={question} onAnswered={onAnswered} />}
      {question.type === 'match' && <MatchPractice question={question} onAnswered={onAnswered} />}
    </div>
  );
}

function McqPractice({
  question,
  onAnswered,
}: {
  question: Extract<PracticeQuestion, { type: 'mcq' }>;
  onAnswered: (isCorrect: boolean) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const submitted = selected !== null;
  const isCorrect = selected === question.correctIndex;

  const choose = (idx: number) => {
    if (submitted) return;
    setSelected(idx);
    onAnswered(idx === question.correctIndex);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[15px] sm:text-base font-medium leading-relaxed text-[#1D1D1F]">
          {question.prompt}
        </p>
        <SpeakButton text={question.prompt} id={`${question.id}-prompt`} compact label="ฟังโจทย์" />
      </div>

      <div className="space-y-2.5">
        {question.options.map((opt, idx) => {
          const isPicked = selected === idx;
          const isRightOption = idx === question.correctIndex;

          let cardClass = 'border-black/10 bg-[#FAFAFC] hover:bg-[#F0F0F5] text-[#1D1D1F]';
          if (submitted) {
            if (isRightOption) {
              cardClass = 'border-[#059669] bg-[#ECFDF5] text-[#065F46]';
            } else if (isPicked) {
              cardClass = 'border-[#E11D48] bg-[#FFF1F2] text-[#9F1239]';
            } else {
              cardClass = 'border-black/6 bg-[#FAFAFC] text-[#8E8E93]';
            }
          }

          return (
            <div key={idx} className="flex items-center gap-2">
              <button
                type="button"
                disabled={submitted}
                onClick={() => choose(idx)}
                className={`flex flex-1 min-h-[46px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm sm:text-[15px] transition-colors ${cardClass}`}
              >
                <span>{opt}</span>
                {submitted && isRightOption && <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />}
                {submitted && isPicked && !isRightOption && (
                  <XCircle className="h-4 w-4 text-[#E11D48] shrink-0" />
                )}
              </button>
              <SpeakButton text={opt} id={`${question.id}-opt-${idx}`} compact label="ฟังตัวเลือก" />
            </div>
          );
        })}
      </div>

      {submitted && <FeedbackBox isCorrect={isCorrect} explanation={question.explanation} />}
    </div>
  );
}

function TfPractice({
  question,
  onAnswered,
}: {
  question: Extract<PracticeQuestion, { type: 'tf' }>;
  onAnswered: (isCorrect: boolean) => void;
}) {
  const [selected, setSelected] = useState<boolean | null>(null);
  const submitted = selected !== null;
  const isCorrect = selected === question.correctAnswer;

  const choose = (val: boolean) => {
    if (submitted) return;
    setSelected(val);
    onAnswered(val === question.correctAnswer);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[15px] sm:text-base font-medium leading-relaxed text-[#1D1D1F]">
          {question.prompt}
        </p>
        <SpeakButton text={question.prompt} id={`${question.id}-prompt`} compact label="ฟังโจทย์" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'ถูก (ใช่)', val: true },
          { label: 'ผิด (ไม่ใช่)', val: false },
        ].map((item) => {
          const isPicked = selected === item.val;
          const isRightOption = question.correctAnswer === item.val;

          let cls = 'border-black/10 bg-[#FAFAFC] hover:bg-[#F0F0F5] text-[#1D1D1F]';
          if (submitted) {
            if (isRightOption) {
              cls = 'border-[#059669] bg-[#ECFDF5] text-[#065F46]';
            } else if (isPicked) {
              cls = 'border-[#E11D48] bg-[#FFF1F2] text-[#9F1239]';
            } else {
              cls = 'border-black/6 bg-[#FAFAFC] text-[#8E8E93]';
            }
          }

          return (
            <button
              key={String(item.val)}
              type="button"
              disabled={submitted}
              onClick={() => choose(item.val)}
              className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm sm:text-base font-medium transition-colors ${cls}`}
            >
              <span>{item.label}</span>
              {submitted && isRightOption && <CheckCircle2 className="h-4 w-4 text-[#059669]" />}
              {submitted && isPicked && !isRightOption && <XCircle className="h-4 w-4 text-[#E11D48]" />}
            </button>
          );
        })}
      </div>

      {submitted && <FeedbackBox isCorrect={isCorrect} explanation={question.explanation} />}
    </div>
  );
}

function FillPractice({
  question,
  onAnswered,
}: {
  question: Extract<PracticeQuestion, { type: 'fill' }>;
  onAnswered: (isCorrect: boolean) => void;
}) {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const submitted = selectedWord !== null;
  const isCorrect = selectedWord === question.correctWord;

  const fullSpeech = `${question.promptBefore} ช่องว่าง ${question.promptAfter}`;

  const choose = (word: string) => {
    if (submitted) return;
    setSelectedWord(word);
    onAnswered(word === question.correctWord);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[15px] sm:text-base font-medium leading-loose text-[#1D1D1F]">
          {question.promptBefore}{' '}
          <span
            className={`inline-block min-w-[96px] rounded-lg border px-3 py-0.5 text-center font-semibold ${
              !submitted
                ? 'border-dashed border-[#0071E3] bg-[#0071E3]/5 text-[#0071E3]'
                : isCorrect
                  ? 'border-[#059669] bg-[#ECFDF5] text-[#059669]'
                  : 'border-[#E11D48] bg-[#FFF1F2] text-[#E11D48]'
            }`}
          >
            {selectedWord ?? '......'}
          </span>{' '}
          {question.promptAfter}
        </p>
        <SpeakButton text={fullSpeech} id={`${question.id}-prompt`} compact label="ฟังโจทย์" />
      </div>

      <div className="flex flex-wrap gap-2">
        {question.wordBank.map((word) => {
          const isPicked = selectedWord === word;
          const isRight = word === question.correctWord;
          let cls = 'border-black/10 bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED]';
          if (submitted) {
            if (isRight) cls = 'border-[#059669] bg-[#ECFDF5] text-[#065F46]';
            else if (isPicked) cls = 'border-[#E11D48] bg-[#FFF1F2] text-[#9F1239]';
            else cls = 'border-black/5 bg-[#FAFAFC] text-[#8E8E93]';
          }
          return (
            <button
              key={word}
              type="button"
              disabled={submitted}
              onClick={() => choose(word)}
              className={`min-h-[42px] rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${cls}`}
            >
              {word}
            </button>
          );
        })}
      </div>

      {submitted && <FeedbackBox isCorrect={isCorrect} explanation={question.explanation} />}
    </div>
  );
}

function MatchPractice({
  question,
  onAnswered,
}: {
  question: Extract<PracticeQuestion, { type: 'match' }>;
  onAnswered: (isCorrect: boolean) => void;
}) {
  // Deterministic shuffled order for right column
  const [rightOrder] = useState(() => {
    const arr = [...question.pairs];
    if (arr.length >= 2) {
      const first = arr.shift()!;
      arr.push(first);
    }
    return arr;
  });

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(question.pairs[0]?.id ?? null);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const assignRight = (rightText: string) => {
    if (submitted || !selectedLeftId) return;
    const next = { ...assignments, [selectedLeftId]: rightText };
    setAssignments(next);

    // Move cursor to next unassigned left item
    const nextUnassigned = question.pairs.find((p) => !next[p.id]);
    if (nextUnassigned) {
      setSelectedLeftId(nextUnassigned.id);
    }
  };

  const allAssigned = question.pairs.every((p) => Boolean(assignments[p.id]));

  const handleCheck = () => {
    if (!allAssigned || submitted) return;
    const allCorrect = question.pairs.every((p) => assignments[p.id] === p.right);
    setSubmitted(true);
    onAnswered(allCorrect);
  };

  const isCorrect = submitted && question.pairs.every((p) => assignments[p.id] === p.right);

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[15px] sm:text-base font-medium text-[#1D1D1F]">{question.prompt}</p>
          <p className="mt-0.5 text-xs text-[#6E6E73]">
            วิธีทำ: กดเลือกหัวข้อฝั่งซ้าย แล้วกดคำตอบที่ตรงกันฝั่งขวา
          </p>
        </div>
        <SpeakButton text={question.prompt} id={`${question.id}-prompt`} compact label="ฟังโจทย์" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Left Column */}
        <div className="space-y-2">
          {question.pairs.map((p, idx) => {
            const active = selectedLeftId === p.id && !submitted;
            const assignedVal = assignments[p.id];
            const pairRight = submitted ? p.right === assignedVal : undefined;

            let cls = 'border-black/10 bg-[#FAFAFC]';
            if (active) cls = 'border-[#0071E3] bg-[#0071E3]/8 ring-1 ring-[#0071E3]';
            if (submitted) {
              cls = pairRight
                ? 'border-[#059669] bg-[#ECFDF5]'
                : 'border-[#E11D48] bg-[#FFF1F2]';
            }

            return (
              <button
                key={p.id}
                type="button"
                disabled={submitted}
                onClick={() => setSelectedLeftId(p.id)}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${cls}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0071E3] tabular-nums">ข้อ {idx + 1}</span>
                  {assignedVal && (
                    <span className="text-[11px] font-medium text-[#48484A] truncate max-w-[160px]">
                      จับคู่กับ: {assignedVal}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-medium text-[#1D1D1F]">{p.left}</p>
              </button>
            );
          })}
        </div>

        {/* Right Column */}
        <div className="space-y-2">
          {rightOrder.map((p) => {
            const matchedLeft = question.pairs.find((lp) => assignments[lp.id] === p.right);
            return (
              <button
                key={p.id}
                type="button"
                disabled={submitted}
                onClick={() => assignRight(p.right)}
                className={`flex w-full min-h-[56px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${
                  matchedLeft
                    ? 'border-[#0071E3]/40 bg-[#0071E3]/5 text-[#1D1D1F]'
                    : 'border-black/10 bg-white hover:bg-[#F5F5F7] text-[#1D1D1F]'
                }`}
              >
                <span>{p.right}</span>
                {matchedLeft && (
                  <span className="shrink-0 rounded-md bg-[#0071E3] px-2 py-0.5 text-[11px] font-semibold text-white">
                    ข้อ {question.pairs.findIndex((x) => x.id === matchedLeft.id) + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {!submitted && (
        <button
          type="button"
          disabled={!allAssigned}
          onClick={handleCheck}
          className={`min-h-[42px] rounded-xl px-5 py-2 text-sm font-medium transition-colors ${
            allAssigned
              ? 'bg-[#0071E3] text-white hover:bg-[#0062C3]'
              : 'bg-[#E5E5EA] text-[#8E8E93] cursor-not-allowed'
          }`}
        >
          ตรวจคำตอบจับคู่
        </button>
      )}

      {submitted && (
        <FeedbackBox
          isCorrect={isCorrect}
          explanation={question.explanation}
          extra={!isCorrect ? 'คำตอบที่ถูก: ' + question.pairs.map((p) => `${p.left} → ${p.right}`).join(' | ') : undefined}
        />
      )}
    </div>
  );
}

function FeedbackBox({
  isCorrect,
  explanation,
  extra,
}: {
  isCorrect: boolean;
  explanation: string;
  extra?: string;
}) {
  return (
    <div
      className={`rounded-xl border p-4 text-sm leading-relaxed ${
        isCorrect
          ? 'border-[#059669]/25 bg-[#ECFDF5] text-[#065F46]'
          : 'border-[#E11D48]/25 bg-[#FFF1F2] text-[#9F1239]'
      }`}
    >
      <div className="flex items-center gap-2 font-semibold">
        {isCorrect ? (
          <>
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>ถูกต้อง เก่งมาก!</span>
          </>
        ) : (
          <>
            <HelpCircle className="h-4 w-4 shrink-0" />
            <span>ยังไม่ตรง ลองทบทวนดูอีกครั้งนะ</span>
          </>
        )}
      </div>
      <p className="mt-1.5 text-[#1D1D1F]">{explanation}</p>
      {extra && <p className="mt-1 text-xs font-medium text-[#9F1239]">{extra}</p>}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { speakThai, subscribeTts } from '../utils/tts';

interface SpeakButtonProps {
  text: string;
  id: string;
  label?: string;
  compact?: boolean;
}

export function SpeakButton({ text, id, label = 'ฟังเสียง', compact = false }: SpeakButtonProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    return subscribeTts(setActiveId);
  }, []);

  const isPlaying = activeId === id;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speakThai(text, id);
      }}
      aria-label={isPlaying ? 'หยุดฟังเสียง' : label}
      title={isPlaying ? 'หยุดฟังเสียง' : label}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] ${
        compact ? 'min-h-[36px] px-2.5 py-1.5 text-xs' : 'min-h-[40px] px-3 py-1.5 text-xs font-medium'
      } ${
        isPlaying
          ? 'border-[#0071E3] bg-[#0071E3] text-white'
          : 'border-black/10 bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED]'
      }`}
    >
      {isPlaying ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
      {!compact && <span>{isPlaying ? 'กำลังอ่าน' : label}</span>}
    </button>
  );
}

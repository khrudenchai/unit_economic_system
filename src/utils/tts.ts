// Thai Text-to-Speech (Web Speech API) helper for listening to questions, choices, and lesson content

let activeId: string | null = null;
const listeners = new Set<(id: string | null) => void>();

function notify(id: string | null) {
  activeId = id;
  listeners.forEach((cb) => cb(id));
}

export function subscribeTts(cb: (id: string | null) => void): () => void {
  listeners.add(cb);
  cb(activeId);
  return () => {
    listeners.delete(cb);
  };
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    notify(null);
    return;
  }
  window.speechSynthesis.cancel();
  notify(null);
}

export function speakThai(text: string, id: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  const synth = window.speechSynthesis;

  if (activeId === id) {
    synth.cancel();
    notify(null);
    return;
  }

  synth.cancel();

  const cleanText = text.replace(/\s+/g, ' ').trim();
  if (!cleanText) return;

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'th-TH';
  utterance.rate = 0.98;
  utterance.pitch = 1.02;

  const voices = synth.getVoices();
  const thaiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('th'));
  if (thaiVoice) {
    utterance.voice = thaiVoice;
  }

  utterance.onstart = () => notify(id);
  utterance.onend = () => notify(null);
  utterance.onerror = () => notify(null);

  notify(id);
  synth.speak(utterance);
}

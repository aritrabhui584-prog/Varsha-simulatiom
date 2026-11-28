/**
 * speechEngine.ts
 * Bulletproof Hindi/English Web Speech API controller for VARSHA (Swara — hi-IN).
 *
 * Mitigates all known Chromium / Edge SpeechSynthesis failure modes:
 * - Async voice resolution with 600ms timeout & guaranteed fallback
 * - Persistent window.__varshaActiveUtterance reference (prevents mid-sentence GC)
 * - <=140-char sentence chunking (prevents Chromium 15s cloud neural TTS stall)
 * - 120ms post-cancel() buffer before speak()
 * - 4,000ms speechSynthesis.resume() keep-alive heartbeat
 * - 1,800ms onstart watchdog recovery to local hi-IN / en-IN voice
 * - Synchronous user-gesture audio unlock helper
 */

declare global {
  interface Window {
    __varshaActiveUtterance?: SpeechSynthesisUtterance | null;
  }
}

export interface SpeechQueueCallbacks {
  onStart?: () => void;
  onBoundary?: (globalCharIndex: number) => void;
  onEnd?: () => void;
  onError?: (err: unknown) => void;
}

export interface SpeechQueueHandle {
  cancel: () => void;
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeSessionId = 0;
let activeCancelTimeout: ReturnType<typeof setTimeout> | null = null;
let activeWatchdogTimeout: ReturnType<typeof setTimeout> | null = null;
let activeHeartbeatInterval: ReturnType<typeof setInterval> | null = null;

function clearInternalTimers() {
  if (activeCancelTimeout) {
    clearTimeout(activeCancelTimeout);
    activeCancelTimeout = null;
  }
  if (activeWatchdogTimeout) {
    clearTimeout(activeWatchdogTimeout);
    activeWatchdogTimeout = null;
  }
  if (activeHeartbeatInterval) {
    clearInterval(activeHeartbeatInterval);
    activeHeartbeatInterval = null;
  }
}

/**
 * Unlock browser audio autoplay permissions synchronously inside a user click handler.
 */
export function unlockSpeechAudio(): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.getVoices();
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    if (!window.speechSynthesis.speaking) {
      const warmUp = new SpeechSynthesisUtterance('');
      warmUp.volume = 0;
      warmUp.rate = 1.0;
      window.speechSynthesis.speak(warmUp);
    }
  } catch {
    // Ignore if speechSynthesis is blocked in restricted environments
  }
}

/**
 * Pick best voice from a loaded list in strict priority order:
 * 1. Microsoft Swara Online (Natural) (hi-IN)
 * 2. Google हिन्दी (hi-IN)
 * 3. Any voice with lang starting with 'hi'
 * 4. Any female English-India voice (Microsoft Neerja Online, en-IN)
 * 5. First available system voice (never undefined if any voice exists)
 */
export function pickBestHindiFemaleVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const swaraNatural = voices.find(
    v => v.name.includes('Swara') && (v.name.includes('Natural') || v.name.includes('Online'))
  );
  if (swaraNatural) return swaraNatural;

  const swaraDesktop = voices.find(v => v.name.includes('Swara'));
  if (swaraDesktop) return swaraDesktop;

  const googleHindi = voices.find(
    v => v.lang.toLowerCase().startsWith('hi') && (v.name.includes('Google') || v.name.includes('हिन्दी') || v.name.includes('Hindi'))
  );
  if (googleHindi) return googleHindi;

  const anyHindi = voices.find(v => v.lang.toLowerCase().startsWith('hi'));
  if (anyHindi) return anyHindi;

  const neerjaEnIn = voices.find(
    v => v.lang.toLowerCase() === 'en-in' && (v.name.includes('Neerja') || v.name.toLowerCase().includes('female'))
  );
  if (neerjaEnIn) return neerjaEnIn;

  const anyEnIn = voices.find(v => v.lang.toLowerCase() === 'en-in');
  if (anyEnIn) return anyEnIn;

  return voices[0] || null;
}

/**
 * Local offline-safe fallback voice when an online neural voice stalls.
 */
export function resolveLocalFallbackVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const localHindi = voices.find(
    v => v.lang.toLowerCase().startsWith('hi') && v.localService
  );
  if (localHindi) return localHindi;

  const anyHindiNonOnline = voices.find(
    v => v.lang.toLowerCase().startsWith('hi') && !v.name.includes('Online')
  );
  if (anyHindiNonOnline) return anyHindiNonOnline;

  const localEnIn = voices.find(
    v => v.lang.toLowerCase() === 'en-in' && v.localService
  );
  if (localEnIn) return localEnIn;

  const anyEnIn = voices.find(v => v.lang.toLowerCase() === 'en-in');
  if (anyEnIn) return anyEnIn;

  const anyLocal = voices.find(v => v.localService);
  return anyLocal || voices[0] || null;
}

/**
 * Async voice resolver: waits for speechSynthesis.onvoiceschanged with a 600ms timeout.
 */
export function resolveHindiFemaleVoice(): Promise<SpeechSynthesisVoice | null> {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    return Promise.resolve(null);
  }

  const immediate = window.speechSynthesis.getVoices();
  if (immediate && immediate.length > 0) {
    cachedVoices = immediate;
    return Promise.resolve(pickBestHindiFemaleVoice(immediate));
  }

  if (cachedVoices.length > 0) {
    return Promise.resolve(pickBestHindiFemaleVoice(cachedVoices));
  }

  return new Promise(resolve => {
    let settled = false;
    const finish = (voices: SpeechSynthesisVoice[]) => {
      if (settled) return;
      settled = true;
      if (voices.length > 0) cachedVoices = voices;
      try {
        window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
      } catch {
        // Ignore if removeEventListener not supported
      }
      resolve(pickBestHindiFemaleVoice(voices));
    };

    const onVoicesChanged = () => {
      const loaded = window.speechSynthesis.getVoices();
      if (loaded && loaded.length > 0) {
        finish(loaded);
      }
    };

    try {
      window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
    } catch {
      window.speechSynthesis.onvoiceschanged = onVoicesChanged;
    }

    setTimeout(() => {
      finish(window.speechSynthesis.getVoices() || []);
    }, 600);
  });
}

export interface SpeechChunk {
  text: string;
  startOffset: number;
}

/**
 * Split long chapter paragraphs into <=140-character chunks on '।', '.', or ','
 * while preserving exact character offsets for onboundary keyword synchronization.
 */
export function splitIntoSpeechChunks(text: string, maxLen: number = 140): SpeechChunk[] {
  const clean = text.trim();
  if (!clean) return [];

  // Split into clauses keeping delimiters attached
  const rawClauses: SpeechChunk[] = [];
  const delimiterRegex = /[^।.,]+[।.,]?/g;
  let match: RegExpExecArray | null;
  while ((match = delimiterRegex.exec(clean)) !== null) {
    const seg = match[0];
    if (seg.trim().length > 0) {
      rawClauses.push({ text: seg.trim(), startOffset: match.index });
    }
  }

  if (rawClauses.length === 0) {
    rawClauses.push({ text: clean, startOffset: 0 });
  }

  const chunks: SpeechChunk[] = [];
  let currentText = '';
  let currentOffset = 0;

  const pushOversized = (clause: SpeechChunk) => {
    let remaining = clause.text;
    let offset = clause.startOffset;
    while (remaining.length > maxLen) {
      let splitAt = remaining.lastIndexOf(' ', maxLen);
      if (splitAt <= 0) splitAt = maxLen;
      const part = remaining.slice(0, splitAt).trim();
      if (part) chunks.push({ text: part, startOffset: offset });
      const advance = splitAt + 1;
      offset += advance;
      remaining = remaining.slice(advance).trimStart();
    }
    if (remaining) chunks.push({ text: remaining, startOffset: offset });
  };

  for (const clause of rawClauses) {
    if (clause.text.length > maxLen) {
      if (currentText) {
        chunks.push({ text: currentText, startOffset: currentOffset });
        currentText = '';
      }
      pushOversized(clause);
      continue;
    }

    if (!currentText) {
      currentText = clause.text;
      currentOffset = clause.startOffset;
    } else if (currentText.length + 1 + clause.text.length <= maxLen) {
      currentText = `${currentText} ${clause.text}`;
    } else {
      chunks.push({ text: currentText, startOffset: currentOffset });
      currentText = clause.text;
      currentOffset = clause.startOffset;
    }
  }

  if (currentText) {
    chunks.push({ text: currentText, startOffset: currentOffset });
  }

  return chunks;
}

/**
 * Cancel any active speech synthesis immediately and reset watchdog/heartbeat timers.
 */
export function cancelActiveSpeech(): void {
  activeSessionId++;
  clearInternalTimers();
  if (typeof window !== 'undefined') {
    window.__varshaActiveUtterance = null;
    if (window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }
}

/**
 * Speak text reliably via queued <=140-char chunks, 120ms post-cancel buffer,
 * 4,000ms resume() heartbeat, and 1,800ms onstart watchdog fallback.
 */
export function speakQueuedText(
  text: string,
  callbacks: SpeechQueueCallbacks = {},
  fallbackEnText?: string
): SpeechQueueHandle {
  cancelActiveSpeech();
  const sessionId = activeSessionId;

  if (typeof window === 'undefined' || !window.speechSynthesis) {
    return { cancel: () => {} };
  }

  const hiChunks = splitIntoSpeechChunks(text, 140);
  const enChunks = fallbackEnText ? splitIntoSpeechChunks(fallbackEnText, 140) : null;
  if (hiChunks.length === 0 && (!enChunks || enChunks.length === 0)) {
    callbacks.onEnd?.();
    return { cancel: () => {} };
  }

  let hasNotifiedStart = false;
  let forceLocalFallback = false;

  const startHeartbeat = () => {
    if (activeHeartbeatInterval) clearInterval(activeHeartbeatInterval);
    activeHeartbeatInterval = setInterval(() => {
      if (sessionId !== activeSessionId) {
        clearInternalTimers();
        return;
      }
      try {
        if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch {
        // Ignore
      }
    }, 4000);
  };

  const speakChunkAt = (chunkIdx: number, primaryVoice: SpeechSynthesisVoice | null) => {
    if (sessionId !== activeSessionId) return;

    const chosenVoice = forceLocalFallback ? resolveLocalFallbackVoice() : primaryVoice;
    const isHindiVoice = Boolean(chosenVoice && chosenVoice.lang.toLowerCase().startsWith('hi'));
    const activeChunks = !isHindiVoice && enChunks && enChunks.length > 0 ? enChunks : hiChunks;

    if (chunkIdx >= activeChunks.length) {
      clearInternalTimers();
      window.__varshaActiveUtterance = null;
      callbacks.onEnd?.();
      return;
    }

    const chunk = activeChunks[chunkIdx];
    const utterance = new SpeechSynthesisUtterance(chunk.text);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang || (isHindiVoice ? 'hi-IN' : 'en-IN');
    } else {
      utterance.lang = enChunks && enChunks.length > 0 ? 'en-IN' : 'hi-IN';
    }
    utterance.volume = 1.0;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Prevent Chromium garbage-collecting the utterance mid-sentence
    window.__varshaActiveUtterance = utterance;

    let started = false;
    let retriedWithFallback = false;

    if (activeWatchdogTimeout) clearTimeout(activeWatchdogTimeout);
    activeWatchdogTimeout = setTimeout(() => {
      if (sessionId !== activeSessionId || started || retriedWithFallback) return;
      retriedWithFallback = true;
      forceLocalFallback = true;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
      setTimeout(() => {
        if (sessionId !== activeSessionId) return;
        speakChunkAt(chunkIdx, primaryVoice);
      }, 120);
    }, 1800);

    utterance.onstart = () => {
      if (sessionId !== activeSessionId) return;
      started = true;
      if (activeWatchdogTimeout) {
        clearTimeout(activeWatchdogTimeout);
        activeWatchdogTimeout = null;
      }
      if (!hasNotifiedStart) {
        hasNotifiedStart = true;
        callbacks.onStart?.();
      }
    };

    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      if (sessionId !== activeSessionId) return;
      callbacks.onBoundary?.(chunk.startOffset + (event.charIndex || 0));
    };

    utterance.onend = () => {
      if (sessionId !== activeSessionId || retriedWithFallback) return;
      if (activeWatchdogTimeout) {
        clearTimeout(activeWatchdogTimeout);
        activeWatchdogTimeout = null;
      }
      speakChunkAt(chunkIdx + 1, primaryVoice);
    };

    utterance.onerror = (e: SpeechSynthesisErrorEvent) => {
      if (sessionId !== activeSessionId || retriedWithFallback) return;
      if (activeWatchdogTimeout) {
        clearTimeout(activeWatchdogTimeout);
        activeWatchdogTimeout = null;
      }
      if (e?.error === 'interrupted' || e?.error === 'canceled') return;

      if (!forceLocalFallback) {
        retriedWithFallback = true;
        forceLocalFallback = true;
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
        setTimeout(() => {
          if (sessionId !== activeSessionId) return;
          speakChunkAt(chunkIdx, primaryVoice);
        }, 120);
        return;
      }

      clearInternalTimers();
      window.__varshaActiveUtterance = null;
      callbacks.onError?.(e);
    };

    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      clearInternalTimers();
      window.__varshaActiveUtterance = null;
      callbacks.onError?.(err);
    }
  };

  // Always wait 120ms after cancel() before speak() so Chromium's audio pipeline finishes flushing
  activeCancelTimeout = setTimeout(() => {
    if (sessionId !== activeSessionId) return;
    resolveHindiFemaleVoice().then(voice => {
      if (sessionId !== activeSessionId) return;
      startHeartbeat();
      speakChunkAt(0, voice);
    });
  }, 120);

  return {
    cancel: () => {
      if (sessionId === activeSessionId) {
        cancelActiveSpeech();
      }
    }
  };
}

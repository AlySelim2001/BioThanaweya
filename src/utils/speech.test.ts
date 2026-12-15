import { describe, it, expect, vi, afterEach } from 'vitest';
import { canSpeak, speakTerm } from './speech';

describe('speech utility', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns false safely when speechSynthesis is unavailable', () => {
    vi.stubGlobal('window', {});
    expect(canSpeak()).toBe(false);
    expect(speakTerm('Sarcomere', 'en-US')).toBe(false);
  });

  it('speaks term when speechSynthesis and SpeechSynthesisUtterance exist', () => {
    const cancel = vi.fn();
    const speak = vi.fn();
    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      constructor(t: string) {
        this.text = t;
      }
    }
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);
    vi.stubGlobal('window', { speechSynthesis: { cancel, speak } });
    expect(canSpeak()).toBe(true);
    expect(speakTerm('Sarcomere', 'en-US')).toBe(true);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(1);
  });
});

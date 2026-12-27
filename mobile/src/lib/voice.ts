import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { ExpoSpeechRecognitionModule as Ear, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { actions, getState } from './store';
import { join } from './speech';

const web = Platform.OS === 'web';
export const TONGUES: [string, string][] = [['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano'], ['pt', 'Português'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['tr', 'Türkçe'], ['ar', 'العربية']];
const HOME: Record<string, [string, string[]]> = {
  en: ['en-US', ['US', 'GB', 'AU', 'CA', 'IN', 'IE', 'NZ', 'ZA']], de: ['de-DE', ['DE', 'AT', 'CH']], fr: ['fr-FR', ['FR', 'CA', 'CH', 'BE']], es: ['es-ES', ['ES', 'MX', 'US', 'AR']], it: ['it-IT', ['IT', 'CH']],
  pt: ['pt-PT', ['PT', 'BR']], nl: ['nl-NL', ['NL', 'BE']], pl: ['pl-PL', ['PL']], tr: ['tr-TR', ['TR']], ar: ['ar-SA', ['SA', 'EG', 'AE']],
};
const device = () => Intl.DateTimeFormat().resolvedOptions().locale || 'en-US';
/** Speech services don't know every pairing. English set to Austria would fail, so it becomes plain English. */
export const tongue = (chosen?: string) => {
  const [lang, ...rest] = device().split('-'); const region = rest.find((x) => /^[A-Z]{2}$/.test(x)) ?? ''; const l = chosen ?? lang; const h = HOME[l];
  return h ? (h[1].includes(region) ? `${l}-${region}` : h[0]) : device();
};
export const tongueName = (chosen?: string) => { const l = tongue(chosen).split('-')[0]; return TONGUES.find(([id]) => id === l)?.[1] ?? l; };
const can = () => { try { return Ear.isRecognitionAvailable(); } catch { return false; } };
/** True when the phone can turn speech into text by itself, so that nothing has to leave it. */
const alone = () => { try { return !web && !getState().voiceHereFailed && Ear.supportsOnDeviceRecognition(); } catch { return false; } };

export interface Voice { can: boolean; on: boolean; /** Words heard since it was switched on */ heard: number; asking: boolean; problem?: string; toggle: () => void; agree: () => void; refuse: () => void; typed: (t: string) => void; speak: (lang: string) => void }

/** Writes what someone says into `text`, after what is already there. The sound itself is never kept. */
export function useVoice(text: string, onText: (t: string) => void): Voice {
  const [able] = useState(can); const [on, setOn] = useState(false); const [asking, setAsking] = useState(false); const [problem, setProblem] = useState<string>(); const [heard, setHeard] = useState(0);
  const base = useRef(text); const now = useRef(text); const count = useRef(0); const first = useRef(0); const want = useRef(false); const mine = useRef(false); const here = useRef(false); const got = useRef(false); const quiet = useRef(0);
  const write = useRef(onText); useEffect(() => { write.current = onText; });
  const off = useCallback((why?: string) => { want.current = false; setOn(false); if (why) setProblem(why); }, []);
  const listen = useCallback(() => {
    base.current = now.current; got.current = false; mine.current = true;
    try { Ear.start({ lang: tongue(getState().tongue), interimResults: true, continuous: true, maxAlternatives: 1, requiresOnDeviceRecognition: here.current, addsPunctuation: true, iosTaskHint: 'dictation' }); }
    catch { mine.current = false; off('The microphone didn’t start. Try again, or type.'); }
  }, [off]);
  const begin = useCallback(async () => {
    setProblem(undefined); here.current = alone(); if (!here.current && !getState().voiceOut) { setAsking(true); return; }
    Keyboard.dismiss(); quiet.current = 0; count.current = 0; first.current = now.current.split(/\s+/).filter(Boolean).length; setHeard(0); want.current = true; setOn(true);
    if (!web) { const p = await (here.current ? Ear.requestMicrophonePermissionsAsync() : Ear.requestPermissionsAsync()).catch(() => undefined); if (!want.current) return; if (!p?.granted) return off('Allow the microphone in your phone’s settings first. You can also type.'); }
    listen();
  }, [listen, off]);
  useSpeechRecognitionEvent('result', (e) => {
    const said = e?.results?.[0]?.transcript?.trim(); if (!mine.current || !said) return;
    got.current = true; quiet.current = 0; now.current = join(base.current, said); if (e.isFinal) base.current = now.current;
    count.current = Math.max(count.current, now.current.split(/\s+/).length - first.current); setHeard(count.current); write.current(now.current);
  });
  // Phones and browsers stop by themselves after a pause. People don't, so it goes on until they say so.
  useSpeechRecognitionEvent('end', () => {
    if (!mine.current) return; mine.current = false; base.current = now.current; if (!want.current) return;
    if (!got.current && ++quiet.current > 1) return off('Nothing came through, so listening stopped.');
    setTimeout(() => { if (want.current) listen(); }, 250);
  });
  useSpeechRecognitionEvent('error', (e) => {
    if (!mine.current || !want.current || ['aborted', 'no-speech', 'speech-timeout', 'nomatch'].includes(e.error)) return;
    if (here.current && ['language-not-supported', 'service-not-allowed', 'not-allowed', 'client', 'unknown'].includes(e.error)) { actions.patch({ voiceHereFailed: true }); off(); if (getState().voiceOut) begin(); else setAsking(true); return; }
    off(e.error === 'not-allowed' ? `${web ? 'Your browser' : 'Your phone'} blocked the microphone. Allow it, or type.` : e.error === 'network' ? 'Turning speech into text needs the internet here. You can type instead.'
      : e.error === 'language-not-supported' ? `This ${web ? 'browser' : 'phone'} can’t understand ${tongueName(getState().tongue)}. Pick another language, or type.` : e.error === 'audio-capture' ? 'No microphone found. You can type instead.' : 'Listening stopped. Tap to go on, or type.');
  });
  useEffect(() => () => { if (mine.current) { want.current = false; mine.current = false; try { Ear.abort(); } catch { /* It had stopped already. */ } } }, []);
  return {
    can: able, on, heard, asking, problem,
    toggle: () => { if (on) { off(); try { Ear.stop(); } catch { /* It had stopped already. */ } } else begin(); },
    agree: () => { setAsking(false); actions.patch({ voiceOut: true }); begin(); },
    refuse: () => setAsking(false),
    typed: (t) => { now.current = t; base.current = t; if (problem) setProblem(undefined); },
    speak: (l) => { actions.patch({ tongue: l }); if (want.current) { try { Ear.stop(); } catch { /* It restarts by itself, in the new language. */ } } },
  };
}

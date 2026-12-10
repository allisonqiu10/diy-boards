import { useCallback, useReducer, useRef } from 'react';

interface H<T> {
  past: T[];
  present: T;
  future: T[];
}
type A<T> =
  | { t: 'live'; next: T }
  | { t: 'push'; next: T }
  | { t: 'commit'; before: T }
  | { t: 'undo' }
  | { t: 'redo' }
  | { t: 'reset'; value: T };

const LIMIT = 120;

function reducer<T>(s: H<T>, a: A<T>): H<T> {
  switch (a.t) {
    case 'live':
      return { ...s, present: a.next };
    case 'push':
      if (a.next === s.present) return s;
      return { past: [...s.past, s.present].slice(-LIMIT), present: a.next, future: [] };
    case 'commit':
      if (a.before === s.present) return s;
      return { past: [...s.past, a.before].slice(-LIMIT), present: s.present, future: [] };
    case 'undo':
      if (!s.past.length) return s;
      return { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present, ...s.future] };
    case 'redo':
      if (!s.future.length) return s;
      return { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) };
    case 'reset':
      return { past: [], present: a.value, future: [] };
  }
}

/**
 * Undo history with "gestures": a drag or a typing session is one step,
 * no matter how many intermediate states it passes through.
 */
export function useHistory<T>(initial: T) {
  const [s, dispatch] = useReducer(reducer as (s: H<T>, a: A<T>) => H<T>, { past: [], present: initial, future: [] });
  const ref = useRef(s);
  ref.current = s;
  const gesture = useRef<T | null>(null);

  return {
    present: s.present,
    canUndo: s.past.length > 0,
    canRedo: s.future.length > 0,
    get: useCallback(() => ref.current.present, []),
    push: useCallback((next: T) => dispatch({ t: 'push', next }), []),
    live: useCallback((next: T) => dispatch({ t: 'live', next }), []),
    begin: useCallback(() => {
      if (gesture.current !== null) dispatch({ t: 'commit', before: gesture.current }); // one was never ended
      gesture.current = ref.current.present;
    }, []),
    end: useCallback(() => {
      if (gesture.current !== null) dispatch({ t: 'commit', before: gesture.current });
      gesture.current = null;
    }, []),
    /** record everything since `before` as one undo step */
    commit: useCallback((before: T) => dispatch({ t: 'commit', before }), []),
    undo: useCallback(() => dispatch({ t: 'undo' }), []),
    redo: useCallback(() => dispatch({ t: 'redo' }), []),
    reset: useCallback((value: T) => dispatch({ t: 'reset', value }), []),
  };
}

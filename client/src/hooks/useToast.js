import { useState, useCallback, useRef } from 'react';

const TOAST_DURATION = 4000;
let toastIdCounter = 0;

export default function useToast() {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  const dismiss = useCallback((id) => {
    clearTimeout(timersRef.current[id]);
    delete timersRef.current[id];
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (message, type = 'info') => {
      const id = ++toastIdCounter;

      setToasts((prev) => [...prev, { id, message, type }]);

      timersRef.current[id] = setTimeout(() => {
        dismiss(id);
      }, TOAST_DURATION);

      return id;
    },
    [dismiss]
  );

  const success = useCallback((msg) => show(msg, 'success'), [show]);
  const error = useCallback((msg) => show(msg, 'error'), [show]);
  const info = useCallback((msg) => show(msg, 'info'), [show]);

  return { toasts, show, success, error, info, dismiss };
}

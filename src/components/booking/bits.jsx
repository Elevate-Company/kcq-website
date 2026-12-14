/*
 * Small pieces for the booking flow: field errors, toast, state cards, countdown.
 * Classes live in src/styles/booking.css (.bk-*).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, Info } from 'lucide-react';

export function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="field-error">
      <CircleAlert size={14} strokeWidth={2} aria-hidden="true" style={{ flex: 'none' }} />
      <span>{children}</span>
    </p>
  );
}

/** Centered card for whole-page states (hold expired, confirming payment, no access …). */
export function StateCard({ icon: Icon, tone = 'warning', title, children, actions, spin = false, live, headingLevel = 1 }) {
  const H = `h${headingLevel}`;
  return (
    <div className="card bk-state" aria-live={live}>
      {Icon && (
        <span className={`bk-state-icon is-${tone}`} aria-hidden="true">
          <Icon size={30} strokeWidth={1.75} className={spin ? 'spin' : undefined} />
        </span>
      )}
      <H className="bk-state-title">{title}</H>
      {children && <div className="bk-state-text">{children}</div>}
      {actions && <div className="bk-state-actions">{actions}</div>}
    </div>
  );
}

/** const [toast, show] = useToast(); show('Copied', 'success'); render <Toast toast={toast} /> */
export function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const show = useCallback((text, kind = 'info') => {
    clearTimeout(timer.current);
    setToast({ text, kind, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 3000);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [toast, show];
}

export function Toast({ toast }) {
  // The live region stays mounted so screen readers announce each new message.
  return (
    <div className="bk-toast-wrap no-print" role="status" aria-live="polite">
      {toast && (
        <div key={toast.id} className="bk-toast">
          {toast.kind === 'success'
            ? <CircleCheck size={18} strokeWidth={1.75} aria-hidden="true" className="bk-toast-ok" />
            : <Info size={18} strokeWidth={1.75} aria-hidden="true" className="bk-toast-info" />}
          {toast.text}
        </div>
      )}
    </div>
  );
}

/**
 * Seconds left on a seat hold, ticking locally. Restarts whenever `source` changes
 * (pass the booking object, so a reload re-syncs with the server).
 */
export function useCountdown(seconds, source) {
  const [left, setLeft] = useState(seconds ?? null);
  useEffect(() => {
    if (seconds == null) { setLeft(null); return undefined; }
    const end = Date.now() + seconds * 1000;
    setLeft(seconds);
    const id = setInterval(() => {
      const l = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(l);
      if (l <= 0) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source]);
  return left;
}

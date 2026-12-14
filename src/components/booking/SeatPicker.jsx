/*
 * Seat map for one trip: 4 seats per row with a 2 + 2 aisle (row numbers in the aisle).
 * Keyboard: Tab into the grid, arrow keys move between seats, Home/End jump to the
 * row ends, Enter/Space picks. Taken seats stay focusable (aria-disabled) so arrow
 * keys never get stuck.
 *
 *   <SeatPicker label="Camotes → Ormoc" seats={['1',…]} taken={['5']}
 *               picks={['12', null]} names={['Passenger 1 (Juan)', 'Passenger 2']}
 *               onSeat={(seat) => …} />
 */
import { useMemo, useRef, useState } from 'react';

const COLS = 4;

export default function SeatPicker({ label, seats, taken, picks, names, onSeat }) {
  const takenSet = useMemo(() => new Set(taken), [taken]);
  const rows = useMemo(() => {
    const out = [];
    for (let i = 0; i < seats.length; i += COLS) out.push(seats.slice(i, i + COLS));
    return out;
  }, [seats]);

  // Roving tab stop: first picked seat, else the first free seat.
  const initial = useMemo(() => {
    const picked = seats.findIndex((s) => picks.includes(s));
    if (picked >= 0) return picked;
    const free = seats.findIndex((s) => !takenSet.has(s));
    return free >= 0 ? free : 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seats]);
  const [focusIdx, setFocusIdx] = useState(initial);
  const refs = useRef([]);
  const current = Math.min(focusIdx, seats.length - 1);

  const moveTo = (idx) => {
    if (idx < 0 || idx >= seats.length) return;
    setFocusIdx(idx);
    refs.current[idx]?.focus();
  };

  const onKeyDown = (e, idx) => {
    const col = idx % COLS;
    const keys = {
      ArrowRight: idx + 1,
      ArrowLeft: idx - 1,
      ArrowDown: idx + COLS,
      ArrowUp: idx - COLS,
      Home: idx - col,
      End: Math.min(idx - col + COLS - 1, seats.length - 1),
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    moveTo(keys[e.key]);
  };

  return (
    <div className="bk-boat">
      <span className="bk-boat-label" aria-hidden="true">Front of boat</span>
      <div role="grid" aria-label={`Seat map, ${label}. Front of boat at the top.`} className="bk-seatgrid">
        {rows.map((row, r) => (
          <div role="row" key={r} className="bk-seatrow">
            {[0, 1, 'aisle', 2, 3].map((c) => {
              if (c === 'aisle') {
                return <span key="aisle" className="bk-aisle" aria-hidden="true">{r + 1}</span>;
              }
              const seat = row[c];
              if (seat === undefined) return <span key={c} aria-hidden="true" />;
              const idx = r * COLS + c;
              const owner = picks.indexOf(seat);
              const isTaken = takenSet.has(seat) && owner < 0;
              const state = isTaken ? 'taken' : owner >= 0 ? `selected for ${names[owner]}` : 'available';
              return (
                <span role="gridcell" key={c}>
                  <button
                    ref={(el) => { refs.current[idx] = el; }}
                    type="button"
                    className="bk-seat"
                    tabIndex={idx === current ? 0 : -1}
                    aria-label={`Seat ${seat}, ${state}`}
                    aria-pressed={owner >= 0}
                    aria-disabled={isTaken || undefined}
                    onKeyDown={(e) => onKeyDown(e, idx)}
                    onFocus={() => setFocusIdx(idx)}
                    onClick={() => { if (!isTaken) onSeat(seat); }}
                  >
                    {seat}
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SeatLegend() {
  return (
    <div className="bk-legend" aria-hidden="true">
      <span><span className="bk-swatch" />Available</span>
      <span><span className="bk-swatch is-selected" />Selected</span>
      <span><span className="bk-swatch is-taken" />Taken</span>
    </div>
  );
}

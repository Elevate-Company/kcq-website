import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin, Minus, Plus, Search, Users } from 'lucide-react';
import { PAX_TYPES, paxSummary, paxTotal } from '../lib/search';
import { ICON } from './ui';

function Dropdown({ label, value, icon: Icon, open, onToggle, className = '', children }) {
  const id = useId();
  const trigger = useRef(null);
  function close() {
    onToggle(false);
    trigger.current.focus();
  }
  return (
    <div className={`field booking-dropdown ${className}`} data-booking-dropdown
      onBlur={(event) => {
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onToggle(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault();
          close();
        }
      }}>
      <span id={`${id}-label`} className="field-label">{label}</span>
      <button ref={trigger} className="input dropdown-trigger" type="button" aria-expanded={open}
        aria-controls={open ? id : undefined} aria-labelledby={`${id}-label ${id}-value`} onClick={() => onToggle(!open)}>
        <Icon {...ICON} className="dropdown-field-icon" />
        <span id={`${id}-value`} className={value ? undefined : 'muted'}>{value || 'Select port'}</span>
        <ChevronDown {...ICON} className="dropdown-chevron" />
      </button>
      {open && <div className="dropdown-panel" id={id}>{children(close)}</div>}
    </div>
  );
}

export function PortPicker({ label, value, onChange, ports, other, open, onToggle }) {
  return (
    <Dropdown label={label} value={value} icon={MapPin} open={open} onToggle={onToggle} className="port-dropdown">
      {(close) => <PortOptions label={label} ports={ports.filter((port) => port.name !== other)} value={value} select={(name) => {
        onChange(name);
        close();
      }} />}
    </Dropdown>
  );
}

function PortOptions({ label, ports, value, select }) {
  const listId = useId();
  const input = useRef(null);
  const activeOption = useRef(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(() => Math.max(0, ports.findIndex((port) => port.name === value)));
  const term = query.trim().toLowerCase();
  const options = ports.filter((port) => `${port.name} ${port.location || ''}`.toLowerCase().includes(term));

  useEffect(() => { input.current.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const option = activeOption.current;
    const list = option?.parentElement;
    if (!list) return;
    const target = option.getBoundingClientRect();
    const bounds = list.getBoundingClientRect();
    if (target.top < bounds.top) list.scrollTop -= bounds.top - target.top;
    if (target.bottom > bounds.bottom) list.scrollTop += target.bottom - bounds.bottom;
  }, [active, query]);

  return (
    <>
      <div className="dropdown-search input-group">
        <Search {...ICON} />
        <input ref={input} className="input" type="text" role="combobox" placeholder="Search ports" autoComplete="off"
          aria-label={`Search ${label.toLowerCase()} ports`} aria-expanded="true" aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={options[active] ? `${listId}-${active}` : undefined} value={query}
          onChange={(event) => { setQuery(event.target.value); setActive(0); }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              if (options[active]) select(options[active].name);
            }
            if (options.length && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
              event.preventDefault();
              const step = event.key === 'ArrowDown' ? 1 : -1;
              setActive((current) => (current + step + options.length) % options.length);
            }
          }} />
      </div>
      <div id={listId} role="listbox" aria-label={`${label} ports`} className="port-options">
        {options.map(({ name, location }, index) => (
          <button key={name} type="button" role="option" aria-selected={name === value} tabIndex={-1}
            id={`${listId}-${index}`} ref={index === active ? activeOption : null} data-active={index === active}
            className="port-option" onClick={() => select(name)}>
            <span><strong>{name}</strong>{location && <small>{location}</small>}</span>
            {name === value && <Check {...ICON} />}
          </button>
        ))}
      </div>
      {!options.length && <p className="dropdown-empty" role="status">No matching ports.</p>}
    </>
  );
}

export function PassengerPicker({ pax, max, onChange, open, onToggle }) {
  const total = paxTotal(pax);
  return (
    <Dropdown label="Passengers" value={paxSummary(pax) || 'Select passengers'} icon={Users} open={open} onToggle={onToggle}>
      {(close) => <>
        <div className="pax-options" role="group" aria-label="Passenger counts">
          {PAX_TYPES.map(({ code, label, note }) => (
            <div className="pax-row" key={code}>
              <div><strong>{label}</strong><small>{note}</small></div>
              <div className="pax-stepper">
                <button type="button" className="btn btn-outline btn-icon" aria-label={`Remove ${label.toLowerCase()}`} disabled={!pax[code]}
                  onClick={() => onChange(code, -1)}><Minus {...ICON} /></button>
                <output aria-label={`${label} count`}>{pax[code]}</output>
                <button type="button" className="btn btn-outline btn-icon" aria-label={`Add ${label.toLowerCase()}`} disabled={total >= max}
                  onClick={() => onChange(code, 1)}><Plus {...ICON} /></button>
              </div>
            </div>
          ))}
        </div>
        <div className="dropdown-footer">
          <span role="status">{total} of {max} passengers</span>
          <button type="button" className="btn btn-primary" onClick={close}>Done</button>
        </div>
      </>}
    </Dropdown>
  );
}

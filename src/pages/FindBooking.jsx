import { useState } from 'react';
import { Search, Ticket } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ICON, PageBand } from '../components/ui';
import { api, getBookingKey } from '../lib/api';
import { useTitle } from '../lib/site';

export default function FindBooking() {
  useTitle('Find my booking');
  const [params] = useSearchParams();
  const [reference, setReference] = useState(params.get('ref') || '');
  const [contact, setContact] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const enteredReference = reference.trim().toUpperCase();
  const bookingReference = /^[A-Z0-9]{6}$/.test(enteredReference) ? `KCQ-${enteredReference}` : enteredReference;
  const savedHere = Boolean(getBookingKey(bookingReference));
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { booking } = await api.lookupBooking(bookingReference, contact.trim());
      navigate(`/booking/${booking.reference}`);
    } catch (failure) { setError(failure); }
    finally { setBusy(false); }
  }
  async function openSavedBooking() {
    setBusy(true);
    setError(null);
    try {
      const booking = await api.booking(bookingReference);
      navigate(`/booking/${booking.reference}`);
    } catch (failure) {
      setError(failure.status === 404 ? new Error('Enter the checkout email or mobile number to reopen this booking.') : failure);
    } finally { setBusy(false); }
  }
  return (
    <>
      <PageBand icon={Ticket} title="Find my booking" subtitle="View your e-tickets or check the status of your booking." />
      <div className="container page-body">
        <form className="card card-pad stack narrow-form" onSubmit={submit}>
          <label className="field"><span className="field-label">Booking reference or ticket number</span>
            <input className="input booking-reference" required placeholder="KCQ-7F3K9Q or KCQ-7F3K9Q-1" maxLength={50} value={reference} onChange={(event) => setReference(event.target.value)} />
          </label>
          <label className="field"><span className="field-label">Email or mobile number</span>
            <input className="input" required maxLength={254} value={contact} onChange={(event) => setContact(event.target.value)} />
            <span className="field-help">Enter either the email or the mobile number from the passenger details step.</span>
          </label>
          {error && <p className="alert alert-danger" role="alert">{error.message}</p>}
          <button className="btn btn-primary btn-lg" type="submit" disabled={busy}><Search {...ICON} /> {busy ? 'Searching…' : 'Find booking'}</button>
          {savedHere && <button className="btn btn-outline" type="button" disabled={busy} onClick={openSavedBooking}>
            Open booking saved on this browser
          </button>}
        </form>
      </div>
    </>
  );
}

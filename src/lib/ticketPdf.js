import { jsPDF } from 'jspdf';
import { formatDate, formatTime } from './format';

export function downloadTickets(booking, codes) {
  const document = new jsPDF({ unit: 'mm', format: 'a5' });
  booking.tickets.forEach((ticket, index) => {
    if (index) document.addPage();
    document.setTextColor('#091057');
    document.setFontSize(22);
    document.text('KCQ Express', 14, 21);
    document.setFontSize(11);
    const status = booking.suspension ? 'Trip suspended'
      : ({ CANCELLED: 'Cancelled', BOARDED: 'Used' }[ticket.boarding_status] || 'Confirmed');
    document.text(`Booking ${booking.reference}  |  ${status}`, 14, 30);
    document.addImage(codes[index], 'PNG', 49, 35, 50, 50);
    const lines = [
      ticket.ticket_number,
      ticket.passenger_name,
      `${ticket.trip.origin} to ${ticket.trip.destination}`,
      `${formatDate(ticket.trip.departure_time)} at ${formatTime(ticket.trip.departure_time)}`,
      `Seat ${ticket.seat_number} | ${ticket.type_label}`,
      'Please arrive 30 minutes before departure and bring a valid ID.',
    ];
    let y = 94;
    for (const line of lines) {
      const wrapped = document.splitTextToSize(line, 120);
      document.text(wrapped, 14, y);
      y += wrapped.length * 5 + 4;
    }
  });
  document.save(`${booking.reference}-e-tickets.pdf`);
}

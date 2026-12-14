import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Trips from './pages/Trips';
import Book from './pages/Book';
import Pay from './pages/Pay';
import Booking from './pages/Booking';
import FindBooking from './pages/FindBooking';
import TestCheckout from './pages/TestCheckout';
import Outlets from './pages/Outlets';
import Contact from './pages/Contact';
import Faqs from './pages/Faqs';
import Advisories from './pages/Advisories';
import AdvisoryDetail from './pages/AdvisoryDetail';
import Legal from './pages/Legal';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="trips" element={<Trips />} />
        <Route path="book" element={<Book />} />
        <Route path="booking/:reference" element={<Booking />} />
        <Route path="booking/:reference/pay" element={<Pay />} />
        <Route path="find-booking" element={<FindBooking />} />
        <Route path="outlets" element={<Outlets />} />
        <Route path="contact" element={<Contact />} />
        <Route path="faqs" element={<Faqs />} />
        <Route path="advisories" element={<Advisories />} />
        <Route path="advisories/:id" element={<AdvisoryDetail />} />
        <Route path="terms" element={<Legal slug="terms" />} />
        <Route path="refund-policy" element={<Legal slug="refund" />} />
        <Route path="privacy" element={<Legal slug="privacy" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      {/* Fake payment page for the test gateway (local development only). */}
      <Route path="pay/test/:reference" element={<TestCheckout />} />
    </Routes>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Facebook, HelpCircle, Home, MapPin, Menu, MessageCircle, Phone, Ticket, X } from 'lucide-react';
import logoWhite from '../assets/kcq.png';
import logoColour from '../assets/Logo1.png';
import { useSite } from '../lib/site';
import { advisoryStyle } from './ui';

const NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/outlets', label: 'Outlets', icon: MapPin },
  { to: '/contact', label: 'Contact Us', icon: Phone },
  { to: '/faqs', label: 'FAQs', icon: HelpCircle },
];

const FOOTER = [
  { title: 'Travel information', links: [
    ['Fares & discounts', '/faqs?topic=fares'], ['Baggage policy', '/faqs?topic=baggage'],
    ['Travel advisories', '/advisories'], ['Terms & conditions', '/terms'], ['Refund policy', '/refund-policy'],
  ] },
  { title: 'Support', links: [['Contact us', '/contact'], ['FAQs', '/faqs'], ['Find my booking', '/find-booking']] },
  { title: 'Company', links: [['Ticket outlets', '/outlets'], ['Privacy notice', '/privacy']] },
];

export default function Layout() {
  const location = useLocation();
  const [drawer, setDrawer] = useState(false);

  // New page: close the drawer, go to the top, move focus to the main content.
  const mainRef = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    setDrawer(false);
    if (!location.hash) window.scrollTo(0, 0);
    if (first.current) { first.current = false; return; }
    mainRef.current?.focus({ preventScroll: true });
  }, [location.pathname]);

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header onMenu={() => setDrawer(true)} />
      <AdvisoryStrip />
      <main id="main" ref={mainRef} tabIndex={-1} className="page" style={{ outline: 'none' }}>
        <Outlet />
      </main>
      <Footer />
      {drawer && <Drawer onClose={() => setDrawer(false)} />}
    </>
  );
}

function Header({ onMenu }) {
  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Link to="/" className="site-logo" aria-label="KCQ Express home">
          <img src={logoWhite} alt="" />
          <span>KCQ Express</span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}>{n.label}</NavLink>
          ))}
        </nav>
        <Link to="/find-booking" className="btn btn-outline-light">
          <Ticket size={18} strokeWidth={1.75} aria-hidden="true" /> Find my booking
        </Link>
        <button type="button" className="btn btn-icon btn-ghost menu-btn" onClick={onMenu} aria-label="Open menu">
          <Menu size={24} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

function Drawer({ onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);
  return (
    <>
      <div className="drawer-overlay" onClick={onClose} aria-hidden="true" />
      <div className="drawer" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="drawer-head">
          <img src={logoColour} alt="KCQ Express" style={{ height: 28, width: 'auto' }} />
          <button ref={closeRef} type="button" className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Close menu">
            <X size={22} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="drawer-foot">
          <Link to="/find-booking" className="btn btn-primary btn-block btn-lg">
            <Ticket size={18} strokeWidth={1.75} aria-hidden="true" /> Find my booking
          </Link>
        </div>
      </div>
    </>
  );
}

const DISMISSED = 'kcq.dismissedAdvisory';

function AdvisoryStrip() {
  const { site } = useSite();
  const banner = site?.banner;
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem(DISMISSED));
  if (!banner || String(banner.id) === dismissed) return null;
  const style = advisoryStyle(banner.severity);
  const Icon = style.icon;
  const dismiss = () => {
    sessionStorage.setItem(DISMISSED, String(banner.id));
    setDismissed(String(banner.id));
  };
  return (
    <div className={`advisory-strip ${style.strip}`} role="region" aria-label="Travel advisory">
      <div className="container advisory-strip-inner">
        <Icon size={20} strokeWidth={1.75} aria-hidden="true" style={{ marginTop: 1, flex: 'none' }} />
        <p>
          <strong>{style.label === 'Info' ? 'Advisory:' : `${style.label}:`}</strong> {banner.summary}{' '}
          <Link to={`/advisories/${banner.id}`}>View details →</Link>
        </p>
        <button type="button" className="btn btn-icon btn-ghost" onClick={dismiss} aria-label="Dismiss advisory">
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function Footer() {
  const { site } = useSite();
  const c = site?.contact;
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-about">
            <img src={logoColour} alt="KCQ Express" />
            <p>Small-boat ferry trips across Leyte and Cebu. Numbered seats, e-tickets, and staff at every port.</p>
            {(c?.facebook_url || c?.messenger_url) && (
              <div className="footer-social">
                {c.facebook_url && (
                  <a href={c.facebook_url} target="_blank" rel="noreferrer" aria-label="KCQ Express on Facebook">
                    <Facebook size={18} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                )}
                {c.messenger_url && (
                  <a href={c.messenger_url} target="_blank" rel="noreferrer" aria-label="Message us on Messenger">
                    <MessageCircle size={18} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>
          {FOOTER.map((col) => (
            <div key={col.title} className="footer-col">
              <h2>{col.title}</h2>
              <ul>
                {col.links.map(([label, to]) => (
                  <li key={label}><Link to={to}>{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} KCQ Express. All rights reserved.</span>
          <span>Prices in Philippine pesos · Times in Philippine time (UTC+8)</span>
        </div>
      </div>
    </footer>
  );
}

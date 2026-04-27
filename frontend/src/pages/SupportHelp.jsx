import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/* ── Scroll-reveal hook ──────────────────────────────────── */
const useScrollReveal = (threshold = 0.1) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
};

/* ── Animated wrapper ────────────────────────────────────── */
const Reveal = ({ children, delay = 0, className = '' }) => (
  <div
    className={`animate-slide-up ${className}`}
    style={{ animationDelay: `${delay}s`, animationFillMode: 'both' }}
  >
    {children}
  </div>
);

const SupportHelp = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('faq');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [statsRef,  statsVisible]  = useScrollReveal();
  const [tabsRef,   tabsVisible]   = useScrollReveal();
  const [contentRef, contentVisible] = useScrollReveal();

  const handleLogout = () => { logout(); navigate('/login'); };
  const handleSubmitTicket = (e) => {
    e.preventDefault();
    if (message.trim()) {
      setSubmitted(true);
      setMessage('');
      setTimeout(() => setSubmitted(false), 5000);
    }
  };

  const faqs = [
    { q: 'How do I create an API key?',          a: 'Go to Settings → API Keys and click "Generate New Key". Copy and store it securely — we only show it once.' },
    { q: 'What is the rate limit for API calls?', a: 'Default: 60 req/min, 1,000/hour, 10,000/day. Contact support for custom limits.' },
    { q: 'How do I reset my password?',           a: 'Click "Forgot Password" on the login page and follow the email instructions.' },
    { q: 'Can I rotate API keys?',                a: 'Yes. Generate a new key, update your apps, then delete the old one safely.' },
    { q: 'What security measures are in place?',  a: 'TLS encryption, JWT validation, rate limiting, DDoS protection, and IP whitelisting.' },
    { q: 'How long are logs retained?',           a: 'Logs are kept for 90 days by default. Premium plans offer up to 1 year.' },
  ];

  const tabs = [
    { id: 'faq',     label: '❓ FAQ',           desc: 'Common questions answered' },
    { id: 'contact', label: '📬 Contact Us',    desc: 'Reach our support team' },
    { id: 'ticket',  label: '🎫 Submit Ticket', desc: 'Open a support ticket' },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc]">

      {/* ── Header Bar ──────────────────────────────────── */}
      <div className="bg-white border-b border-light-100 sticky top-16 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Reveal delay={0} className="flex items-center gap-3">
            <button
              onClick={() => navigate('/user-dashboard')}
              className="p-2 rounded-xl hover:bg-light-100 transition text-text-muted hover:text-primary"
              aria-label="Back"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-text-primary">Support &amp; Help</h1>
              <p className="text-xs text-text-muted">We're here to help you succeed</p>
            </div>
          </Reveal>
          {user && (
            <Reveal delay={0.1}>
              <button onClick={handleLogout} className="btn-danger btn-sm">Sign Out</button>
            </Reveal>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

        {/* ── Stat Chips ──────────────────────────────────── */}
        <div ref={statsRef} className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Avg Response', value: '2 hrs',  color: 'text-primary',   bg: 'bg-primary/8' },
            { label: 'Availability', value: '24/7',   color: 'text-success',   bg: 'bg-success/8' },
            { label: 'Open Tickets', value: '0',      color: 'text-secondary', bg: 'bg-secondary/8' },
          ].map((s, i) => (
            <div
              key={s.label}
              className={`card text-center border border-light-100 ${statsVisible ? 'animate-slide-up' : 'opacity-0 translate-y-6'}`}
              style={{ animationDelay: `${i * 0.1}s`, animationFillMode: 'both' }}
            >
              <p className="text-xs text-text-muted font-semibold uppercase tracking-wider mb-1">{s.label}</p>
              <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* ── Tab Navigation ──────────────────────────────── */}
        <div ref={tabsRef} className="grid grid-cols-3 gap-3 mb-8">
          {tabs.map((t, i) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`card p-4 text-center transition-all duration-200 border ${
                tab === t.id
                  ? 'border-primary bg-primary/5 scale-[1.02] shadow-glow-sm'
                  : 'border-light-100 hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-card'
              } ${tabsVisible ? 'animate-slide-up' : 'opacity-0 translate-y-6'}`}
              style={{ animationDelay: `${i * 0.1}s`, animationFillMode: 'both' }}
            >
              <p className={`font-bold text-sm ${tab === t.id ? 'text-primary' : 'text-text-primary'}`}>{t.label}</p>
              <p className="text-xs text-text-muted mt-0.5 hidden sm:block">{t.desc}</p>
            </button>
          ))}
        </div>

        {/* ── Tab Content ─────────────────────────────────── */}
        <div ref={contentRef}>

          {/* FAQ */}
          {tab === 'faq' && (
            <div className="space-y-3">
              <div className={`mb-6 ${contentVisible ? 'animate-slide-up' : 'opacity-0 translate-y-6'}`}
                style={{ animationFillMode: 'both' }}>
                <h2 className="text-2xl font-extrabold text-text-primary">Frequently Asked Questions</h2>
              </div>
              {faqs.map((faq, idx) => (
                <details
                  key={idx}
                  className={`card border border-light-100 hover:border-primary/20 hover:shadow-card group transition-all duration-200 ${contentVisible ? 'animate-slide-up' : 'opacity-0 translate-y-6'}`}
                  style={{ animationDelay: `${0.05 + idx * 0.07}s`, animationFillMode: 'both' }}
                >
                  <summary className="flex items-center justify-between cursor-pointer list-none gap-4">
                    <h3 className="font-semibold text-text-primary group-hover:text-primary transition-colors text-sm">{faq.q}</h3>
                    <span className="text-primary text-lg shrink-0 group-open:rotate-90 transition-transform duration-200">›</span>
                  </summary>
                  <p className="mt-4 pt-4 border-t border-light-50 text-text-secondary text-sm leading-relaxed">{faq.a}</p>
                </details>
              ))}
            </div>
          )}

          {/* Contact */}
          {tab === 'contact' && (
            <div>
              <div className={`mb-6 ${contentVisible ? 'animate-slide-up' : 'opacity-0 translate-y-6'}`}
                style={{ animationFillMode: 'both' }}>
                <h2 className="text-2xl font-extrabold text-text-primary">Contact Information</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  { icon: '✉️', title: 'Email Support',  sub: 'Response within 24 hours', detail: 'support@apigateway.local', color: 'text-primary',   bg: 'bg-primary/8' },
                  { icon: '📞', title: 'Phone Support',  sub: 'Business hours: 9-5 EST',  detail: '+1 (555) 123-4567',       color: 'text-secondary', bg: 'bg-secondary/8' },
                  { icon: '💬', title: 'Live Chat',      sub: 'Available 24/7',           detail: null, action: 'Start Chat →',  color: 'text-accent', bg: 'bg-amber-50' },
                  { icon: '📊', title: 'Status Page',    sub: 'Real-time system status',  detail: null, action: 'View Status →', color: 'text-success', bg: 'bg-success/8' },
                ].map((c, i) => (
                  <div
                    key={c.title}
                    className={`card border border-light-100 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 ${contentVisible ? 'animate-slide-up' : 'opacity-0 translate-y-6'}`}
                    style={{ animationDelay: `${0.05 + i * 0.08}s`, animationFillMode: 'both' }}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-10 h-10 ${c.bg} rounded-xl flex items-center justify-center text-lg shrink-0`}>{c.icon}</div>
                      <div>
                        <h4 className={`font-bold text-sm ${c.color}`}>{c.title}</h4>
                        <p className="text-xs text-text-muted">{c.sub}</p>
                      </div>
                    </div>
                    {c.detail
                      ? <p className={`font-semibold text-sm ${c.color}`}>{c.detail}</p>
                      : <button className="btn-sm font-semibold text-sm px-4 py-1.5 rounded-lg bg-gradient-to-r from-primary to-cyan-500 text-white">{c.action}</button>
                    }
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ticket */}
          {tab === 'ticket' && (
            <div>
              <div className={`mb-6 ${contentVisible ? 'animate-slide-up' : 'opacity-0 translate-y-6'}`}
                style={{ animationFillMode: 'both' }}>
                <h2 className="text-2xl font-extrabold text-text-primary">Submit a Support Ticket</h2>
              </div>
              <div className={`card border border-light-100 max-w-2xl ${contentVisible ? 'animate-slide-up' : 'opacity-0 translate-y-6'}`}
                style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
                {submitted && (
                  <div className="mb-6 p-4 bg-success/8 border border-success/20 rounded-2xl flex items-center gap-3 animate-fade-in">
                    <span className="text-success text-xl">✅</span>
                    <div>
                      <p className="font-bold text-success text-sm">Ticket Submitted!</p>
                      <p className="text-xs text-text-muted">We'll get back to you within 24 hours.</p>
                    </div>
                  </div>
                )}
                <form onSubmit={handleSubmitTicket} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="input-group">
                      <label className="input-label">Issue Type</label>
                      <select className="input-field mt-1.5">
                        <option>Technical Issue</option>
                        <option>Billing Question</option>
                        <option>Account Help</option>
                        <option>Feature Request</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label className="input-label">Priority</label>
                      <select className="input-field mt-1.5">
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                        <option>Critical</option>
                      </select>
                    </div>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Subject</label>
                    <input type="text" placeholder="Brief description of your issue" className="input-field mt-1.5" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Description</label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Provide detailed information about your issue..."
                      rows="5"
                      className="input-field mt-1.5 resize-none"
                    />
                  </div>
                  <button type="submit" className="btn-primary w-full">
                    🎫 Submit Ticket
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default SupportHelp;

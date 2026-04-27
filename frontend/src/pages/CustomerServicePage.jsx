import { useState, useRef, useEffect } from 'react';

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

const CustomerServicePage = () => {
  const [expandedFaq, setExpandedFaq] = useState(null);

  const [channelsRef, channelsVisible] = useScrollReveal();
  const [faqRef,      faqVisible]      = useScrollReveal();

  const channels = [
    { icon: '✉️', title: 'Email Support',  value: 'sibinkichu9496@gmail.com', sub: 'Response within 2 hours' },
    { icon: '📞', title: 'Phone Support',  value: '+91 9496703423',       sub: '24/7 Technical Support' },
    { icon: '💬', title: 'Live Chat',      value: 'Available Now',           sub: 'Instant responses' },
    { icon: '📍', title: 'Headquarters',   value: 'Bangalore, Karnataka',       sub: 'INDIA' },
  ];

  const faqs = [
    { q: 'What is your typical response time?', a: 'We aim to respond within 2 hours during business hours. Premium subscribers get priority. Critical issues are handled 24/7.' },
    { q: 'Do you offer phone support?',         a: 'Yes! Phone support is available 24/7 for critical production issues. Pro and Enterprise customers get dedicated phone access during business hours.' },
    { q: 'Can you help with implementation?',   a: 'Absolutely. We provide guides, code examples, and SDK docs. Pro and Enterprise customers can request hands-on implementation assistance.' },
    { q: 'What is your SLA guarantee?',         a: '99.99% uptime SLA for all paid plans. Service credits apply if we fail to meet this. Enterprise customers can negotiate custom SLA terms.' },
  ];

  return (
    <div className="min-h-screen relative bg-slate-50">
      {/* Premium Full-Width Background */}
      <div className="fixed inset-0 z-0">
        <img src="/assets/support_bg.png" alt="background" className="w-full h-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-white/60 backdrop-blur-md" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/90" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-20 md:py-28">
        
        {/* Header */}
        <div className="text-center mb-20 animate-slide-up">
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight mb-6">
            How can we help?
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto font-medium">
            Our world-class support team is available 24/7 to ensure your API infrastructure never skips a beat.
          </p>
        </div>

        {/* Contact Channels (Cards) */}
        <div ref={channelsRef} className="mb-24">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {channels.map((c, i) => (
              <div
                key={c.title}
                className={`bg-white/80 backdrop-blur-xl p-8 rounded-3xl border border-white shadow-soft hover:shadow-xl hover:-translate-y-2 transition-all duration-300 text-center ${channelsVisible ? 'animate-slide-up' : 'opacity-0 translate-y-8'}`}
                style={{ animationDelay: `${0.1 + i * 0.1}s`, animationFillMode: 'both' }}
              >
                <div className="w-16 h-16 mx-auto bg-indigo-50 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-sm">
                  {c.icon}
                </div>
                <h3 className="font-extrabold text-slate-900 mb-2">{c.title}</h3>
                <p className="font-bold text-primary text-sm mb-1">{c.value}</p>
                <p className="text-xs text-slate-500 font-medium">{c.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div ref={faqRef} className={`max-w-4xl mx-auto bg-white/90 backdrop-blur-2xl rounded-[2.5rem] shadow-xl border border-white p-10 md:p-14 ${faqVisible ? 'animate-slide-up' : 'opacity-0 translate-y-8'}`}>
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-slate-900">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-slate-50/50 border border-slate-100 rounded-2xl overflow-hidden hover:border-primary/30 transition-colors"
              >
                <button
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-6 text-left group"
                >
                  <h3 className="font-bold text-slate-800 group-hover:text-primary transition-colors pr-8">{faq.q}</h3>
                  <div className={`w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center shrink-0 transition-transform duration-300 ${expandedFaq === idx ? 'rotate-180 bg-primary text-white' : 'text-slate-400'}`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </button>
                {expandedFaq === idx && (
                  <div className="px-6 pb-6 animate-fade-in">
                    <div className="h-px w-full bg-slate-100 mb-4" />
                    <p className="text-slate-600 text-sm leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default CustomerServicePage;

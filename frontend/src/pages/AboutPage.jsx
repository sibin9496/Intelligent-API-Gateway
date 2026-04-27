import React from 'react';

const VALUES = [
  {
    title: 'Customer Obsession',
    desc: 'We start with the customer and work backwards. We work vigorously to earn and keep customer trust.',
    icon: '🎯'
  },
  {
    title: 'Innovate and Simplify',
    desc: 'We expect and require innovation and invention from our teams and always find ways to simplify.',
    icon: '💡'
  },
  {
    title: 'Highest Standards',
    desc: 'We have relentlessly high standards. We are continually raising the bar and drive our teams to deliver high quality products.',
    icon: '🏆'
  }
];

const AboutPage = () => {
  return (
    <div className="bg-white font-jakarta overflow-x-hidden">
      {/* ── Header Section ── */}
      <section className="relative min-h-[60vh] flex items-center justify-center pt-20">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2069" 
            alt="Office" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full text-xs font-black tracking-widest uppercase mb-8">
            Est. 2024
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-white leading-none tracking-tighter mb-6 animate-reveal">
            Our Mission is <br /> <span className="text-indigo-400">Connectivity.</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/80 font-medium max-w-2xl mx-auto leading-relaxed animate-reveal delay-100">
            We're building the infrastructure that powers the next generation of global digital experiences.
          </p>
        </div>
      </section>

      {/* ── Content Section ── */}
      <section className="py-32">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="animate-reveal">
              <h2 className="text-4xl md:text-6xl font-black text-slate-900 leading-tight mb-8">
                Pioneering the future of <span className="text-indigo-600">secure data flow.</span>
              </h2>
              <p className="text-xl text-slate-600 font-medium leading-relaxed mb-8">
                In an increasingly interconnected world, the speed and security of data exchange define the success of modern enterprises. 
                Gateway was born out of a simple realization: API management shouldn't be a bottleneck—it should be an accelerator.
              </p>
              <div className="space-y-6">
                {[
                  'Global presence across 30+ edge regions',
                  'Trusted by Fortune 500 engineering teams',
                  'Open-source core with enterprise security'
                ].map(item => (
                  <div key={item} className="flex items-center gap-4">
                    <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-slate-900 font-black">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative animate-reveal delay-200">
              <div className="absolute -top-12 -left-12 w-64 h-64 bg-indigo-100 rounded-full blur-3xl opacity-50"></div>
              <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-sky-100 rounded-full blur-3xl opacity-50"></div>
              <div className="relative premium-card overflow-hidden p-0">
                <img 
                   src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=2070" 
                   alt="Team" 
                   className="w-full h-full object-cover min-h-[500px]"
                />
                <div className="absolute bottom-10 left-10 right-10 p-8 bg-white/90 backdrop-blur-md rounded-3xl border border-white/40 shadow-2xl">
                   <p className="text-slate-900 font-black text-2xl italic leading-tight mb-4">
                     "Gateway isn't just a tool; it's the backbone of our digital transformation strategy."
                   </p>
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl">JD</div>
                      <div>
                        <p className="text-slate-900 font-black">Jane Doe</p>
                        <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">CTO, Global Tech Inc.</p>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Values Section ── */}
      <section className="py-32 bg-slate-50/50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20 animate-reveal">
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter mb-4">Our Core Values.</h2>
            <p className="text-slate-500 font-bold text-lg">Principles that guide our engineering and relationship building.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {VALUES.map((v, i) => (
              <div 
                key={v.title} 
                className="group animate-reveal"
                style={{ animationDelay: `${(i + 1) * 100}ms` }}
              >
                <div className="text-5xl mb-8 group-hover:scale-110 transition-transform duration-300 transform-gpu">{v.icon}</div>
                <h3 className="text-2xl font-black text-slate-900 mb-4">{v.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* ── Stats Bar ── */}
      <section className="py-20 border-y border-slate-100">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-center">
            {[
              { val: '24/7', label: 'Availability' },
              { val: '30+',   label: 'Edge Nodes' },
              { val: '1M+',   label: 'Deployments' },
              { val: '99.9%', label: 'Uptime SLA' }
            ].map(s => (
              <div key={s.label}>
                <p className="text-5xl font-black text-indigo-600 mb-2">{s.val}</p>
                <p className="text-slate-400 font-black text-xs uppercase tracking-widest">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;

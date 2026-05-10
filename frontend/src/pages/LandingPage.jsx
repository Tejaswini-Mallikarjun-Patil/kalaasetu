import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

/* ────────── SHARED INTERSECTION OBSERVER HOOK ────────── */
function useInView(threshold = 0.2) {
  const [inView, setInView] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}



/* ────────── NAVIGATION ────────── */
function LandingNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 px-6 md:px-12 py-4 flex items-center justify-between transition-all duration-300 ${scrolled ? 'bg-ivory/95 backdrop-blur-md shadow-sm' : 'bg-transparent'
        }`}
    >
      <Link to="/" className="flex items-center gap-1.5 font-ui font-semibold text-base text-charcoal">
        <span className="text-saffron text-lg">&#10022;</span>
        <span>Kalaasetu</span>
        <span className="text-gold">AI</span>
      </Link>

      <div className="hidden md:flex items-center gap-8">
        <a href="#features" className="font-ui font-normal text-sm text-charcoal-mid hover:text-saffron transition-colors">Features</a>
        <a href="#how-it-works" className="font-ui font-normal text-sm text-charcoal-mid hover:text-saffron transition-colors">How It Works</a>
        <a href="#insights" className="font-ui font-normal text-sm text-charcoal-mid hover:text-saffron transition-colors">Insights</a>
      </div>

      <Link
        to="/auth?mode=register"
        className="btn-saffron shimmer-btn px-5 py-2.5 rounded-full font-ui font-semibold text-sm"
      >
        Get Started →
      </Link>
    </nav>
  );
}

/* ────────── HERO ────────── */
function HeroSection() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 700),
      setTimeout(() => setPhase(3), 1100),
      setTimeout(() => setPhase(4), 1500),
      setTimeout(() => setPhase(5), 1900),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <section className="relative w-full min-h-screen overflow-hidden flex items-end">
      {/* Background Video */}
      {/* Background Image with cinematic slow-zoom (Ken Burns effect) to simulate a perfect loop */}
      <style>{`
        @keyframes kenburns {
          0% { transform: scale(1.0); }
          100% { transform: scale(1.15); }
        }
      `}</style>
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-charcoal">
        <img
          src="https://static.vecteezy.com/system/resources/thumbnails/032/615/007/small_2x/celebrating-modern-traditional-heritage-craft-close-up-of-hands-weaving-a-colorful-textile-on-a-wooden-loom-with-copy-space-for-creative-expressions-ai-generative-photo.jpg"
          alt="Handloom Weaving"
          className="w-full h-full object-cover animate-[kenburns_20s_ease-in-out_infinite_alternate] opacity-80"
        />
      </div>

      {/* Gentle gradient overlay for text readability (reduced darkness) */}
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/40 to-transparent" />

      {/* Decorative saffron accent bar at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-saffron via-gold to-teal" />

      {/* Content */}
      <div className="relative z-10 w-full px-6 md:px-12 pb-20 md:pb-28">
        <div className="max-w-3xl">
          <h1 className="font-display italic text-5xl md:text-7xl lg:text-8xl text-ivory leading-[1.1] tracking-tight">
            <span
              className={`block transition-all duration-700 ${phase >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
            >
              Your hands hold
            </span>
            <span
              className={`block transition-all duration-700 delay-150 ${phase >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
            >
              centuries of{" "}
              <span className="text-gold-light">skill.</span>
            </span>
          </h1>

          <p
            className={`mt-6 font-ui font-light text-lg md:text-xl text-blush/90 max-w-xl transition-all duration-700 ${phase >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
          >
            KalaasetuAI helps artisans across Bharat price their crafts fairly.
            Speak in your language. Upload a photo. Get market-ready prices in seconds.
          </p>

          <div
            className={`mt-8 flex flex-wrap items-center gap-4 transition-all duration-700 ${phase >= 5 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
          >
            <Link
              to="/auth?mode=register"
              className="btn-saffron shimmer-btn px-8 py-4 rounded-full font-ui font-semibold text-base inline-flex items-center gap-2"
            >
              Start Pricing Your Craft
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
            <a
              href="#features"
              className="px-6 py-4 rounded-full border border-gold/50 text-gold-light font-ui font-medium text-sm hover:bg-gold/10 transition-all"
            >
              See How It Works
            </a>
          </div>

          {/* Trust pills */}
          <div
            className={`mt-10 flex flex-wrap items-center gap-3 transition-all duration-500 ${phase >= 5 ? 'opacity-100' : 'opacity-0'
              }`}
          >
            {['Voice First', '2 Languages', 'Text + Image + Voice', 'Built for Bharat'].map((t) => (
              <span
                key={t}
                className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm text-gold-light font-ui font-light text-xs border border-gold/20"
              >
                &#10022; {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────── MULTIMODAL SHOWCASE ────────── */
function MultimodalShowcase() {
  const { ref, inView } = useInView(0.1);

  const methods = [
    {
      num: '01',
      title: 'Voice Input',
      desc: 'She speaks in Kannada. The system listens — no typing, no menus.',
      accent: '#FBBF24', // Gold
      visual: (
        <div className="flex items-center justify-center h-full gap-1.5 md:gap-2 px-8">
          {Array.from({ length: 18 }).map((_, i) => {
            // Create a natural waveform shape (tallest in the center)
            const distanceToCenter = Math.abs(i - 8.5) / 8.5;
            const baseHeight = 65 - (distanceToCenter * 30) + (Math.random() * 15 - 7.5);

            return (
              <div
                key={i}
                className="w-1 md:w-1.5 rounded-full"
                style={{
                  backgroundColor: '#FBBF24',
                  height: `${Math.max(20, baseHeight)}%`,
                  animationDelay: `-${Math.random() * 3}s`,
                  animationDuration: `${1.5 + Math.random() * 1.0}s`,
                  animationName: 'waveform',
                  animationIterationCount: 'infinite',
                  animationDirection: 'alternate',
                  animationTimingFunction: 'ease-in-out'
                }}
              />
            );
          })}
        </div>
      ),
    },
    {
      num: '02',
      title: 'Text Input',
      desc: 'Type exactly what you know in your language. Our AI extracts materials, styles, and sizes instantly.',
      accent: '#E8820C', // Saffron
      visual: (
        <div className="flex flex-col items-start justify-center h-full gap-4 w-full max-w-[80%] mx-auto">
          <div className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-5 md:p-6 relative overflow-hidden group shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium bg-[#E8820C]/20 text-[#E8820C]">A</div>
              <div className="h-1.5 w-16 bg-white/20 rounded-full" />
            </div>
            <div className="space-y-3">
              <div className="h-1.5 w-full bg-white/10 rounded-full" />
              <div className="h-1.5 w-5/6 bg-white/10 rounded-full" />
              <div className="h-1.5 w-2/3 bg-[#E8820C]/40 rounded-full" />
            </div>
            {/* Blinking cursor effect */}
            <div className="absolute bottom-5 md:bottom-6 left-[calc(66%+30px)] w-0.5 h-3 bg-[#E8820C] animate-pulse" />
          </div>
        </div>
      ),
    },
    {
      num: '03',
      title: 'Image Scanner',
      desc: 'Snap a picture. Computer vision identifies weaving patterns, motifs, and finish quality.',
      accent: '#C9963A', // Bronze/Gold
      visual: (
        <div className="flex items-center justify-center h-full w-full">
          <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <img src="https://www.taneira.com/on/demandware.static/-/Sites-Taneira-Library/default/dwabcf8b85/images/blog/Handloom/Handloom_01.jpg" alt="Saree" className="w-full h-full object-cover opacity-80" />
            {/* Scanner line */}
            <div
              className="absolute left-0 w-full h-0.5 bg-[#C9963A] shadow-[0_0_15px_#C9963A]"
              style={{ animation: 'scan 2.5s ease-in-out infinite' }}
            />
            {/* Corner brackets */}
            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#C9963A]" />
            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#C9963A]" />
            <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#C9963A]" />
            <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#C9963A]" />
          </div>
        </div>
      ),
    },
  ];

  return (
    <section id="features" className="relative w-full py-24 md:py-32 bg-[#1A0F08]">
      <style>{`
        @keyframes waveform {
          0% { transform: scaleY(0.4); opacity: 0.5; }
          100% { transform: scaleY(1.1); opacity: 1; }
        }
        @keyframes scan {
          0%, 100% { top: 5%; }
          50% { top: 95%; }
        }
      `}</style>

      <div className="max-w-[1000px] mx-auto px-6 md:px-12" ref={ref}>
        {/* Subtle grid background */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        <div className="text-center mb-16 relative z-10">
          <p className="section-eyebrow text-saffron mb-3 tracking-[0.2em]">&#10022; THREE WAYS TO CONNECT &#10022;</p>
          <div className="w-[60px] h-px bg-saffron/50 mx-auto mb-6" />
          <h2 className="font-display italic text-4xl md:text-5xl text-white leading-tight">
            Talk to us in{" "}<span className="text-saffron">any</span>{" "}form you know.
          </h2>
        </div>

        <div className="relative z-10 flex flex-col gap-24 md:gap-32">
          {methods.map((method, i) => (
            <div
              key={method.num}
              className={`flex flex-col md:flex-row items-center gap-10 md:gap-20 transition-all duration-1000 ease-out ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'
                }`}
              style={{ transitionDelay: `${i * 200}ms` }}
            >
              {/* Left Content */}
              <div className="flex-1 w-full text-left">
                <span className="font-ui font-medium text-sm md:text-base tracking-[0.2em]" style={{ color: method.accent }}>
                  {method.num}
                </span>
                <h3 className="mt-4 font-display text-4xl md:text-5xl text-white tracking-tight leading-tight">
                  {method.title}
                </h3>
                <p className="mt-5 font-ui font-light text-lg md:text-xl text-white/60 leading-relaxed max-w-md">
                  {method.desc}
                </p>
              </div>

              {/* Right Visual */}
              <div className="flex-1 w-full h-[220px] md:h-[280px] relative rounded-3xl overflow-hidden bg-white/[0.02] border border-white/5 group">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" style={{ background: `radial-gradient(circle at center, ${method.accent}15, transparent 60%)` }} />
                {method.visual}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────── CRAFT CATEGORIES STRIP ────────── */
function CraftCategories() {
  const containerRef = useRef(null);
  const [progress, setProgress] = useState(0);

  const crafts = [
    { name: 'Handloom Sarees', color: '#E8820C', bg: '#FFF3E0', image: 'https://www.taneira.com/on/demandware.static/-/Sites-Taneira-Library/default/dwabcf8b85/images/blog/Handloom/Handloom_01.jpg' },
    { name: 'Block Print', color: '#2A5F6B', bg: '#E0F2F1', image: 'https://www.eastgrinsteadmuseum.org.uk/wp-content/uploads/2023/05/Block-Printinmg.jpg' },
    { name: 'Pottery', color: '#6B1F3A', bg: '#FCE4EC', image: 'https://static.vecteezy.com/system/resources/previews/031/714/388/non_2x/clay-pots-and-vessels-diwali-background-ai-generated-free-photo.jpg' },
    { name: 'Bamboo Craft', color: '#C9963A', bg: '#FFF8E1', image: 'https://i.pinimg.com/736x/ae/12/76/ae127623c3a2950210cd74c9bace9c90--bamboo-art-bamboo-crafts.jpg' },
    { name: 'Embroidery', color: '#9B3D5A', bg: '#F3E5F5', image: 'https://img.freepik.com/premium-photo/exquisite-indian-embroidery-with-ancient-designs_864588-20533.jpg?w=2000' },
    { name: 'Wood Carving', color: '#5C3D2A', bg: '#EFEBE9', image: 'https://www.india.com/wp-content/uploads/2024/12/woodern.jpg' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const scrollableDistance = rect.height - window.innerHeight;
      let p = -rect.top / scrollableDistance;
      p = Math.max(0, Math.min(1, p));
      setProgress(p);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activeProgress = progress * (crafts.length - 1);

  return (
    <section ref={containerRef} className="relative w-full h-[600vh] bg-ivory">
      <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-center overflow-hidden">

        {/* Background pattern */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%236B1F3A' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="absolute top-20 left-0 right-0 z-10 text-center px-6">
          <p className="section-eyebrow text-saffron mb-2">&#10022; CRAFTS WE SUPPORT &#10022;</p>
          <h2 className="font-display italic text-4xl md:text-5xl text-charcoal">
            From <span className="text-saffron">every</span> corner of Bharat.
          </h2>
        </div>

        <div className="w-full h-full relative flex items-center mt-24 md:mt-32">
          <div
            className="flex items-center will-change-transform"
            style={{
              gap: 'var(--gap)',
              marginLeft: '50vw',
              transform: `translateX(calc(-0.5 * var(--card-width) - ${activeProgress} * (var(--card-width) + var(--gap))))`,
              '--card-width': 'min(80vw, 420px)',
              '--gap': '2rem',
              width: 'max-content'
            }}
          >
            {crafts.map((craft, i) => {
              const distance = Math.abs(activeProgress - i);
              const scale = Math.max(0.8, 1 - distance * 0.2);

              // Previous cards fully visible, current fully visible, next cards hidden
              let opacity = 1;
              if (i > activeProgress) {
                // If it's ahead of current progress, fade it out aggressively so it's not displayed
                opacity = Math.max(0, 1 - (i - activeProgress) * 4);
              }

              return (
                <div
                  key={craft.name}
                  className="shrink-0 aspect-[4/5] rounded-3xl overflow-hidden shadow-lg"
                  style={{
                    width: 'var(--card-width)',
                    transform: `scale(${scale})`,
                    opacity: opacity,
                  }}
                >
                  <img
                    src={craft.image}
                    alt={craft.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/95 via-charcoal/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10">
                    <div
                      className="w-10 h-1.5 rounded-full mb-4"
                      style={{ backgroundColor: craft.color }}
                    />
                    <p className="font-display italic text-3xl md:text-4xl text-white mb-2">{craft.name}</p>
                    <div className={`flex items-center gap-2 transition-opacity duration-500 ${distance < 0.4 ? 'opacity-100' : 'opacity-0'}`}>
                      <span className="font-ui text-base md:text-lg text-ivory/90">Explore Pricing</span>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ivory/90"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────── HOW IT WORKS ────────── */
function HowItWorks() {
  const { ref, inView } = useInView(0.2);

  const steps = [
    {
      num: '01',
      color: '#E8820C',
      title: 'Describe Your Craft',
      desc: 'Type, speak, or upload a photo. Tell us the material, technique, size — in any language you know.',
    },
    {
      num: '02',
      color: '#2A5F6B',
      title: 'AI Analyzes Markets',
      desc: 'Our model, trained on 2M+ craft transactions, studies demand, pricing trends, and seasonal patterns.',
    },
    {
      num: '03',
      color: '#6B1F3A',
      title: 'Get Fair Pricing',
      desc: 'Receive a price range, know where to sell, and learn what buyers are paying right now.',
    },
  ];

  return (
    <section id="how-it-works" className="relative w-full py-24 md:py-32 bg-ivory">
      <div ref={ref} className="max-w-[1200px] mx-auto px-6">
        <div className="text-center mb-16">
          <p className="section-eyebrow text-saffron mb-3">&#10022; THREE SIMPLE STEPS &#10022;</p>
          <div className="w-[60px] h-px bg-saffron mx-auto mb-6" />
          <h2 className="font-display italic text-4xl md:text-5xl text-charcoal">
            Simple enough for{" "}<span className="text-teal">anyone.</span>
          </h2>
        </div>

        <div className="relative">
          {/* Connecting line - desktop only */}
          <div className="hidden lg:block absolute top-[60px] left-[16%] right-[16%] h-1 bg-blush/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-saffron via-teal to-maroon rounded-full transition-all duration-1000 ease-out"
              style={{ width: inView ? '100%' : '0%', transitionDelay: '300ms' }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-8">
            {steps.map((step, i) => (
              <div
                key={step.num}
                className={`relative text-center transition-all duration-700 ease-out transform ${inView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-16 scale-95'
                  }`}
                style={{ transitionDelay: `${400 + i * 200}ms` }}
              >
                {/* Number circle */}
                <div
                  className="w-[120px] h-[120px] rounded-full mx-auto mb-6 flex items-center justify-center relative group transition-transform duration-500 hover:scale-110 hover:rotate-6"
                  style={{
                    background: `linear-gradient(135deg, ${step.color}20, ${step.color}08)`,
                    border: `2px solid ${step.color}40`,
                  }}
                >
                  <span
                    className="font-display text-5xl transition-colors duration-300"
                    style={{ color: step.color }}
                  >
                    {step.num}
                  </span>
                  {/* Dot on the connecting line */}
                  <div
                    className={`hidden lg:block absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-md transition-all duration-500 ${inView ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}
                    style={{
                      backgroundColor: step.color,
                      right: i === 0 ? '-30px' : 'auto',
                      left: i === 2 ? '-30px' : i === 1 ? '50%' : 'auto',
                      transform: i === 1 ? 'translateX(-50%) translateY(-50%)' : 'translateY(-50%)',
                      transitionDelay: `${800 + i * 200}ms`
                    }}
                  />
                </div>

                <h3 className="font-ui font-semibold text-xl text-charcoal mb-3">
                  {step.title}
                </h3>
                <p className="font-ui font-light text-sm text-charcoal-mid leading-relaxed max-w-xs mx-auto">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────── INSIGHTS PREVIEW ────────── */
function InsightsPreview() {
  const { ref, inView } = useInView(0.2);

  const stats = [
    { value: '4,222+', label: 'Artisan Listings Analyzed', color: '#E8820C' },
    { value: '2', label: 'Languages: EN & ಕನ್ನಡ', color: '#2A5F6B' },
    { value: '₹520', label: 'Average Fair Price Found', color: '#6B1F3A' },
    { value: '172%', label: 'Average Profit Increase', color: '#C9963A' },
  ];

  return (
    <section id="insights" className="relative w-full py-24 md:py-32 bg-charcoal overflow-hidden">
      {/* Decorative glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #E8820C, transparent)', filter: 'blur(80px)' }} />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #C9963A, transparent)', filter: 'blur(80px)' }} />

      <div ref={ref} className="max-w-[1200px] mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <p className="section-eyebrow text-gold mb-3">&#10022; LIVE INTELLIGENCE &#10022;</p>
          <h2 className="font-display italic text-4xl md:text-5xl text-ivory">
            Real markets.{" "}<span className="text-gold-light">Real data.</span>{" "}Real prices.
          </h2>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16 relative z-20">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className={`group text-center p-8 rounded-[28px] border border-white/10 backdrop-blur-md transition-all duration-500 ease-out hover:-translate-y-2 hover:bg-white/10 ${inView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'
                }`}
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                transitionDelay: `${i * 150}ms`,
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
              }}
            >
              <div
                className="absolute inset-0 rounded-[28px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ background: `radial-gradient(circle at center, ${stat.color}15, transparent 70%)` }}
              />
              <p
                className="relative font-mono text-4xl md:text-5xl font-medium mb-3 transition-transform duration-300 group-hover:scale-110"
                style={{ color: stat.color }}
              >
                {stat.value}
              </p>
              <p className="relative font-ui font-light text-sm text-blush/80 group-hover:text-white transition-colors">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Dashboard teaser */}
        <div className="relative rounded-[28px] overflow-hidden border border-gold/20" style={{ background: 'linear-gradient(145deg, rgba(44,26,14,0.9), rgba(42,95,107,0.3))' }}>
          <div className="p-8 md:p-12 flex flex-col lg:flex-row items-center gap-8">
            <div className="flex-1">
              <p className="font-ui font-medium text-sm text-gold mb-3">&#10022; DASHBOARD PREVIEW</p>
              <h3 className="font-display italic text-3xl text-ivory mb-4">
                See your market inside the dashboard.
              </h3>
              <p className="font-ui font-light text-sm text-blush/80 mb-6 max-w-md">
                Track price trends, compare demand across categories, and get personalized
                recommendations for your specific craft — all in one place.
              </p>
              <Link
                to="/dashboard"
                className="btn-saffron shimmer-btn inline-flex items-center gap-2 px-6 py-3 rounded-full font-ui font-semibold text-sm"
              >
                Open Dashboard
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
            </div>

            {/* Mini chart visual */}
            <div className="w-full lg:w-[400px] h-[220px] bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-saffron" />
                  <span className="font-ui font-light text-[10px] text-blush/70">Silk</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal" />
                  <span className="font-ui font-light text-[10px] text-blush/70">Cotton</span>
                </div>
              </div>
              <svg width="100%" height="130" viewBox="0 0 340 130" className="overflow-visible">
                <defs>
                  <linearGradient id="silkGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E8820C" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#E8820C" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 100 Q 50 80 85 70 T 170 50 T 255 35 T 340 20"
                  fill="none"
                  stroke="#E8820C"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M0 110 Q 50 100 85 95 T 170 80 T 255 70 T 340 55"
                  fill="none"
                  stroke="#2A5F6B"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* X labels */}
                {['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'].map((m, i) => (
                  <text key={m} x={i * 68} y="128" textAnchor="middle" fill="#C4A882" fontSize="9" fontFamily="Sora">
                    {m}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────── ACCESSIBILITY ────────── */
function AccessibilitySection() {
  const { ref, inView } = useInView(0.2);

  const features = [
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="animate-pulse">
          <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" x2="12" y1="19" y2="22" />
        </svg>
      ),
      title: 'Voice First',
      desc: 'No typing needed. Just speak naturally in your language.',
      color: '#E8820C',
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="animate-[spin_8s_linear_infinite]">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" x2="22" y1="12" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      ),
      title: '2 Languages',
      desc: 'Kannada & English',
      color: '#2A5F6B',
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="animate-pulse">
          <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
        </svg>
      ),
      title: 'Zero Learning Curve',
      desc: 'If you can describe your craft, you can use KalaasetuAI.',
      color: '#C9963A',
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'float 3s ease-in-out infinite' }}>
          <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
          <line x1="12" x2="12.01" y1="18" y2="18" />
        </svg>
      ),
      title: 'Works on Any Phone',
      desc: 'No app download needed. Open in your browser and start.',
      color: '#6B1F3A',
    },
  ];

  return (
    <section className="relative w-full py-24 md:py-32 bg-blush/50">
      <div ref={ref} className="max-w-[1200px] mx-auto px-6">
        <div className="text-center mb-16">
          <p className="section-eyebrow text-maroon mb-3">&#10022; BUILT FOR EVERY ARTISAN &#10022;</p>
          <h2 className="font-display italic text-4xl md:text-5xl text-charcoal">
            Designed for{" "}<span className="text-maroon">you.</span>{" "}Not just tech users.
          </h2>
        </div>

        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }
        `}</style>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`group relative p-[3px] rounded-[30px] transition-all duration-500 ease-out text-center ${inView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'
                } hover:-translate-y-3 hover:shadow-2xl`}
              style={{
                transitionDelay: `${i * 150}ms`,
                background: `linear-gradient(135deg, ${f.color}90, transparent 70%)`
              }}
            >
              {/* Inner fully transparent card */}
              <div className="bg-transparent rounded-[27px] p-8 h-full flex flex-col items-center">
                <div
                  className="w-16 h-16 rounded-2xl mb-6 flex items-center justify-center text-charcoal transition-colors duration-500 shadow-sm"
                  style={{ backgroundColor: `${f.color}20`, border: `1px solid ${f.color}40`, color: f.color }}
                >
                  {f.icon}
                </div>
                <h3 className="font-ui font-semibold text-lg text-charcoal mb-3">{f.title}</h3>
                <p className="font-ui font-light text-sm text-charcoal-mid leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────── CTA BANNER ────────── */
function CTABanner() {
  return (
    <section className="relative w-full py-20 overflow-hidden" style={{ background: 'linear-gradient(135deg, #E8820C, #C96A0A, #6B1F3A)' }}>
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23fff' fill-opacity='1' fill-rule='evenodd'%3E%3Cpath d='M0 40L40 0H20L0 20M40 40V20L20 40'/%3E%3C/g%3E%3C/svg%3E")` }} />

      <div className="max-w-[800px] mx-auto px-6 text-center relative z-10">
        <h2 className="font-display italic text-3xl md:text-5xl text-white mb-4">
          Ready to price your craft fairly?
        </h2>
        <p className="font-ui font-light text-base text-white/80 mb-8 max-w-lg mx-auto">
          Join thousands of artisans using KalaasetuAI to discover what their hands are truly worth.
        </p>
        <Link
          to="/auth?mode=register"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-saffron font-ui font-semibold text-base hover:bg-ivory transition-colors shadow-xl"
        >
          Start Your Free Journey
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
          </svg>
        </Link>
      </div>
    </section>
  );
}

/* ────────── FOOTER ────────── */
function LandingFooter() {
  return (
    <footer className="relative w-full bg-[#1A0F08] border-t-2 border-gold/20">
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
          <div>
            <div className="flex items-center gap-1.5 font-ui font-semibold text-lg text-ivory mb-2">
              <span className="text-gold">&#10022;</span>
              <span>Kalaasetu</span>
              <span className="text-saffron">AI</span>
            </div>
            <p className="font-display italic text-base text-blush/80">
              "Bridging craft with commerce."
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            {['Features', 'Dashboard', 'How It Works', 'Contact'].map((l, i) => (
              <span key={l} className="flex items-center gap-4">
                {l === 'Dashboard' ? (
                  <Link to="/dashboard" className="font-ui font-normal text-sm text-blush/70 hover:text-gold transition-colors">{l}</Link>
                ) : (
                  <a href={l === 'Features' ? '#features' : l === 'How It Works' ? '#how-it-works' : '#'} className="font-ui font-normal text-sm text-blush/70 hover:text-gold transition-colors">{l}</a>
                )}
                {i < 3 && <span className="text-blush/30">·</span>}
              </span>
            ))}
          </div>

          <div className="text-right">
            <p className="font-ui font-light text-[13px] text-blush/70">
              Built with ❤️ for Bharat's artisans
            </p>
            <p className="font-ui font-light text-xs text-blush/50 mt-1">
              © 2026 KalaasetuAI
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ────────── MAIN LANDING PAGE ────────── */
export default function LandingPage() {
  return (
    <div>
      <LandingNav />
      <HeroSection />
      <MultimodalShowcase />
      <CraftCategories />
      <HowItWorks />
      <InsightsPreview />
      <AccessibilitySection />
      <CTABanner />
      <LandingFooter />
    </div>
  );
}
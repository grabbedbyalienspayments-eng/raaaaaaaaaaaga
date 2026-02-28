
import { useState, useEffect, useRef } from 'react';

type LegalModal = 'privacy' | 'cookies' | 'terms' | null;

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    nume: '',
    varsta: '',
    telefon: '',
    email: '',
    mesaj: '',
    gdpr: false
  });
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [isScrolled, setIsScrolled] = useState(false);
  const [legalModal, setLegalModal] = useState<LegalModal>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const revealPentruCine = useReveal();
  const revealProces = useReveal();
  const revealServicii = useReveal();
  const revealDif = useReveal();
  const revealFaq = useReveal();
  const revealContact = useReveal();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = legalModal ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [legalModal]);

  const scrollToTop = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); setMobileMenuOpen(false); };
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileMenuOpen(false);
  };
  const toggleFaq = (index: number) => setOpenFaq(openFaq === index ? null : index);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.varsta || parseInt(formData.varsta) < 18) return;
    if (!formData.gdpr) return;
    if (formData.mesaj.length > 500) return;
    setFormStatus('sending');
    try {
      const formBody = new URLSearchParams();
      formBody.append('nume', formData.nume);
      formBody.append('varsta', formData.varsta);
      formBody.append('telefon', formData.telefon);
      formBody.append('email', formData.email);
      formBody.append('mesaj', formData.mesaj);
      formBody.append('gdpr', formData.gdpr ? 'Da' : 'Nu');
      const response = await fetch('https://readdy.ai/api/form/d6h39h9tp4hj31tchv0g', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody.toString()
      });
      if (response.ok) {
        setFormStatus('success');
        setFormData({ nume: '', varsta: '', telefon: '', email: '', mesaj: '', gdpr: false });
        setTimeout(() => setFormStatus('idle'), 5000);
      } else {
        setFormStatus('error');
        setTimeout(() => setFormStatus('idle'), 5000);
      }
    } catch {
      setFormStatus('error');
      setTimeout(() => setFormStatus('idle'), 5000);
    }
  };

  const faqData = [
    { question: 'Trebuie să am experiență?', answer: 'Nu. Poți începe de la zero. Primești explicații și ghidare pas cu pas.' },
    { question: 'Activitatea este online?', answer: 'Da, colaborarea începe online, într-un mod flexibil și organizat.' },
    { question: 'Ce se întâmplă la prima discuție?', answer: 'Discutăm liber despre obiectivele tale și îți explicăm cum funcționează procesul.' },
    { question: 'Este totul confidențial?', answer: 'Da. Comunicarea și datele personale sunt tratate cu discreție.' },
    { question: 'Trebuie să iau o decizie imediat?', answer: 'Nu. Poți pune întrebări și decide doar când te simți pregătită.' }
  ];

  const legalContent: Record<NonNullable<LegalModal>, { title: string; content: JSX.Element }> = {
    privacy: {
      title: 'Politică de Confidențialitate',
      content: (
        <div className="space-y-5 text-sm text-gray-700 leading-relaxed">
          <p>Acest website colectează doar datele introduse voluntar prin formularul de contact sau comunicate direct prin telefon sau email.</p>
          <div>
            <p className="font-semibold text-black mb-2">Date colectate:</p>
            <ul className="space-y-1 pl-4">
              <li>— nume (opțional)</li><li>— vârstă (confirmare 18+)</li>
              <li>— telefon</li><li>— email</li><li>— mesaj transmis</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-black mb-2">Scopul colectării:</p>
            <ul className="space-y-1 pl-4">
              <li>— răspuns la solicitări</li>
              <li>— comunicare directă cu persoana care a inițiat contactul</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-black mb-2">Nu folosim:</p>
            <ul className="space-y-1 pl-4">
              <li>— tracking</li><li>— profilare automată</li>
              <li>— newslettere automate</li><li>— sisteme de analiză comportamentală</li>
            </ul>
          </div>
          <p>Datele nu sunt vândute, distribuite sau transmise către terți. Datele sunt păstrate doar atât timp cât este necesar comunicării inițiate.</p>
          <div>
            <p className="font-semibold text-black mb-2">Conform GDPR, ai dreptul la:</p>
            <ul className="space-y-1 pl-4">
              <li>— acces la date</li><li>— rectificare</li><li>— ștergere</li><li>— restricționare procesare</li>
            </ul>
          </div>
          <p>Solicitările pot fi trimise la: <a href="mailto:andreibojici@gmail.com" className="underline">andreibojici@gmail.com</a></p>
        </div>
      )
    },
    cookies: {
      title: 'Politică Cookies',
      content: (
        <div className="space-y-5 text-sm text-gray-700 leading-relaxed">
          <p>Website-ul utilizează exclusiv cookie-uri strict necesare funcționării tehnice a paginii.</p>
          <div>
            <p className="font-semibold text-black mb-2">Nu folosim:</p>
            <ul className="space-y-1 pl-4">
              <li>— cookie-uri de marketing</li><li>— cookie-uri de analiză</li><li>— cookie-uri de tracking</li>
            </ul>
          </div>
        </div>
      )
    },
    terms: {
      title: 'Termeni și Condiții',
      content: (
        <div className="space-y-5 text-sm text-gray-700 leading-relaxed">
          <p>Informațiile prezentate pe site au scop informativ și de prezentare a serviciilor oferite.</p>
          <p>Contactarea nu creează automat o relație contractuală.</p>
          <p>Deciziile privind colaborarea aparțin exclusiv persoanei.</p>
          <p>Pentru orice întrebări, ne poți contacta la: <a href="mailto:andreibojici@gmail.com" className="underline">andreibojici@gmail.com</a></p>
        </div>
      )
    }
  };

  return (
    <div className="min-h-screen bg-white">

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .reveal { opacity: 0; }
        .reveal.visible { animation: fadeUp 0.7s cubic-bezier(.22,1,.36,1) forwards; }
        .reveal-delay-1.visible { animation-delay: 0.1s; }
        .reveal-delay-2.visible { animation-delay: 0.2s; }
        .reveal-delay-3.visible { animation-delay: 0.3s; }
        .reveal-delay-4.visible { animation-delay: 0.4s; }
        .reveal-delay-5.visible { animation-delay: 0.5s; }
        .hero-text { animation: fadeUp 1s cubic-bezier(.22,1,.36,1) 0.2s both; }
        .hero-sub  { animation: fadeUp 1s cubic-bezier(.22,1,.36,1) 0.45s both; }
        .hero-cta  { animation: fadeUp 1s cubic-bezier(.22,1,.36,1) 0.65s both; }
        .faq-answer { animation: slideDown 0.25s ease forwards; }
        .wa-float:hover .wa-label { max-width: 140px; opacity: 1; padding-left: 10px; }
        .wa-label { max-width: 0; opacity: 0; overflow: hidden; white-space: nowrap; transition: max-width 0.35s ease, opacity 0.3s ease, padding 0.3s ease; }
      `}</style>

      {/* ── Floating WhatsApp Button — tema alb/negru ── */}
      <a
        href="https://wa.me/40775134887"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className="wa-float fixed bottom-6 right-6 z-50 flex items-center bg-black text-white rounded-full shadow-2xl px-4 h-14 hover:bg-neutral-800 transition-colors cursor-pointer group"
        style={{ minWidth: '56px' }}
      >
        <span className="w-6 h-6 flex items-center justify-center flex-shrink-0">
          <i className="ri-whatsapp-line text-xl"></i>
        </span>
        <span className="wa-label text-sm font-medium tracking-wide">WhatsApp</span>
      </a>

      {/* ── Legal Modal ── */}
      {legalModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          style={{ animation: 'fadeIn 0.2s ease' }}
          onClick={() => setLegalModal(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl"
            style={{ animation: 'fadeUp 0.3s cubic-bezier(.22,1,.36,1)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100">
              <h3 className="text-2xl font-serif text-black">{legalContent[legalModal].title}</h3>
              <button onClick={() => setLegalModal(null)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer">
                <i className="ri-close-line text-xl text-black"></i>
              </button>
            </div>
            <div className="overflow-y-auto px-8 py-6">{legalContent[legalModal].content}</div>
          </div>
        </div>
      )}

      {/* ── Navigation ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${isScrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-transparent'}`}>
        <div className="px-6 md:px-16 h-16 md:h-20 flex items-center justify-between">
          <button onClick={scrollToTop} className="cursor-pointer hover:opacity-60 transition-opacity">
            <span className={`font-serif text-lg tracking-wide ${isScrolled ? 'text-black' : 'text-white'}`}>Black-studio.com</span>
          </button>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-7">
            {['servicii', 'proces', 'contact'].map((id, i) => (
              <button key={i} onClick={() => scrollToSection(id)}
                className={`text-xs uppercase tracking-widest transition-colors cursor-pointer ${isScrolled ? 'text-gray-500 hover:text-black' : 'text-white/75 hover:text-white'}`}>
                {id.charAt(0).toUpperCase() + id.slice(1)}
              </button>
            ))}
            <a
              href="https://wa.me/40775134887"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2 text-xs uppercase tracking-widest border rounded-full px-4 py-2 transition-all cursor-pointer whitespace-nowrap
                ${isScrolled
                  ? 'border-black text-black hover:bg-black hover:text-white'
                  : 'border-white/60 text-white hover:border-white hover:bg-white/10'}`}
            >
              <i className="ri-whatsapp-line text-sm"></i>
              WhatsApp
            </a>
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden w-9 h-9 flex items-center justify-center cursor-pointer" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <i className={`text-xl ${isScrolled ? 'text-black' : 'text-white'} ${mobileMenuOpen ? 'ri-close-line' : 'ri-menu-line'}`}></i>
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-6 py-4 flex flex-col gap-4" style={{ animation: 'slideDown 0.2s ease' }}>
            <a href="tel:+40775134887" className="bg-black text-white h-12 rounded-lg flex items-center justify-center text-sm font-medium cursor-pointer gap-2 whitespace-nowrap">
              <i className="ri-phone-line"></i> Sună acum
            </a>
            <a href="https://wa.me/40775134887" target="_blank" rel="noopener noreferrer"
              className="border border-black text-black h-12 rounded-lg flex items-center justify-center text-sm font-medium cursor-pointer gap-2 whitespace-nowrap">
              <i className="ri-whatsapp-line"></i> WhatsApp
            </a>
            {['servicii', 'proces', 'contact'].map((id, i) => (
              <button key={i} onClick={() => scrollToSection(id)} className="text-sm uppercase tracking-widest text-gray-600 hover:text-black text-left cursor-pointer py-2">
                {id.charAt(0).toUpperCase() + id.slice(1)}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* ── HERO ── */}
      <section className="min-h-screen flex flex-col md:flex-row items-stretch relative">
        <div className="absolute inset-0 md:relative md:w-3/5 md:h-screen">
          <img
            src="/images/hero-main-image-001.webp"
            alt="Hero"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-black/50 md:bg-gradient-to-l md:from-black/5 md:to-transparent"></div>
        </div>

        <div className="relative z-10 flex-1 flex items-center px-6 py-32 md:py-0 md:px-20 md:w-2/5">
          <div className="w-full max-w-xl">
            <p className="hero-text text-xs uppercase tracking-[0.25em] text-white/60 md:text-gray-400 mb-5 font-light">Management &amp; Training</p>
            <h1 className="hero-text text-4xl sm:text-5xl md:text-6xl lg:text-[4.2rem] font-serif leading-[1.1] mb-6 text-white md:text-black">
              Începe într-un mod<br />
              <em className="font-serif italic">sigur, discret</em><br />
              și ghidat.
            </h1>
            <div className="hero-sub w-10 h-px bg-white/50 md:bg-black/30 mb-6"></div>
            <p className="hero-sub text-base md:text-lg text-white/90 md:text-gray-600 leading-relaxed mb-3 max-w-md">
              Management și training pentru modele care vor să pornească corect în zona de content premium.
            </p>
            <p className="hero-sub text-sm md:text-base text-white/75 md:text-gray-500 leading-relaxed mb-10 max-w-md">
              Dacă vrei să începi și nu știi exact de unde, aici găsești claritate. Lucrăm într-un ritm calm, fără presiune, cu focus pe dezvoltare reală și suport constant. Primești ghidare pas cu pas, strategie și sprijin pe termen lung — într-un mediu profesionist și prietenos.
            </p>
            <div className="hero-cta flex flex-col sm:flex-row gap-4 max-w-sm">
              <a
                href="https://wa.me/40775134887"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white md:bg-black text-black md:text-white h-14 rounded-lg flex items-center justify-center text-sm font-medium hover:scale-[1.03] active:scale-[0.98] transition-transform whitespace-nowrap cursor-pointer px-6 gap-2 shadow-md"
              >
                <i className="ri-whatsapp-line text-base"></i>
                Vorbește direct cu noi
              </a>
              <button
                onClick={() => scrollToSection('contact')}
                className="border-2 border-white md:border-black text-white md:text-black h-14 rounded-lg flex items-center justify-center text-sm font-medium hover:bg-white hover:text-black md:hover:bg-black md:hover:text-white transition-all whitespace-nowrap cursor-pointer px-6"
              >
                Completează formularul
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── PENTRU CINE ── */}
      <section className="py-24 md:py-36 px-6">
        <div ref={revealPentruCine.ref} className={`max-w-6xl mx-auto reveal ${revealPentruCine.visible ? 'visible' : ''}`}>
          <p className="text-xs uppercase tracking-[0.25em] text-gray-400 mb-4">Cui ne adresăm</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-black mb-5">Acest studio este pentru tine dacă:</h2>
          <div className="w-16 h-px bg-black mb-16 md:mb-20"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10 md:gap-y-14 max-w-5xl">
            {[
              'vrei să începi, dar ai multe întrebări',
              'cauți îndrumare fără presiune sau grabă',
              'vrei să înțelegi cum funcționează platformele înainte să faci pași mari',
              'preferi un mediu calm, discret și organizat',
              'îți dorești suport real, nu doar reguli'
            ].map((text, i) => (
              <div key={i} className={`flex items-start gap-5 reveal reveal-delay-${i + 1} ${revealPentruCine.visible ? 'visible' : ''}`}>
                <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center flex-shrink-0 text-xs font-semibold tracking-wide">{String(i + 1).padStart(2, '0')}</div>
                <p className="text-base md:text-lg text-black pt-1 leading-snug">{text}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 md:mt-18">
            <button onClick={() => scrollToSection('contact')}
              className="bg-black text-white h-12 px-7 rounded-lg text-sm font-medium hover:scale-[1.03] active:scale-[0.98] transition-transform whitespace-nowrap cursor-pointer inline-flex items-center gap-2">
              Scrie-ne și vezi dacă ți se potrivește
              <i className="ri-arrow-right-line"></i>
            </button>
          </div>
        </div>
      </section>

      {/* ── CUM FUNCȚIONEAZĂ ── */}
      <section id="proces" className="bg-black text-white py-24 md:py-36 px-6 relative overflow-hidden">
        {/* subtle texture line */}
        <div className="absolute left-0 top-0 bottom-0 w-px bg-white/5"></div>
        <div ref={revealProces.ref} className={`max-w-6xl mx-auto reveal ${revealProces.visible ? 'visible' : ''}`}>
          <p className="text-xs uppercase tracking-[0.25em] text-white/40 mb-4 text-center">Cum lucrăm</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-center mb-20 md:mb-28">Proces simplu și clar</h2>

          <div className="space-y-14 md:space-y-18">
            {[
              { num: '01', title: 'Primul contact', desc: 'Ne scrii pe WhatsApp, telefon sau formular.' },
              { num: '02', title: 'Discuție inițială', desc: 'Vorbim deschis despre ce îți dorești și unde te afli acum.' },
              { num: '03', title: 'Ghidare personalizată', desc: 'Primești direcție, training și suport adaptat ritmului tău.' },
              { num: '04', title: 'Dezvoltare continuă', desc: 'Optimizăm constant strategia și modul de lucru.' }
            ].map((step, i) => (
              <div key={i} className={`flex items-start gap-6 md:gap-10 max-w-3xl mx-auto reveal reveal-delay-${i + 1} ${revealProces.visible ? 'visible' : ''}`}>
                <div className="text-5xl md:text-7xl font-bold text-white/10 flex-shrink-0 select-none leading-none">{step.num}</div>
                <div className="pt-1 border-l border-white/10 pl-6 md:pl-8">
                  <h3 className="text-xl md:text-2xl font-serif mb-2">{step.title}</h3>
                  <p className="text-gray-400 text-sm md:text-base leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-16 md:mt-24">
            <button onClick={() => scrollToSection('contact')}
              className="bg-white text-black h-12 px-8 rounded-lg text-sm font-medium hover:scale-[1.03] active:scale-[0.98] transition-transform whitespace-nowrap cursor-pointer inline-flex items-center gap-2">
              Începe conversația
              <i className="ri-arrow-right-line"></i>
            </button>
          </div>
        </div>
      </section>

      {/* ── SERVICII ── */}
      <section id="servicii" className="py-24 md:py-36 px-6">
        <div ref={revealServicii.ref} className={`max-w-6xl mx-auto reveal ${revealServicii.visible ? 'visible' : ''}`}>
          <p className="text-xs uppercase tracking-[0.25em] text-gray-400 mb-4">Servicii</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-black mb-16 md:mb-20">Ce oferim</h2>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">
            <div className="md:col-span-7 space-y-0">
              {[
                'Training modele pentru content premium',
                'Ghidare început activitate online',
                'Management și organizare conturi',
                'Suport strategie și marketing personal',
                'Consultanță continuă'
              ].map((service, i) => (
                <div key={i} className={`flex gap-5 items-center py-5 border-b border-gray-100 group reveal reveal-delay-${i + 1} ${revealServicii.visible ? 'visible' : ''}`}>
                  <span className="text-xs text-gray-300 font-mono w-6 flex-shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="text-base md:text-lg font-medium text-black group-hover:translate-x-1 transition-transform">{service}</h3>
                  <i className="ri-arrow-right-line ml-auto text-gray-200 group-hover:text-black transition-colors"></i>
                </div>
              ))}
            </div>

            <div className="md:col-span-5 md:pt-4">
              <p className="text-sm md:text-base text-gray-500 leading-loose mb-8 italic font-serif text-lg">
                &ldquo;Serviciile sunt orientate spre dezvoltare graduală, claritate și eficiență pe termen lung.&rdquo;
              </p>
              <button onClick={() => scrollToSection('contact')}
                className="border border-black text-black h-12 px-6 rounded-lg text-sm font-medium hover:bg-black hover:text-white transition-all whitespace-nowrap cursor-pointer inline-flex items-center gap-2">
                Cere mai multe detalii
                <i className="ri-arrow-right-line"></i>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── DIFERENȚIERE ── */}
      <section className="py-24 md:py-36 px-6 bg-neutral-50">
        <div ref={revealDif.ref} className={`max-w-5xl mx-auto reveal ${revealDif.visible ? 'visible' : ''}`}>
          <p className="text-xs uppercase tracking-[0.25em] text-gray-400 mb-4">De ce noi</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-black mb-5">De ce aleg modelele să lucreze cu noi</h2>
          <div className="w-16 h-px bg-black mb-12 md:mb-16"></div>

          <p className="text-base md:text-xl text-black leading-loose mb-10 max-w-3xl">
            Lucrăm diferit: mai puțin volum, mai multă atenție individuală. Accentul este pe relație, răbdare și progres real — într-un cadru profesionist și discret.
          </p>

          <div className="flex flex-wrap gap-3 mb-14">
            {['suport real', 'comunicare directă', 'ritm uman', 'strategie clară', 'mediu prietenos'].map((kw, i) => (
              <span key={i} className="border border-black text-black text-xs px-5 py-2 rounded-full font-medium tracking-wide hover:bg-black hover:text-white transition-all cursor-default">{kw}</span>
            ))}
          </div>

          <button onClick={() => scrollToSection('contact')}
            className="bg-black text-white h-14 px-10 rounded-lg text-base font-medium hover:scale-[1.03] active:scale-[0.98] transition-transform shadow-lg whitespace-nowrap cursor-pointer inline-flex items-center gap-2">
            Hai să discutăm
            <i className="ri-arrow-right-line"></i>
          </button>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-24 md:py-36 px-6 bg-white">
        <div ref={revealFaq.ref} className={`max-w-4xl mx-auto reveal ${revealFaq.visible ? 'visible' : ''}`}>
          <p className="text-xs uppercase tracking-[0.25em] text-gray-400 mb-4">FAQ</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-black mb-12 md:mb-16">Întrebări frecvente</h2>

          <div className="divide-y divide-gray-100">
            {faqData.map((faq, index) => (
              <div key={index} className="overflow-hidden">
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full py-6 flex items-center justify-between text-left hover:opacity-70 transition-opacity cursor-pointer group"
                >
                  <span className="text-base md:text-lg font-medium text-black pr-6">{faq.question}</span>
                  <div className={`w-6 h-6 flex items-center justify-center flex-shrink-0 border border-black rounded-full transition-transform ${openFaq === index ? 'rotate-45 bg-black text-white' : ''}`}>
                    <i className={`ri-add-line text-sm ${openFaq === index ? 'text-white' : 'text-black'}`}></i>
                  </div>
                </button>
                {openFaq === index && (
                  <div className="pb-6 faq-answer">
                    <p className="text-sm md:text-base text-gray-500 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="py-24 md:py-36 px-6 bg-white border-t border-gray-100">
        <div ref={revealContact.ref} className={`max-w-6xl mx-auto reveal ${revealContact.visible ? 'visible' : ''}`}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">

            {/* Left */}
            <div className="md:col-span-3 space-y-8">
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Telefon</p>
                <a href="tel:+40775134887" className="text-lg md:text-xl text-black hover:underline cursor-pointer font-medium">0775 134 887</a>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Email</p>
                <a href="mailto:andreibojici@gmail.com" className="text-sm md:text-base text-black hover:underline cursor-pointer break-all">andreibojici@gmail.com</a>
              </div>
              <div className="pt-2">
                <a
                  href="https://wa.me/40775134887"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-black text-white h-12 px-6 rounded-lg text-sm font-medium hover:scale-[1.03] active:scale-[0.98] transition-transform whitespace-nowrap cursor-pointer inline-flex items-center w-full justify-center gap-2"
                >
                  <i className="ri-whatsapp-line text-base"></i>
                  Scrie pe WhatsApp
                </a>
              </div>
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400 leading-relaxed">Răspuns rapid • Discuție confidențială • Fără obligații</p>
              </div>
            </div>

            {/* Middle - Form */}
            <div className="md:col-span-5">
              <p className="text-xs uppercase tracking-[0.25em] text-gray-400 mb-3">Contact</p>
              <h3 className="text-3xl md:text-4xl font-serif text-black mb-4">Fă primul pas</h3>
              <p className="text-sm md:text-base text-gray-500 leading-relaxed mb-8">
                Dacă vrei informații clare sau pur și simplu să vezi dacă ți se potrivește, scrie-ne direct. Răspundem rapid și păstrăm discuția confidențială.
              </p>

              {formStatus === 'success' && (
                <div className="mb-6 p-4 bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-800 text-sm flex items-center gap-3">
                  <i className="ri-check-line text-lg"></i>
                  Mesajul tău a fost trimis cu succes! Îți vom răspunde în curând.
                </div>
              )}
              {formStatus === 'error' && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
                  A apărut o eroare. Te rugăm să încerci din nou.
                </div>
              )}

              <form onSubmit={handleSubmit} data-readdy-form id="contact-form" className="space-y-5">
                <div>
                  <label htmlFor="nume" className="block text-xs uppercase tracking-widest text-gray-500 mb-2">Nume (opțional)</label>
                  <input type="text" id="nume" name="nume" value={formData.nume} onChange={handleInputChange}
                    className="w-full h-12 px-4 text-sm border-b border-gray-300 focus:border-black focus:outline-none transition-colors bg-transparent" />
                </div>
                <div>
                  <label htmlFor="varsta" className="block text-xs uppercase tracking-widest text-gray-500 mb-2">Vârstă (minim 18 ani) *</label>
                  <input type="number" id="varsta" name="varsta" value={formData.varsta} onChange={handleInputChange} required min="18"
                    className="w-full h-12 px-4 text-sm border-b border-gray-300 focus:border-black focus:outline-none transition-colors bg-transparent" />
                </div>
                <div>
                  <label htmlFor="telefon" className="block text-xs uppercase tracking-widest text-gray-500 mb-2">Telefon</label>
                  <input type="tel" id="telefon" name="telefon" value={formData.telefon} onChange={handleInputChange}
                    className="w-full h-12 px-4 text-sm border-b border-gray-300 focus:border-black focus:outline-none transition-colors bg-transparent" />
                </div>
                <div>
                  <label htmlFor="email" className="block text-xs uppercase tracking-widest text-gray-500 mb-2">Email</label>
                  <input type="email" id="email" name="email" value={formData.email} onChange={handleInputChange}
                    className="w-full h-12 px-4 text-sm border-b border-gray-300 focus:border-black focus:outline-none transition-colors bg-transparent" />
                </div>
                <div>
                  <label htmlFor="mesaj" className="block text-xs uppercase tracking-widest text-gray-500 mb-2">Mesaj (max 500 caractere)</label>
                  <textarea id="mesaj" name="mesaj" value={formData.mesaj} onChange={handleInputChange} maxLength={500} rows={4}
                    className="w-full px-4 py-3 text-sm border-b border-gray-300 focus:border-black focus:outline-none transition-colors bg-transparent resize-none"></textarea>
                  <div className="text-xs text-gray-400 mt-1 text-right">{formData.mesaj.length}/500</div>
                </div>

                <div className="bg-neutral-50 p-4 rounded text-xs text-gray-500 leading-relaxed">
                  Datele tale sunt folosite exclusiv pentru a răspunde solicitării tale. Nu folosim tracking sau marketing automat.
                </div>

                <div className="flex items-start gap-3">
                  <input type="checkbox" id="gdpr" name="gdpr" checked={formData.gdpr} onChange={handleInputChange} required
                    className="w-4 h-4 border border-black rounded mt-0.5 cursor-pointer accent-black flex-shrink-0" />
                  <label htmlFor="gdpr" className="text-xs text-gray-500 leading-relaxed cursor-pointer">
                    Sunt de acord cu prelucrarea datelor personale conform{' '}
                    <button type="button" onClick={() => setLegalModal('privacy')} className="underline cursor-pointer text-black">Politicii de confidențialitate</button>
                    {' '}și{' '}
                    <button type="button" onClick={() => setLegalModal('terms')} className="underline cursor-pointer text-black">Termenilor și Condițiilor</button>
                    {' '}și confirm că am minimum 18 ani.
                  </label>
                </div>

                <button type="submit" disabled={formStatus === 'sending'}
                  className="w-full bg-black text-white h-14 rounded-lg text-sm font-medium hover:scale-[1.02] active:scale-[0.98] transition-transform mt-4 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed tracking-wide">
                  {formStatus === 'sending' ? 'Se trimite...' : 'Trimite mesaj'}
                </button>
              </form>
            </div>

            {/* Right - Image */}
            <div className="hidden md:block md:col-span-4">
              <div className="h-full min-h-[600px] rounded-xl overflow-hidden">
                <img
                  src="/images/contact-side-image-002.webp"
                  alt="Contact"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-neutral-900 text-white">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
            <div className="text-sm text-gray-500">© {new Date().getFullYear()} Black-studio.com</div>
            <div className="text-sm text-gray-500">
              Website creat de{' '}
              <a href="https://websiteon.ro/" target="_blank" rel="noopener noreferrer" rel="nofollow"
                className="underline hover:text-white transition-colors cursor-pointer">WebsiteON</a>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 py-6 border-t border-gray-800">
            {[
              { key: 'privacy' as LegalModal, label: 'Politică de Confidențialitate' },
              { key: 'cookies' as LegalModal, label: 'Politică Cookies' },
              { key: 'terms' as LegalModal, label: 'Termeni și Condiții' }
            ].map((item, i) => (
              <>
                {i > 0 && <span key={`sep-${i}`} className="text-gray-700 hidden sm:inline">•</span>}
                <button key={item.key} onClick={() => setLegalModal(item.key)}
                  className="text-sm text-gray-500 hover:text-white transition-colors cursor-pointer whitespace-nowrap">
                  {item.label}
                </button>
              </>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

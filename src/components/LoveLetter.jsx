import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, Sparkles, Quote, MailOpen } from 'lucide-react';
import gsap from 'gsap';
import { SITE_CONFIG } from '../config/site';
import { playEnvelopeOpen, playSoftTap } from '../utils/soundFx';

function LetterTab() {
  const wrapRef = useRef(null);
  const itemsRef = useRef([]);
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(
      wrapRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }
    );
    tl.fromTo(
      itemsRef.current.filter(Boolean),
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, stagger: 0.09, duration: 0.5, ease: 'power2.out' },
      '-=0.25'
    );
  }, []);

  return (
    <div
      ref={wrapRef}
      className="soft-scroll"
      style={{
        background:
          'linear-gradient(175deg, rgba(16, 25, 56, 0.92) 0%, rgba(9, 15, 36, 0.96) 100%)',
        padding: '18px 16px',
        borderRadius: 20,
        border: '1px solid rgba(227, 194, 132, 0.22)',
        maxHeight: '46vh',
        overflowY: 'auto',
        lineHeight: 1.72,
        fontSize: '0.82rem',
        color: 'var(--moon-soft)',
        position: 'relative',
      }}
    >
      {/* Editorial Vintage Postmark Stamp (replaces Polaroid photo) */}
      <div
        ref={(el) => (itemsRef.current[0] = el)}
        style={{
          float: 'right',
          marginLeft: 12,
          marginBottom: 8,
          width: 72,
          height: 72,
          borderRadius: '50%',
          border: '1px dashed rgba(227, 194, 132, 0.5)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: 'rotate(8deg)',
          background: 'rgba(227, 194, 132, 0.05)',
          color: 'var(--gold-bright)',
          textAlign: 'center',
          flexShrink: 0,
        }}
      >
        <span style={{ fontSize: '0.5rem', letterSpacing: '0.16em', opacity: 0.78 }}>CHAPTER</span>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.65rem',
            lineHeight: 0.95,
            fontWeight: 600,
          }}
        >
          18
        </span>
        <span style={{ fontSize: '0.46rem', letterSpacing: '0.14em', opacity: 0.72 }}>EDITION</span>
      </div>

      {/* Salutation */}
      <div ref={(el) => (itemsRef.current[1] = el)} style={{ marginBottom: 14 }}>
        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.9rem',
            fontWeight: 500,
            color: 'var(--gold-bright)',
            lineHeight: 1.15,
            marginBottom: 4,
          }}
        >
          {SITE_CONFIG.recipientName},
        </h3>
        <p style={{ fontSize: '0.84rem', color: 'var(--moon-pure)', fontWeight: 500 }}>
          Selamat ulang tahun yang ke-18.
        </p>
      </div>

      <p ref={(el) => (itemsRef.current[2] = el)} style={{ marginBottom: 14 }}>
        Angka ini sering terdengar besar, seolah semuanya harus langsung jelas dan terarah begitu hari ini tiba. Padahal tidak perlu begitu. Tidak apa-apa kalau masih banyak hal yang belum punya jawaban, masih ada rencana yang berubah di tengah jalan, atau hari-hari tertentu terasa lebih berat dari biasanya.
      </p>

      <p ref={(el) => (itemsRef.current[3] = el)} style={{ marginBottom: 16 }}>
        Terima kasih sudah bertahan sejauh ini — melewati fase yang mungkin tidak selalu mudah, tetap tumbuh jadi pribadi yang hangat, dan tetap berjalan dengan caramu sendiri.
      </p>

      {/* Highlight Quote */}
      <div
        ref={(el) => (itemsRef.current[4] = el)}
        style={{
          margin: '18px 0',
          padding: '15px 16px',
          borderRadius: 16,
          background: 'rgba(227, 194, 132, 0.06)',
          borderLeft: '2px solid var(--gold-main)',
          clear: 'both',
        }}
      >
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Quote size={16} color="#e3c284" style={{ flexShrink: 0, marginTop: 4, opacity: 0.85 }} />
          <p
            className="text-serif-italic"
            style={{
              fontSize: '1.08rem',
              color: 'var(--gold-bright)',
              lineHeight: 1.55,
            }}
          >
            “Kamu tidak harus selalu terlihat kuat atau serba tahu. Menjadi Laras yang jujur, yang berani mencoba lagi, dan yang tahu kapan harus istirahat sudah jauh lebih dari cukup.”
          </p>
        </div>
      </div>

      <p ref={(el) => (itemsRef.current[5] = el)} style={{ marginBottom: 14 }}>
        Semoga di babak delapan belas ini, dunia memperlakukanmu dengan sedikit lebih lembut. Semoga langkahmu bertemu orang-orang yang tepat, ruang yang membuatmu merasa aman, dan alasan-alasan sederhana untuk tetap tersenyum.
      </p>

      <p ref={(el) => (itemsRef.current[6] = el)} style={{ marginBottom: 18 }}>
        Pelan-pelan saja, ya. Usia 18 bukan perlombaan.
      </p>

      {/* Sign-off */}
      <div
        ref={(el) => (itemsRef.current[7] = el)}
        style={{
          textAlign: 'center',
          paddingTop: 14,
          borderTop: '1px solid rgba(207, 217, 242, 0.12)',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-script)',
            fontSize: '1.55rem',
            color: 'var(--gold-bright)',
            marginBottom: 12,
          }}
        >
          Selamat bertumbuh, {SITE_CONFIG.recipientName}.
        </p>

        {/* Secret expandable PS note */}
        {!showSecret ? (
          <button
            onClick={() => setShowSecret(true)}
            style={{
              background: 'rgba(244, 247, 255, 0.04)',
              border: '1px dashed rgba(227, 194, 132, 0.35)',
              color: 'var(--gold-main)',
              padding: '7px 14px',
              borderRadius: 999,
              fontSize: '0.72rem',
              letterSpacing: '0.04em',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <MailOpen size={12} /> Ada satu catatan kecil lagi…
          </button>
        ) : (
          <div
            style={{
              marginTop: 4,
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(227, 194, 132, 0.08)',
              border: '1px solid rgba(227, 194, 132, 0.28)',
              fontSize: '0.78rem',
              color: 'var(--gold-bright)',
              fontStyle: 'italic',
              lineHeight: 1.6,
            }}
          >
            “PS: Tidak penting dari siapa pesan ini datang. Yang penting, ada seseorang yang sungguh-sungguh mendoakan hal baik untukmu malam ini.”
          </div>
        )}
      </div>
    </div>
  );
}

function WishesListTab() {
  const wrapRef = useRef(null);
  const itemsRef = useRef([]);

  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(wrapRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45 });
    tl.fromTo(
      itemsRef.current.filter(Boolean),
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, stagger: 0.1, duration: 0.45, ease: 'power2.out' },
      '-=0.25'
    );
  }, []);

  const hopes = [
    {
      num: 'RUANG 01',
      title: 'Berani Memulai',
      text: 'Semoga kamu selalu punya cukup keberanian untuk mencoba hal-hal yang diam-diam sudah lama kamu inginkan, tanpa terlalu takut pada salah langkah.',
    },
    {
      num: 'RUANG 02',
      title: 'Tenang di Tengah Ramai',
      text: 'Di antara bisingnya ekspektasi usia dewasa, semoga kamu selalu tahu jalan pulang ke hal-hal yang membuat pikiranmu kembali lega.',
    },
    {
      num: 'RUANG 03',
      title: 'Lingkaran yang Tepat',
      text: 'Semoga kamu dikelilingi orang-orang yang benar-benar mendengarkan, merayakan keberhasilanmu dengan tulus, dan tidak pergi saat kamu sedang lelah.',
    },
    {
      num: 'RUANG 04',
      title: 'Bangga pada Diri Sendiri',
      text: 'Semoga suatu hari kamu menoleh ke belakang, melihat Laras di usia 18 ini, dan tersenyum karena sadar kamu sudah melakukan yang terbaik.',
    },
  ];

  return (
    <div
      ref={wrapRef}
      className="soft-scroll"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        maxHeight: '50vh',
        overflowY: 'auto',
        paddingRight: 2,
      }}
    >
      {hopes.map((item, i) => (
        <div
          key={item.num}
          ref={(el) => (itemsRef.current[i] = el)}
          style={{
            background: 'rgba(16, 25, 56, 0.85)',
            borderRadius: 18,
            padding: '15px 16px',
            border: '1px solid rgba(207, 217, 242, 0.14)',
          }}
        >
          <div
            style={{
              fontSize: '0.6rem',
              letterSpacing: '0.16em',
              color: 'var(--gold-main)',
              fontWeight: 600,
              marginBottom: 4,
            }}
          >
            {item.num}
          </div>
          <h4
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.35rem',
              fontWeight: 500,
              color: 'var(--moon-pure)',
              marginBottom: 4,
            }}
          >
            {item.title}
          </h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--moon-soft)', lineHeight: 1.6 }}>
            {item.text}
          </p>
        </div>
      ))}
    </div>
  );
}

function PrayersTab() {
  const wrapRef = useRef(null);
  const itemsRef = useRef([]);

  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(wrapRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45 });
    tl.fromTo(
      itemsRef.current.filter(Boolean),
      { opacity: 0, x: -10 },
      { opacity: 1, x: 0, stagger: 0.1, duration: 0.45, ease: 'power2.out' },
      '-=0.2'
    );
  }, []);

  const prayers = [
    'Semoga tubuh dan pikiranmu selalu diberi kesehatan, bahkan di hari-hari yang padat sekalipun.',
    'Semoga setiap doa kecil yang jarang kamu ceritakan pelan-pelan menemukan jalannya untuk terkabul.',
    'Semoga kamu selalu dipertemukan dengan kesempatan baik yang sepadan dengan usahamu.',
    'Semoga hatimu tetap ringan, lembut, dan tidak kehilangan rasa penasaran pada hal-hal indah di depan.',
    'Semoga di tahun-tahun berikutnya, kamu tetap menemukan banyak hal kecil yang membuatmu bersyukur sudah sampai di sini.',
  ];

  return (
    <div
      ref={wrapRef}
      className="soft-scroll"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxHeight: '50vh',
        overflowY: 'auto',
        paddingRight: 2,
      }}
    >
      {prayers.map((text, i) => (
        <div
          key={i}
          ref={(el) => (itemsRef.current[i] = el)}
          style={{
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
            padding: '13px 14px',
            borderRadius: 16,
            background: 'rgba(16, 25, 56, 0.85)',
            border: '1px solid rgba(227, 194, 132, 0.16)',
          }}
        >
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              flexShrink: 0,
              border: '1px solid rgba(227, 194, 132, 0.45)',
              background: 'rgba(227, 194, 132, 0.1)',
              color: 'var(--gold-bright)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-display)',
              fontSize: '0.9rem',
              marginTop: 1,
            }}
          >
            {i + 1}
          </span>
          <p style={{ fontSize: '0.81rem', color: 'var(--moon-soft)', lineHeight: 1.62, flex: 1 }}>
            {text}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function LoveLetter({ onNext }) {
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [tab, setTab] = useState('letter');
  const envelopeRef = useRef(null);
  const flapRef = useRef(null);
  const sheetRef = useRef(null);
  const letterRef = useRef(null);
  const sealRef = useRef(null);

  useEffect(() => {
    if (!opened && envelopeRef.current) {
      gsap.fromTo(
        envelopeRef.current,
        { opacity: 0, y: 26, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' }
      );
    } else if (opened && letterRef.current) {
      gsap.fromTo(
        letterRef.current,
        { opacity: 0, y: 22, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.58, ease: 'power3.out' }
      );
    }
  }, [opened]);

  const openEnvelope = () => {
    if (opened || opening) return;
    setOpening(true);
    playEnvelopeOpen();

    const tl = gsap.timeline({
      onComplete: () => setOpened(true),
    });

    // 1. Wax seal gently glows & lifts away
    tl.to(sealRef.current, {
      scale: 1.22,
      opacity: 0,
      y: -10,
      duration: 0.28,
      ease: 'power2.in',
    });

    // 2. 3D triangular flap folds open backward so rising letter always passes cleanly in front
    tl.to(
      flapRef.current,
      {
        rotationX: -168,
        duration: 0.52,
        ease: 'power2.inOut',
        transformPerspective: 900,
        onStart: () => {
          if (flapRef.current) flapRef.current.style.zIndex = '1';
        },
      },
      '-=0.06'
    );

    // 3. Ivory letter sheet slides gracefully upward out of envelope pocket
    tl.to(
      sheetRef.current,
      {
        y: -86,
        opacity: 1,
        scale: 1.03,
        duration: 0.52,
        ease: 'power3.out',
      },
      '-=0.18'
    );

    // 4. Whole envelope smoothly fades out to hand off to full readable letter
    tl.to(
      envelopeRef.current,
      {
        y: 26,
        opacity: 0,
        scale: 0.95,
        duration: 0.34,
        ease: 'power2.in',
      },
      '+=0.08'
    );
  };

  const tabs = [
    { id: 'letter', label: 'Surat' },
    { id: 'hopes', label: '4 Harapan' },
    { id: 'prayers', label: '5 Doa' },
  ];

  return (
    <div className="stage">
      {!opened ? (
        <div
          ref={envelopeRef}
          onClick={openEnvelope}
          style={{
            width: '100%',
            maxWidth: 344,
            opacity: 0,
            cursor: opening ? 'default' : 'pointer',
            textAlign: 'center',
            perspective: '960px',
            paddingTop: 32,
          }}
        >
          {/* Realistic 3D Envelope Assembly (strict z-index stacking) */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 214,
              margin: '0 auto 24px',
            }}
          >
            {/* Inner envelope back wall */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 18,
                background: 'linear-gradient(180deg, #0b132b 0%, #101b3d 100%)',
                border: '1px solid rgba(227, 194, 132, 0.28)',
                boxShadow: '0 26px 56px rgba(2, 5, 16, 0.72)',
              }}
            />

            {/* Hidden Letter Sheet that rises out on open */}
            <div
              ref={sheetRef}
              style={{
                position: 'absolute',
                left: '7%',
                right: '7%',
                top: 18,
                bottom: 16,
                borderRadius: 14,
                background: 'linear-gradient(180deg, #f8f2e6 0%, #eae0ce 100%)',
                border: '1px solid rgba(202, 161, 89, 0.45)',
                boxShadow: '0 10px 26px rgba(0, 0, 0, 0.35)',
                zIndex: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '14px 18px',
                opacity: 0.96,
              }}
            >
              <span
                style={{
                  fontSize: '0.56rem',
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: '#8f6f35',
                  marginBottom: 4,
                }}
              >
                Chapter Eighteen
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.55rem',
                  color: '#1b2852',
                  lineHeight: 1.1,
                }}
              >
                Untuk {SITE_CONFIG.recipientName}
              </span>
              <div style={{ width: 42, height: 1, background: 'rgba(143,111,53,0.45)', margin: '8px 0' }} />
              <div style={{ width: '76%', height: 2, borderRadius: 2, background: 'rgba(27,40,82,0.16)', marginBottom: 5 }} />
              <div style={{ width: '60%', height: 2, borderRadius: 2, background: 'rgba(27,40,82,0.12)' }} />
            </div>

            {/* Front envelope side/bottom pocket overlay */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 18,
                overflow: 'hidden',
                zIndex: 3,
                pointerEvents: 'none',
              }}
            >
              <svg viewBox="0 0 344 214" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
                <polygon points="0,0 172,118 0,214" fill="rgba(18, 29, 64, 0.98)" />
                <polygon points="344,0 172,118 344,214" fill="rgba(14, 23, 52, 0.98)" />
                <polygon points="0,214 172,102 344,214" fill="rgba(22, 34, 72, 0.98)" />
                <polyline points="0,214 172,102 344,214" fill="none" stroke="rgba(227,194,132,0.34)" strokeWidth="1.2" />
                <line x1="0" y1="0" x2="172" y2="112" stroke="rgba(227,194,132,0.16)" strokeWidth="0.9" />
                <line x1="344" y1="0" x2="172" y2="112" stroke="rgba(227,194,132,0.16)" strokeWidth="0.9" />
              </svg>
            </div>

            {/* 3D Hinged Top Flap */}
            <div
              ref={flapRef}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: 122,
                transformOrigin: 'top center',
                zIndex: 4,
                pointerEvents: 'none',
              }}
            >
              <svg viewBox="0 0 344 122" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="flapGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1e2f63" />
                    <stop offset="100%" stopColor="#121e44" />
                  </linearGradient>
                </defs>
                <polygon
                  points="0,0 344,0 172,118"
                  fill="url(#flapGrad)"
                  stroke="rgba(227, 194, 132, 0.48)"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* Wax Seal L · XVIII resting on the flap tip */}
            <div
              ref={sealRef}
              className={opening ? '' : 'anim-breathe'}
              style={{
                position: 'absolute',
                top: 78,
                left: '50%',
                marginLeft: -36,
                width: 72,
                height: 72,
                borderRadius: '50%',
                zIndex: 6,
                background:
                  'radial-gradient(circle at 35% 30%, #f8e4b6 0%, #c89d55 58%, #8e6b31 100%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow:
                  '0 10px 28px rgba(0, 0, 0, 0.45), 0 0 22px rgba(227, 194, 132, 0.32), inset 0 -2px 6px rgba(30, 18, 4, 0.35)',
                border: '2px solid rgba(255, 244, 214, 0.58)',
                color: '#0e152c',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.55rem',
                  fontWeight: 700,
                  lineHeight: 0.9,
                }}
              >
                L
              </span>
              <span style={{ fontSize: '0.5rem', fontWeight: 700, letterSpacing: '0.16em', marginTop: 2 }}>
                XVIII
              </span>
            </div>
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2.15rem',
              fontWeight: 500,
              color: 'var(--moon-pure)',
              marginBottom: 4,
            }}
          >
            Untuk {SITE_CONFIG.recipientName}
          </h2>
          <p
            className="text-serif-italic"
            style={{ fontSize: '1.05rem', color: 'var(--moon-muted)', marginBottom: 18 }}
          >
            Pada hari pertamamu di usia delapan belas
          </p>

          <span className="chip">{opening ? 'Membuka surat…' : 'Ketuk segel untuk membuka'}</span>
        </div>
      ) : (
        <div
          ref={letterRef}
          className="glass"
          style={{
            width: '100%',
            maxWidth: 382,
            padding: '20px 16px 18px',
            opacity: 0,
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <Sparkles size={12} color="#e3c284" />
              <span
                style={{
                  fontSize: '0.6rem',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: 'var(--gold-main)',
                }}
              >
                Catatan Malam
              </span>
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.8rem',
                fontWeight: 500,
                color: 'var(--moon-pure)',
                lineHeight: 1.12,
                marginBottom: 3,
              }}
            >
              Selamat 18 Tahun, {SITE_CONFIG.recipientName}
            </h1>
            <p style={{ fontSize: '0.72rem', color: 'var(--moon-muted)' }}>
              Beberapa kata yang dititipkan di antara bintang malam
            </p>
          </div>

          {/* Segmented Tab Bar */}
          <div
            style={{
              display: 'flex',
              background: 'rgba(4, 7, 19, 0.55)',
              padding: 3,
              borderRadius: 999,
              marginBottom: 12,
              border: '1px solid rgba(207, 217, 242, 0.12)',
              gap: 3,
            }}
          >
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    playSoftTap();
                    setTab(t.id);
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 6px',
                    borderRadius: 999,
                    border: 'none',
                    background: active
                      ? 'linear-gradient(135deg, rgba(248, 229, 189, 0.92), rgba(202, 161, 89, 0.92))'
                      : 'transparent',
                    color: active ? '#0b1024' : 'var(--moon-muted)',
                    fontSize: '0.74rem',
                    fontWeight: active ? 600 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {tab === 'letter' && <LetterTab />}
          {tab === 'hopes' && <WishesListTab />}
          {tab === 'prayers' && <PrayersTab />}

          <button className="btn-primary" onClick={onNext} style={{ width: '100%', marginTop: 14 }}>
            Lanjut ke Lilin ke-18 <ArrowRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

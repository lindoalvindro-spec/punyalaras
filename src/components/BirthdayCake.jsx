import React, { useState, useRef, useEffect } from 'react';
import { Flame, ArrowRight, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { SITE_CONFIG } from '../config/site';
import { playSparkleChord } from '../utils/soundFx';

export default function BirthdayCake({ onNext }) {
  const [lit, setLit] = useState(true);
  const [blown, setBlown] = useState(false);
  const cardRef = useRef(null);
  const cakeRef = useRef(null);
  const flamesRef = useRef([]);
  const glowsRef = useRef([]);
  const smokeRef = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 28, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: 'power3.out' }
      );

      flamesRef.current.forEach((el, i) => {
        if (!el) return;
        gsap.to(el, {
          scaleY: 1.18,
          scaleX: 0.9,
          rotation: i === 0 ? -3 : 3,
          duration: 0.36 + i * 0.08,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      glowsRef.current.forEach((el, i) => {
        if (!el) return;
        gsap.to(el, {
          scale: 1.24,
          opacity: 0.9,
          duration: 0.75 + i * 0.12,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    }, cardRef);

    return () => ctx.revert();
  }, []);

  const blowCandles = () => {
    if (!lit || blown) return;
    setBlown(true);

    flamesRef.current.forEach((flame, i) => {
      const glow = glowsRef.current[i];
      const smoke = smokeRef.current[i];

      if (glow) gsap.to(glow, { opacity: 0, scale: 0.2, duration: 0.25 });
      if (flame) {
        gsap.to(flame, {
          scaleY: 0,
          scaleX: 0.2,
          y: -14,
          opacity: 0,
          duration: 0.35,
          delay: i * 0.12,
          ease: 'power2.in',
        });
      }
      if (smoke) {
        gsap.fromTo(
          smoke,
          { opacity: 0, y: 0, scale: 0.5 },
          {
            opacity: 0.75,
            y: -36,
            scale: 1.4,
            duration: 0.9,
            delay: i * 0.12 + 0.18,
            ease: 'power1.out',
            onComplete: () => gsap.to(smoke, { opacity: 0, y: -52, duration: 0.5 }),
          }
        );
      }
    });

    gsap.to(cakeRef.current, { y: 4, duration: 0.14, yoyo: true, repeat: 1 });

    setTimeout(() => {
      setLit(false);
      playSparkleChord();
      confetti({
        particleCount: 130,
        spread: 90,
        origin: { y: 0.58 },
        colors: ['#fae7be', '#e3c284', '#f4f7ff', '#9cb6eb', '#cbd8f7'],
        gravity: 0.72,
        scalar: 0.85,
      });
    }, 520);
  };

  return (
    <div className="stage" style={{ position: 'relative' }}>
      {/* Dimmed candlelight atmosphere overlay when lit */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          background: lit
            ? 'radial-gradient(circle at 50% 42%, rgba(255, 198, 102, 0.16) 0%, rgba(2, 4, 12, 0.58) 56%, rgba(2, 4, 10, 0.78) 100%)'
            : 'radial-gradient(circle at 50% 42%, rgba(156, 182, 235, 0.14) 0%, transparent 65%)',
          transition: 'all 1s ease',
        }}
      />

      <div
        ref={cardRef}
        className="glass"
        style={{
          width: '100%',
          maxWidth: 368,
          padding: '32px 22px 26px',
          textAlign: 'center',
          opacity: 0,
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div className="chip" style={{ marginBottom: 14 }}>
          <Sparkles size={11} /> Make a Wish
        </div>

        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.15rem',
            fontWeight: 500,
            color: 'var(--moon-pure)',
            lineHeight: 1.1,
            marginBottom: 8,
          }}
        >
          Buat Satu Permohonan
        </h2>

        <p
          style={{
            fontSize: '0.8rem',
            color: lit ? 'var(--gold-bright)' : 'var(--moon-soft)',
            lineHeight: 1.55,
            marginBottom: 24,
            minHeight: 38,
            transition: 'color 0.5s ease',
          }}
        >
          {lit
            ? 'Pejamkan mata sebentar, lalu ketuk lilinnya'
            : 'Semoga setiap doa baikmu diam-diam mulai bekerja.'}
        </p>

        {/* Bespoke Midnight Sky Cake with Numeral Candles "1" & "8" */}
        <div
          ref={cakeRef}
          onClick={blowCandles}
          style={{
            position: 'relative',
            width: 248,
            height: 228,
            margin: '0 auto 22px',
            cursor: lit ? 'pointer' : 'default',
          }}
        >
          {/* Warm candle ambient aura behind cake (soft radial edge, zero flat clip) */}
          <div
            style={{
              position: 'absolute',
              top: -42,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 220,
              height: 170,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255, 206, 118, 0.3) 0%, rgba(255, 160, 60, 0.09) 42%, transparent 72%)',
              opacity: lit ? 1 : 0,
              transition: 'opacity 0.6s ease',
              pointerEvents: 'none',
            }}
          />

          {/* Numeral Candles 1 and 8 */}
          <div
            style={{
              position: 'absolute',
              top: 2,
              left: 0,
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              gap: 24,
              zIndex: 8,
            }}
          >
            {['1', '8'].map((digit, i) => (
              <div
                key={digit}
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                {/* Smoke puff */}
                <div
                  ref={(el) => (smokeRef.current[i] = el)}
                  style={{
                    position: 'absolute',
                    top: -12,
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    background: 'rgba(207, 217, 242, 0.55)',
                    filter: 'blur(4px)',
                    opacity: 0,
                    pointerEvents: 'none',
                  }}
                />

                {/* Flame glow halo */}
                <div
                  ref={(el) => (glowsRef.current[i] = el)}
                  style={{
                    position: 'absolute',
                    top: -8,
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background:
                      'radial-gradient(circle, rgba(255, 214, 128, 0.85) 0%, rgba(255, 152, 60, 0.28) 55%, transparent 100%)',
                    filter: 'blur(4px)',
                    pointerEvents: 'none',
                    opacity: lit ? 1 : 0,
                  }}
                />

                {/* Flame */}
                <div
                  ref={(el) => (flamesRef.current[i] = el)}
                  style={{
                    height: 28,
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    transformOrigin: 'center bottom',
                    marginBottom: 2,
                  }}
                >
                  {lit && (
                    <div
                      style={{
                        width: 13,
                        height: 22,
                        borderRadius: '50% 50% 50% 50% / 68% 68% 32% 32%',
                        background:
                          'radial-gradient(circle at 50% 72%, #fffbe6 0%, #ffd26a 42%, #ff8b2c 88%, transparent 100%)',
                        boxShadow: '0 0 14px rgba(255, 198, 92, 0.9)',
                      }}
                    />
                  )}
                </div>

                {/* Wick */}
                <div style={{ width: 2, height: 6, background: '#e3c284', borderRadius: 2 }} />

                {/* Sculpted Gold Numeral Candle */}
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '2.9rem',
                    fontWeight: 700,
                    lineHeight: 0.84,
                    background: 'linear-gradient(180deg, #fff6df 0%, #e3c284 55%, #b5893f 100%)',
                    color: 'transparent',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    filter: 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.5))',
                    userSelect: 'none',
                  }}
                >
                  {digit}
                </div>
              </div>
            ))}
          </div>

          {/* Top Tier (Midnight Velvet + Gold Rim) */}
          <div
            style={{
              position: 'absolute',
              top: 82,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 158,
              height: 48,
              borderRadius: '18px 18px 10px 10px',
              background:
                'linear-gradient(180deg, #273766 0%, #152042 58%, #0d152e 100%)',
              border: '1px solid rgba(227, 194, 132, 0.42)',
              boxShadow:
                'inset 0 4px 10px rgba(244, 247, 255, 0.14), 0 8px 20px rgba(0, 0, 0, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              zIndex: 5,
            }}
          >
            <span style={{ color: 'var(--gold-bright)', fontSize: '0.68rem' }}>✦</span>
            <span style={{ color: 'var(--moon-soft)', fontSize: '0.54rem' }}>•</span>
            <span style={{ color: 'var(--gold-bright)', fontSize: '0.68rem' }}>✦</span>
            <span style={{ color: 'var(--moon-soft)', fontSize: '0.54rem' }}>•</span>
            <span style={{ color: 'var(--gold-bright)', fontSize: '0.68rem' }}>✦</span>
          </div>

          {/* Cream / Moonlight Frosting Drips */}
          <div
            style={{
              position: 'absolute',
              top: 122,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 156,
              display: 'flex',
              justifyContent: 'space-evenly',
              zIndex: 6,
              pointerEvents: 'none',
            }}
          >
            {[9, 14, 10, 16, 11, 13, 9].map((h, i) => (
              <div
                key={i}
                style={{
                  width: 11,
                  height: h,
                  borderRadius: '0 0 6px 6px',
                  background: 'linear-gradient(180deg, #e8eefc 0%, #c9d6f2 100%)',
                  boxShadow: '0 2px 5px rgba(0, 0, 0, 0.25)',
                }}
              />
            ))}
          </div>

          {/* Bottom Tier (Pearl Ivory & Gold Script) */}
          <div
            style={{
              position: 'absolute',
              top: 126,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 214,
              height: 68,
              borderRadius: '18px 18px 14px 14px',
              background:
                'linear-gradient(180deg, #f1f5ff 0%, #dce5f7 68%, #bccbe8 100%)',
              border: '1px solid rgba(255, 255, 255, 0.5)',
              boxShadow:
                'inset 0 3px 10px rgba(255, 255, 255, 0.8), 0 12px 28px rgba(0, 0, 0, 0.48)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              paddingTop: 6,
              zIndex: 3,
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-script)',
                fontSize: '1.38rem',
                fontWeight: 700,
                color: '#1b2852',
                letterSpacing: '0.01em',
              }}
            >
              Happy 18th, {SITE_CONFIG.recipientName}
            </span>
          </div>

          {/* Gold Cake Stand Plate */}
          <div
            style={{
              position: 'absolute',
              bottom: 20,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 244,
              height: 15,
              borderRadius: '0 0 50% 50% / 0 0 100% 100%',
              background: 'linear-gradient(180deg, #f0d7a2 0%, #b58c44 100%)',
              boxShadow: '0 10px 22px rgba(0, 0, 0, 0.55)',
              zIndex: 2,
            }}
          />

          {/* Ground reflection shadow */}
          <div
            style={{
              position: 'absolute',
              bottom: 8,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 200,
              height: 12,
              borderRadius: '50%',
              background: 'rgba(0, 0, 0, 0.52)',
              filter: 'blur(6px)',
              zIndex: 1,
            }}
          />
        </div>

        {/* Status badge once blown */}
        {!lit && (
          <div className="chip" style={{ marginBottom: 18 }}>
            Lilin ke-18 sudah padam
          </div>
        )}

        {lit ? (
          <button className="btn-primary" onClick={blowCandles} style={{ width: '100%' }}>
            <Flame size={16} /> Tiup Lilin
          </button>
        ) : (
          <button className="btn-primary" onClick={onNext} style={{ width: '100%' }}>
            Buka 4 Amplop Kecil <ArrowRight size={15} />
          </button>
        )}
      </div>
    </div>
  );
}

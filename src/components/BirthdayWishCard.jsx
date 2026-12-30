import React, { useRef, useEffect } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { SITE_CONFIG } from '../config/site';

export default function BirthdayWishCard({ onNext, onRestart }) {
  const cardRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({ delay: 0.05 });
    tl.fromTo(
      cardRef.current,
      { opacity: 0, y: 18, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.52, ease: 'power3.out' }
    );
    tl.fromTo(
      '.wish-reveal',
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, stagger: 0.06, duration: 0.42, ease: 'power2.out' },
      '-=0.32'
    );

    const timer = setTimeout(() => {
      confetti({
        particleCount: 70,
        spread: 85,
        origin: { y: 0.5 },
        colors: ['#fae7be', '#e3c284', '#f4f7ff', '#9cb6eb'],
        gravity: 0.65,
        scalar: 0.8,
      });
    }, 650);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="stage">
      <div ref={cardRef} style={{ width: '100%', maxWidth: 366, opacity: 0 }}>
        {/* Keepsake Card Outer Frame */}
        <div
          className="glass"
          style={{
            padding: 10,
            borderRadius: 28,
            border: '1px solid rgba(227, 194, 132, 0.3)',
            marginBottom: 14,
          }}
        >
          {/* Inner Editorial Hairline Border */}
          <div
            style={{
              borderRadius: 20,
              border: '1px solid rgba(227, 194, 132, 0.22)',
              padding: '24px 20px 22px',
              textAlign: 'center',
              position: 'relative',
              background:
                'radial-gradient(circle at 50% 0%, rgba(56, 82, 148, 0.38) 0%, rgba(10, 16, 38, 0.9) 55%, rgba(5, 9, 24, 0.98) 100%)',
              overflow: 'hidden',
            }}
          >
            {/* Corner tiny stars */}
            <span style={{ position: 'absolute', top: 12, left: 14, color: 'rgba(227,194,132,0.5)', fontSize: '0.68rem' }}>✦</span>
            <span style={{ position: 'absolute', top: 12, right: 14, color: 'rgba(227,194,132,0.5)', fontSize: '0.68rem' }}>✦</span>
            <span style={{ position: 'absolute', bottom: 12, left: 14, color: 'rgba(227,194,132,0.5)', fontSize: '0.68rem' }}>✦</span>
            <span style={{ position: 'absolute', bottom: 12, right: 14, color: 'rgba(227,194,132,0.5)', fontSize: '0.68rem' }}>✦</span>

            {/* Double-Ring Editorial Emblem L · 18 */}
            <div
              className="wish-reveal anim-float"
              style={{
                position: 'relative',
                width: 96,
                height: 96,
                margin: '0 auto 14px',
                borderRadius: '50%',
                border: '1px solid rgba(227, 194, 132, 0.45)',
                padding: 6,
                boxShadow: '0 0 30px rgba(227, 194, 132, 0.14)',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  border: '1px dashed rgba(207, 217, 242, 0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background:
                    'radial-gradient(circle at 35% 30%, rgba(250, 231, 190, 0.14), rgba(11, 18, 42, 0.9))',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '2.1rem',
                    fontWeight: 500,
                    lineHeight: 0.9,
                    color: 'var(--gold-bright)',
                  }}
                >
                  L
                </span>
                <span
                  style={{
                    fontSize: '0.52rem',
                    letterSpacing: '0.24em',
                    color: 'var(--moon-soft)',
                    marginTop: 4,
                  }}
                >
                  · {SITE_CONFIG.age} ·
                </span>
              </div>
            </div>

            <p
              className="wish-reveal"
              style={{
                fontSize: '0.6rem',
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: 'var(--gold-main)',
                marginBottom: 4,
              }}
            >
              Eighteen Years of Light
            </p>

            <h1
              className="wish-reveal"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.35rem',
                fontWeight: 500,
                color: 'var(--moon-pure)',
                lineHeight: 1.0,
                marginBottom: 12,
              }}
            >
              {SITE_CONFIG.recipientName}
            </h1>

            <div className="wish-reveal gold-divider" style={{ marginBottom: 14 }} />

            <p
              className="wish-reveal text-serif-italic"
              style={{
                fontSize: '1.02rem',
                lineHeight: 1.56,
                color: 'var(--moon-soft)',
                marginBottom: 16,
                padding: '0 2px',
              }}
            >
              “Selamat ulang tahun yang ke-18. Semoga langkahmu di babak baru ini selalu disertai kesehatan, hati yang tenang, mimpi-mimpi yang menemukan jalannya, dan kebahagiaan yang tidak buru-buru pergi.”
            </p>

            <div className="wish-reveal">
              <p
                style={{
                  fontSize: '0.65rem',
                  letterSpacing: '0.06em',
                  color: 'var(--moon-muted)',
                  marginBottom: 6,
                  lineHeight: 1.45,
                }}
              >
                Dari seseorang yang selalu mendoakan yang terbaik untukmu
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-script)',
                  fontSize: '1.45rem',
                  color: 'var(--gold-bright)',
                }}
              >
                Happy 18th Birthday, {SITE_CONFIG.recipientName}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
          <button className="btn-primary" onClick={onNext} style={{ width: '100%', padding: '12px 24px' }}>
            Lihat Penutup <ArrowRight size={15} />
          </button>
          <button className="btn-ghost" onClick={onRestart} style={{ padding: '8px 18px', fontSize: '0.75rem' }}>
            <RotateCcw size={12} /> Ulangi dari Awal
          </button>
        </div>
      </div>
    </div>
  );
}

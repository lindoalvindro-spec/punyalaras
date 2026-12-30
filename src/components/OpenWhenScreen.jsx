import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, Mail, MailOpen, X } from 'lucide-react';
import gsap from 'gsap';
import { playEnvelopeOpen } from '../utils/soundFx';

const ENVELOPES = [
  {
    id: 'tired',
    num: '01',
    label: 'Buka saat lagi capek',
    subtitle: 'Untuk hari yang terasa panjang',
    message:
      'Tarik napas pelan. Taruh sebentar semua yang bukan kewajibanmu hari ini. Dunia masih akan di tempatnya besok — kamu berhak beristirahat.',
  },
  {
    id: 'doubt',
    num: '02',
    label: 'Buka saat merasa ragu',
    subtitle: 'Saat langkah terasa goyah',
    message:
      'Ingat berapa banyak hal yang dulu kamu pikir tidak akan bisa kamu lewati — dan lihat kamu sekarang, masih berdiri di sini dan tetap berjalan.',
  },
  {
    id: 'smile',
    num: '03',
    label: 'Buka saat butuh senyum',
    subtitle: 'Untuk sedikit cahaya ringan',
    message:
      'Semoga di mana pun kamu membaca ini, ada sesuatu yang enak buat dimakan, lagu bagus yang lewat, dan satu kabar kecil yang bikin harimu cerah.',
  },
  {
    id: 'alone',
    num: '04',
    label: 'Buka saat merasa sendirian',
    subtitle: 'Saat malam terasa terlalu sepi',
    message:
      'Kamu tidak harus melewati semuanya dalam diam. Di bawah langit malam yang sama, selalu ada doa yang diam-diam berpihak padamu.',
  },
];

export default function OpenWhenScreen({ onNext }) {
  const [active, setActive] = useState(null);
  const [openedIds, setOpenedIds] = useState([]);
  const wrapRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(
      wrapRef.current,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' }
    );
  }, []);

  useEffect(() => {
    if (active && modalRef.current) {
      gsap.fromTo(
        modalRef.current,
        { opacity: 0, y: 22, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'back.out(1.4)' }
      );
    }
  }, [active]);

  const openEnvelope = (env) => {
    playEnvelopeOpen();
    setActive(env);
    if (!openedIds.includes(env.id)) {
      setOpenedIds((prev) => [...prev, env.id]);
    }
  };

  return (
    <div className="stage">
      <div ref={wrapRef} style={{ width: '100%', maxWidth: 374, opacity: 0 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div className="chip" style={{ marginBottom: 10 }}>
            Open When · 4 Amplop
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.95rem',
              fontWeight: 500,
              color: 'var(--moon-pure)',
              lineHeight: 1.12,
              marginBottom: 6,
            }}
          >
            Empat Amplop untuk Nanti
          </h2>
          <p style={{ fontSize: '0.76rem', color: 'var(--moon-muted)', lineHeight: 1.5 }}>
            Simpan halaman ini, dan buka saat kamu membutuhkannya.
          </p>
        </div>

        {/* 2x2 Grid of Interactive Envelopes */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
            marginBottom: 14,
          }}
        >
          {ENVELOPES.map((env) => {
            const opened = openedIds.includes(env.id);
            return (
              <button
                key={env.id}
                onClick={() => openEnvelope(env)}
                style={{
                  textAlign: 'left',
                  padding: '14px 12px 13px',
                  borderRadius: 18,
                  border: opened
                    ? '1px solid rgba(227, 194, 132, 0.45)'
                    : '1px solid rgba(207, 217, 242, 0.16)',
                  background: opened
                    ? 'linear-gradient(155deg, rgba(24, 34, 68, 0.9), rgba(14, 21, 46, 0.85))'
                    : 'linear-gradient(155deg, rgba(13, 21, 48, 0.78), rgba(7, 12, 30, 0.88))',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  boxShadow: '0 12px 30px rgba(2, 5, 16, 0.45)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: 128,
                  transition: 'transform 0.2s ease, border-color 0.25s ease',
                  color: 'inherit',
                }}
                onPointerDown={(e) => {
                  e.currentTarget.style.transform = 'scale(0.96)';
                }}
                onPointerUp={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                }}
                onPointerLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.95rem',
                      color: 'var(--gold-main)',
                      letterSpacing: '0.08em',
                    }}
                  >
                    {env.num}
                  </span>
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      border: opened
                        ? '1px solid rgba(227, 194, 132, 0.5)'
                        : '1px solid rgba(207, 217, 242, 0.2)',
                      background: opened
                        ? 'rgba(227, 194, 132, 0.14)'
                        : 'rgba(244, 247, 255, 0.04)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: opened ? 'var(--gold-bright)' : 'var(--moon-soft)',
                    }}
                  >
                    {opened ? <MailOpen size={14} /> : <Mail size={14} />}
                  </div>
                </div>

                <div style={{ marginTop: 18 }}>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.16rem',
                      fontWeight: 500,
                      color: 'var(--moon-pure)',
                      lineHeight: 1.22,
                      marginBottom: 6,
                    }}
                  >
                    {env.label}
                  </div>
                  <div style={{ fontSize: '0.67rem', color: 'var(--moon-muted)', lineHeight: 1.4 }}>
                    {opened ? 'Sudah dibuka · ketuk lagi' : 'Ketuk untuk membuka'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Counter hint */}
        <p
          style={{
            textAlign: 'center',
            fontSize: '0.7rem',
            color: 'var(--moon-muted)',
            marginBottom: 14,
            letterSpacing: '0.05em',
          }}
        >
          {openedIds.length} / {ENVELOPES.length} amplop sudah dibuka
        </p>

        <button className="btn-primary" onClick={onNext} style={{ width: '100%' }}>
          Lihat Kartu Ucapan <ArrowRight size={15} />
        </button>
      </div>

      {/* Revealed Envelope Modal */}
      {active && (
        <div
          onClick={() => setActive(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            background: 'rgba(3, 6, 18, 0.82)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 22,
          }}
        >
          <div
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
            className="glass"
            style={{
              width: '100%',
              maxWidth: 356,
              padding: '28px 22px 24px',
              position: 'relative',
              background:
                'linear-gradient(165deg, rgba(20, 30, 64, 0.96) 0%, rgba(9, 14, 34, 0.98) 100%)',
              border: '1px solid rgba(227, 194, 132, 0.38)',
              textAlign: 'center',
            }}
          >
            <button
              onClick={() => setActive(null)}
              aria-label="Tutup amplop"
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                width: 30,
                height: 30,
                borderRadius: '50%',
                border: '1px solid rgba(207, 217, 242, 0.18)',
                background: 'rgba(255, 255, 255, 0.05)',
                color: 'var(--moon-soft)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={15} />
            </button>

            <div className="chip" style={{ marginBottom: 14 }}>
              Amplop {active.num}
            </div>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.75rem',
                fontWeight: 500,
                color: 'var(--gold-bright)',
                lineHeight: 1.18,
                marginBottom: 4,
              }}
            >
              {active.label}
            </h3>
            <p style={{ fontSize: '0.73rem', color: 'var(--moon-muted)', marginBottom: 18 }}>
              {active.subtitle}
            </p>

            <div className="gold-divider" style={{ marginBottom: 18 }} />

            <p
              className="text-serif-italic"
              style={{
                fontSize: '1.18rem',
                lineHeight: 1.65,
                color: 'var(--moon-pure)',
                marginBottom: 22,
                padding: '0 4px',
              }}
            >
              “{active.message}”
            </p>

            <button className="btn-ghost" onClick={() => setActive(null)} style={{ width: '100%' }}>
              Simpan kembali
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

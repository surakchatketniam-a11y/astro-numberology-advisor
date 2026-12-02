import React, { useRef, useState } from 'react';
import { ArrowRight, Compass, Hash, Layers, Sparkles } from 'lucide-react';
import StarryCatMascot from './StarryCatMascot';

const TWINKLE_STARS = [
  { top: '12%', left: '8%', size: 6, delay: '0s', duration: '3.2s' },
  { top: '22%', left: '28%', size: 4, delay: '1.1s', duration: '2.8s' },
  { top: '16%', left: '54%', size: 5, delay: '0.6s', duration: '3.9s' },
  { top: '14%', left: '78%', size: 7, delay: '1.8s', duration: '3.5s' },
  { top: '34%', left: '92%', size: 5, delay: '0.4s', duration: '4.1s' },
  { top: '68%', left: '6%', size: 4, delay: '2.0s', duration: '3.0s' },
  { top: '76%', left: '46%', size: 5, delay: '1.4s', duration: '3.7s' },
  { top: '82%', left: '88%', size: 6, delay: '0.9s', duration: '2.9s' },
  { top: '48%', left: '16%', size: 3, delay: '2.3s', duration: '4.2s' },
  { top: '58%', left: '70%', size: 4, delay: '1.6s', duration: '3.3s' },
];

const CAT_GREETINGS = [
  'เมี้ยว~ วันนี้ดวงดาวกำลังยิ้มให้คุณนะ!',
  'ลองหยิบไพ่ทาโรต์ดูไหม? เดี๋ยวเราช่วยถือลูกแก้วให้',
  'เกาคางหน่อย~ ขอให้วันนี้เจอแต่เรื่องดีๆ นะ!',
  'ดาวนำทางพร้อมแล้ว อยากเช็กราศีหรือเลขศาสตร์ดี?',
  'พักหายใจลึกๆ แล้วค่อยๆ วางแผนทีละก้าวนะเมี้ยว',
];

export default function NightSkyHero({ onStartZodiac, onOpenTarot }) {
  const heroRef = useRef(null);
  const timerRef = useRef(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isHopping, setIsHopping] = useState(false);
  const [petCount, setPetCount] = useState(0);
  const [speech, setSpeech] = useState('');

  const handleMouseMove = (e) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    // คำนวณทิศทางเมาส์เทียบกับตำแหน่งแมวดาว (อยู่ฝั่งขวา ~75% ของ hero)
    const catCenterX = rect.left + rect.width * 0.75;
    const catCenterY = rect.top + rect.height * 0.5;
    const dx = Math.max(-1, Math.min(1, (e.clientX - catCenterX) / 260));
    const dy = Math.max(-1, Math.min(1, (e.clientY - catCenterY) / 180));
    setLook({ x: dx, y: dy });
  };

  const handleMouseLeave = () => {
    setLook({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const handlePetCat = () => {
    const nextCount = petCount + 1;
    setPetCount(nextCount);
    setSpeech(CAT_GREETINGS[(nextCount - 1) % CAT_GREETINGS.length]);
    setIsHopping(false);
    // รีสตาร์ตคลาสกระโดด
    requestAnimationFrame(() => setIsHopping(true));

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsHopping(false);
    }, 600);
  };

  const currentMood = isHopping || isHovered ? 'happy' : 'idle';

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="แนะนำแอปดูดวง"
      className="relative overflow-hidden rounded-[28px] border border-[var(--line)] px-5 py-7 sm:px-8 sm:py-10 shadow-[0_16px_48px_rgba(3,6,30,0.45)]"
      style={{
        background:
          'radial-gradient(520px 280px at 80% 25%, rgba(167,139,250,0.22) 0%, transparent 65%), radial-gradient(460px 260px at 15% 85%, rgba(255,192,0,0.12) 0%, transparent 65%), linear-gradient(135deg, #141B4D 0%, #1D2766 100%)',
      }}
    >
      {/* Twinkling decorative stars */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {TWINKLE_STARS.map((s, idx) => (
          <span
            key={idx}
            className="anim-twinkle absolute rounded-full bg-[#FFC000]"
            style={{
              top: s.top,
              left: s.left,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: s.delay,
              animationDuration: s.duration,
            }}
          />
        ))}
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Copy & CTA */}
        <div className="md:col-span-7 space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--spark-soft)] border border-[var(--spark-border)] px-3.5 py-1 text-xs font-semibold text-[#FFC000]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>โหราศาสตร์ไทย–สากล • ไพ่ทาโรต์ • เลขศาสตร์</span>
          </div>

          <h2 className="text-[28px] sm:text-[34px] font-semibold leading-[1.3] text-[#F4F6FF]">
            ดูดวงสบายๆ ได้คำตอบเข้าใจง่าย
          </h2>

          <p className="text-base text-[#B4BCE8] leading-[1.7] max-w-xl mx-auto md:mx-0">
            เทียบราศีไทยและสากล เปิดไพ่ทาโรต์ เช็กดวงรายวัน–รายเดือน และวิเคราะห์เลขศาสตร์เชิงจิตวิทยาในที่เดียว ใช้งานออฟไลน์ได้ทันที
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
            <button
              type="button"
              onClick={onStartZodiac}
              className="lambo-btn-gold inline-flex items-center gap-3 pl-6 pr-3 py-2.5 text-base cursor-pointer"
            >
              <span>ดูราศีของฉัน</span>
              <span className="h-8 w-8 rounded-full bg-[#2B2100] text-[#FFC000] flex items-center justify-center">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenTarot}
              className="lambo-btn-ghost inline-flex items-center gap-2 px-5 py-2.5 text-sm sm:text-base font-medium cursor-pointer"
            >
              <Layers className="h-4 w-4 text-[#FFC000]" />
              <span>ลองเปิดไพ่ทาโรต์</span>
            </button>
          </div>
        </div>

        {/* Interactive Mascot + 4 Floating Orbit Tiles */}
        <div className="md:col-span-5 relative flex flex-col items-center justify-center min-h-[250px] sm:min-h-[270px] pb-4">
          {/* Speech Bubble when petted */}
          {speech && (
            <div
              key={petCount}
              className="anim-pop relative z-20 mb-1 max-w-[260px] rounded-2xl bg-[#0B1030]/95 border border-[#FFC000] px-3.5 py-2 text-center text-xs sm:text-sm text-[#F4F6FF] shadow-[0_10px_24px_rgba(3,6,30,0.5)]"
            >
              {speech}
            </div>
          )}

          {/* Floating Tile 1: Top-Left (Zodiac Wheel) */}
          <div
            className="anim-orbit-a absolute top-1 left-2 sm:left-4 flex items-center gap-2 rounded-2xl bg-[#1D2766]/95 border border-[#3A4699] px-3 py-2 shadow-[0_10px_28px_rgba(3,6,30,0.45)]"
            style={{ animationDelay: '-1.5s', animationDuration: '7.2s' }}
          >
            <span className="h-7 w-7 rounded-xl bg-[#2A3585] flex items-center justify-center text-[#FFC000]">
              <Compass className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-[#F4F6FF]">12 ราศี</span>
          </div>

          {/* Floating Tile 2: Top-Right (Tarot) */}
          <div
            className="anim-orbit-b absolute top-2 right-2 sm:right-4 flex items-center gap-2 rounded-2xl bg-[#1D2766]/95 border border-[#3A4699] px-3 py-2 shadow-[0_10px_28px_rgba(3,6,30,0.45)]"
            style={{ animationDelay: '-3.1s', animationDuration: '8.4s' }}
          >
            <span className="h-7 w-7 rounded-xl bg-[#2A3585] flex items-center justify-center text-[#A78BFA]">
              <Layers className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-[#F4F6FF]">ไพ่ทาโรต์</span>
          </div>

          {/* Floating Tile 3: Bottom-Left (Numerology) */}
          <div
            className="anim-orbit-b absolute bottom-8 left-2 sm:left-4 flex items-center gap-2 rounded-2xl bg-[#1D2766]/95 border border-[#3A4699] px-3 py-2 shadow-[0_10px_28px_rgba(3,6,30,0.45)]"
            style={{ animationDelay: '-4.8s', animationDuration: '8.8s' }}
          >
            <span className="h-7 w-7 rounded-xl bg-[#2A3585] flex items-center justify-center text-[#6EE7B7]">
              <Hash className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-[#F4F6FF]">เลขศาสตร์</span>
          </div>

          {/* Floating Tile 4: Bottom-Right (Daily Star) */}
          <div
            className="anim-orbit-a absolute bottom-8 right-2 sm:right-4 flex items-center gap-2 rounded-2xl bg-[#1D2766]/95 border border-[#3A4699] px-3 py-2 shadow-[0_10px_28px_rgba(3,6,30,0.45)]"
            style={{ animationDelay: '-2.2s', animationDuration: '7.8s' }}
          >
            <span className="h-7 w-7 rounded-xl bg-[#2A3585] flex items-center justify-center text-[#FF8A80]">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-[#F4F6FF]">AI ผู้ช่วย</span>
          </div>

          {/* Interactive Center Mascot Button */}
          <button
            type="button"
            onClick={handlePetCat}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            aria-label="แตะเล่นกับแมวดาว"
            title="ลองคลิกเล่นกับแมวดาวดูสิ!"
            className="anim-bob relative z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFC000] rounded-full group"
          >
            {/* Bursting sparkles on pet */}
            {petCount > 0 && (
              <span
                key={`spark-${petCount}`}
                aria-hidden="true"
                className="cat-spark-pop pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[#FFC000]"
              >
                <Sparkles className="h-4 w-4" />
                <Sparkles className="h-3 w-3 text-[#FF8A80]" />
                <Sparkles className="h-4 w-4" />
              </span>
            )}

            <StarryCatMascot
              mood={currentMood}
              lookX={look.x}
              lookY={look.y}
              isHopping={isHopping}
              className="w-40 h-40 sm:w-48 sm:h-48 drop-shadow-[0_14px_24px_rgba(3,6,30,0.55)] transition-transform duration-200 group-hover:scale-105"
              title="แมวดาว ผู้ช่วยดูดวง"
            />
          </button>

          {!speech && (
            <span className="text-[11px] text-[#B4BCE8]/80 mt-0.5">
              ลองแตะเล่นกับแมวดาวดูสิ
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

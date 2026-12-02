import React from 'react';
import { AlertCircle, Loader2, Sparkles, Square } from 'lucide-react';
import { ZODIAC_DATA } from '../utils/zodiac';
import { isAIConfigured } from '../utils/storage';
import { SIGN_IDS } from '../utils/ephemeris';
import { useProfiles } from '../context/ProfilesContext';
import { profileSignId } from '../utils/profiles';
import { useGlossary } from '../context/GlossaryContext';
import { dignityTermId } from '../data/glossary';
import StarryCatMascot from './StarryCatMascot';

const SIGN_KEY = 'astro_advisor_daily_sign_v1';

export function loadSavedSign() {
  try {
    const v = localStorage.getItem(SIGN_KEY);
    return SIGN_IDS.includes(v) ? v : null;
  } catch {
    return null;
  }
}

export function saveSign(id) {
  try {
    localStorage.setItem(SIGN_KEY, id);
  } catch {
    // ignore
  }
}

export function Disclaimer() {
  return (
    <p role="note" className="border border-line bg-well px-4 py-3 text-sm text-muted leading-[1.7]">
      ผลนี้จัดทำเพื่อความบันเทิงและแนวทางเชิงจิตวิทยา ไม่ใช่คำทำนายที่แน่นอน
      และไม่ใช้แทนคำแนะนำจากผู้เชี่ยวชาญด้านสุขภาพ การเงิน หรือกฎหมาย
    </p>
  );
}

export function ScoreBar({ score }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`คะแนน ${score} จาก 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`h-2 w-6 ${n <= score ? 'bg-spark' : 'bg-line'}`} />
      ))}
    </div>
  );
}

export function SignPicker({ signId, onChange, note }) {
  const { profiles } = useProfiles();
  return (
    <div>
      <p className="text-sm text-[var(--muted)] mb-2">
        ราศีกำเนิด (ไทย)
        {note && <span className="text-[var(--muted)]"> — {note}</span>}
      </p>
      {profiles.length > 0 && (
        <select
          aria-label="ใช้ราศีจากโปรไฟล์"
          value=""
          onChange={(e) => {
            const p = profiles.find((x) => x.id === e.target.value);
            if (p) onChange(profileSignId(p));
          }}
          className="lambo-input text-sm mb-3"
        >
          <option value="" className="bg-[var(--sky-0)]/75 text-white">
            ใช้ราศีจากโปรไฟล์ที่บันทึกไว้...
          </option>
          {profiles.map((p) => (
            <option key={p.id} value={p.id} className="bg-[var(--sky-0)]/75 text-white">
              {p.name} ({ZODIAC_DATA[profileSignId(p)].thName})
            </option>
          ))}
        </select>
      )}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
        {SIGN_IDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={signId === id}
            className={`px-2 py-2.5 text-sm rounded-xl border transition-colors cursor-pointer ${
              signId === id
                ? 'bg-[var(--spark-soft)] border-[#FFC000] text-[#FFC000] font-semibold'
                : 'bg-[var(--sky-1)] border-[var(--line)] text-[var(--muted)] hover:border-[var(--spark)] hover:text-white'
            }`}
          >
            {ZODIAC_DATA[id].thName.replace('ราศี', '')}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AiActionBlock({ settings, loadingAI, aiError, onRun, onStop, runLabel, loadingLabel }) {
  return (
    <div className="lambo-panel p-5 sm:p-6 space-y-4">
      <button
        type="button"
        onClick={onRun}
        disabled={loadingAI}
        className="lambo-btn-ghost w-full px-5 py-3.5 text-base font-medium flex items-center justify-center gap-2 cursor-pointer"
      >
        {loadingAI ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {loadingLabel} {settings.model}...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-spark" />
            {isAIConfigured(settings)
              ? `${runLabel} (${settings.model})`
              : 'ตั้งค่า Gemini API เพื่อขอคำแนะนำเชิงลึก'}
          </>
        )}
      </button>

      {loadingAI && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-[var(--sky-0)]/70 border border-[var(--line)] px-4 py-3">
          <div className="flex items-center gap-3">
            <StarryCatMascot mood="thinking" className="w-12 h-12 shrink-0" title="แมวดาวกำลังวิเคราะห์" />
            <div className="text-sm text-[var(--ink)] flex items-center gap-1.5">
              <span>แมวดาวกำลังวิเคราะห์ให้คุณ</span>
              <span className="inline-flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFC000] anim-pulse-dot" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFC000] anim-pulse-dot" style={{ animationDelay: '0.2s' }} />
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFC000] anim-pulse-dot" style={{ animationDelay: '0.4s' }} />
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onStop}
            className="lambo-btn-ghost px-4 py-2 text-sm font-medium min-h-[40px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Square className="h-3.5 w-3.5 text-[var(--coral)]" />
            หยุดการวิเคราะห์
          </button>
        </div>
      )}

      {aiError && (
        <div className="rounded-2xl bg-[#FF8A80]/15 border border-[var(--coral)]/45 p-4 text-sm text-[var(--coral)] flex items-center gap-3">
          <StarryCatMascot mood="confused" className="w-11 h-11 shrink-0" title="แมวดาวสงสัย" />
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function DignityBadge({ dignity }) {
  const { openGlossary } = useGlossary();
  if (!dignity) return null;
  const style =
    dignity.type === 'exalt'
      ? 'text-[var(--mint)] border-[var(--mint)]/45 bg-[var(--mint-soft)]'
      : dignity.type === 'debil'
        ? 'text-[var(--coral)] border-[var(--coral)]/45 bg-[#FF8A80]/15'
        : 'text-[#FFC000] border-[var(--spark-border)] bg-[var(--spark-soft)]';
  return (
    <button
      type="button"
      onClick={() => openGlossary(dignityTermId(dignity))}
      title={`${dignity.text} (กดเพื่อดูความหมาย)`}
      aria-label={`${dignity.label} — ดูความหมายในหน้าคำศัพท์`}
      className={`inline-flex items-center px-1.5 py-0.5 text-[11px] font-medium border cursor-pointer hover:brightness-125 ${style}`}
    >
      {dignity.label}
    </button>
  );
}

/** ลิงก์คำศัพท์ในข้อความ: กดแล้วเปิดหน้าคำศัพท์ที่คำนั้น */
export function TermLink({ id, children }) {
  const { openGlossary } = useGlossary();
  return (
    <button
      type="button"
      onClick={() => openGlossary(id)}
      className="underline decoration-dotted underline-offset-4 text-[#FFD24D] hover:text-white cursor-pointer"
    >
      {children}
    </button>
  );
}

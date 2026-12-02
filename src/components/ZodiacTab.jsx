import React, { useState, useMemo, useId } from 'react';
import {
  BookmarkPlus,
  Calendar,
  Clock,
  Compass,
  Loader2,
  MapPin,
  Scale,
  Sparkles,
  Sun,
  User,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  THAI_MONTHS,
  calculateZodiacComparison,
  generateZodiacLineSummary,
} from '../utils/zodiac';
import { callGeminiAdvisor } from '../services/gemini';
import { isAIConfigured } from '../utils/storage';
import { calculateThaiAscendant, THAI_PROVINCES } from '../utils/ascendant';
import { renderZodiacCardPng } from '../utils/shareCard';
import { useScrollToResult } from '../hooks/useScrollToResult';
import { Disclaimer } from './common';
import FormattedAnalysis from './FormattedAnalysis';
import FollowUpChat from './FollowUpChat';
import LineShareBox from './LineShareBox';
import ShareCardButton from './ShareCardButton';
import ThaiZodiacWheel from './ThaiZodiacWheel';

export default function ZodiacTab({
  settings,
  onOpenSettings,
  onSaveHistory,
  onZodiacComputed,
  profiles = [],
  onSaveProfile,
  onDeleteProfile,
}) {
  const currentYearAD = new Date().getFullYear();
  const uid = useId();
  const [resultRef, scrollToResult] = useScrollToResult();
  const [day, setDay] = useState(15);
  const [month, setMonth] = useState(4);
  const [yearAD, setYearAD] = useState(1995);
  const [birthTime, setBirthTime] = useState('');
  const [birthProvince, setBirthProvince] = useState('');
  const [focusTopic, setFocusTopic] = useState('');

  const [profileName, setProfileName] = useState('');
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  const [result, setResult] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [lastAiPrompt, setLastAiPrompt] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiError, setAiError] = useState('');

  const ascendant = useMemo(() => {
    if (!result || !result.birthTime) return null;
    return calculateThaiAscendant({
      yearAD: result.yearAD,
      month: result.month,
      day: result.day,
      birthTime: result.birthTime,
      birthProvince: result.birthProvince,
    });
  }, [result]);

  const years = useMemo(() => {
    const list = [];
    for (let y = currentYearAD; y >= 1935; y--) {
      list.push(y);
    }
    return list;
  }, [currentYearAD]);

  const maxDayInMonth = useMemo(() => {
    return new Date(yearAD, month, 0).getDate();
  }, [yearAD, month]);

  const safeDay = Math.min(day, maxDayInMonth);

  const runCalculation = (params, recordHistory = true) => {
    const computed = calculateZodiacComparison(params);
    setResult(computed);
    setAiResult(null);
    setAiError('');
    if (onZodiacComputed) onZodiacComputed(computed);

    if (recordHistory) {
      const offlineSummary = generateZodiacLineSummary(computed);
      onSaveHistory({
        category: 'zodiac',
        isAI: false,
        title: `${computed.formattedDateTH} — ไทย: ${computed.thaiSign.thName} / สากล: ${computed.westernSign.thName}`,
        subtitle: `${computed.dayOfWeek.name} • เลขรหัสชีวิต ${computed.lifePathNumber}`,
        lineSummary: offlineSummary,
      });
    }
    return computed;
  };

  const handleCalculate = (e) => {
    e.preventDefault();
    runCalculation({
      day: safeDay,
      month,
      yearAD,
      birthTime: birthTime.trim(),
      birthProvince: birthProvince.trim(),
    });
    scrollToResult();
  };

  const handleSelectProfile = (profile) => {
    setActiveProfileId(profile.id);
    setDay(profile.day);
    setMonth(profile.month);
    setYearAD(profile.yearAD);
    setBirthTime(profile.birthTime || '');
    setBirthProvince(profile.birthProvince || '');
    setProfileName(profile.name);
    runCalculation(
      {
        day: profile.day,
        month: profile.month,
        yearAD: profile.yearAD,
        birthTime: profile.birthTime || '',
        birthProvince: profile.birthProvince || '',
      },
      false
    );
  };

  const handleSaveCurrentProfile = () => {
    if (!onSaveProfile) return;
    const computed = calculateZodiacComparison({
      day: safeDay,
      month,
      yearAD,
      birthTime: birthTime.trim(),
      birthProvince: birthProvince.trim(),
    });
    const label = profileName.trim() || `โปรไฟล์ ${computed.thaiSign.thName}`;
    onSaveProfile({
      name: label,
      day: safeDay,
      month,
      yearAD,
      birthTime: birthTime.trim(),
      birthProvince: birthProvince.trim(),
      thaiSignName: computed.thaiSign.thName,
      westernSignName: computed.westernSign.thName,
    });
    setProfileName('');
    setProfileSavedNotice(true);
    setTimeout(() => setProfileSavedNotice(false), 2000);
  };

  const handleDeepAnalyze = async () => {
    if (!result) return;
    if (!isAIConfigured(settings)) {
      onOpenSettings();
      return;
    }

    setLoadingAI(true);
    setAiError('');
    try {
      const prompt = [
        `กรุณาวิเคราะห์ดวงชะตาและบุคลิกภาพเชิงเปรียบเทียบให้ผู้ใช้ท่านนี้:`,
        `- วัน/เดือน/ปีเกิด: ${result.formattedDateTH} (${result.dayOfWeek.name})`,
        result.birthTime ? `- เวลาเกิด: ${result.birthTime} น.` : `- เวลาเกิด: ไม่ระบุ`,
        result.birthProvince ? `- จังหวัดที่เกิด: ${result.birthProvince}` : `- จังหวัดที่เกิด: ไม่ระบุ`,
        `- โหราศาสตร์ไทย (นิรายนะวิธี): ${result.thaiSign.thName} (${result.thaiSign.element}, ดาวประจำตัว: ${result.thaiSign.thaiRuler})`,
        ascendant
          ? `- ลัคนาไทย (Ascendant): ลัคนา${ascendant.ascSign.thName} (${ascendant.degreeInSign}°${String(ascendant.minuteInSign).padStart(2, '0')}') | เรือนการงาน (กัมมะ): ${ascendant.careerHouse.sign.thName} | เรือนการเงิน (กดุมพะ): ${ascendant.wealthHouse.sign.thName}`
          : '',
        `- โหราศาสตร์สากล (สายนะวิธี): ${result.westernSign.thName} / ${result.westernSign.enName} (${result.westernSign.element}, ดาวประจำตัว: ${result.westernSign.westernRuler})`,
        `- เลขรหัสชีวิต (Life Path Number): ${result.lifePathNumber}`,
        focusTopic.trim() ? `- ประเด็นที่ผู้ใช้อยากปรึกษาเป็นพิเศษ: ${focusTopic.trim()}` : '',
        ``,
        `ขอให้วิเคราะห์เปรียบเทียบจุดร่วมและจุดต่างระหว่างราศีไทยกับราศีสากล เชื่อมโยงเข้ากับหลักจิตวิทยา (Self-Awareness และ Risk Management) และให้แนวทางวางแผนชีวิตที่ลงมือทำได้จริง (Actionable Advice) พร้อมปิดท้ายด้วยข้อความสรุปสำหรับส่งต่อใน LINE`,
      ]
        .filter(Boolean)
        .join('\n');

      setLastAiPrompt(prompt);
      const response = await callGeminiAdvisor({
        apiKey: settings.apiKey,
        model: settings.model,
        proxyUrl: settings.proxyUrl,
        useServerProxy: settings.useServerProxy,
        prompt,
      });

      setAiResult(response);
      onSaveHistory({
        category: 'zodiac',
        isAI: true,
        title: `วิเคราะห์เชิงลึก: ${result.thaiSign.thName} (ไทย) vs ${result.westernSign.thName} (สากล)`,
        subtitle: result.formattedDateTH,
        analysis: response.analysis,
        lineSummary: response.lineSummary,
      });
    } catch (err) {
      setAiError(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ Gemini API');
    } finally {
      setLoadingAI(false);
    }
  };

  const offlineLineSummary = result ? generateZodiacLineSummary(result) : '';

  return (
    <div className="space-y-6">
      {/* Saved Profiles Bar */}
      <div className="lambo-panel p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-[#FFC000]" />
            <span className="text-sm font-medium text-white">โปรไฟล์ดวงที่บันทึกไว้</span>
            <span className="text-xs text-[var(--muted)]">({profiles.length})</span>
          </div>
          {profileSavedNotice && (
            <span className="text-xs text-[var(--mint)]">บันทึกโปรไฟล์เรียบร้อยแล้ว</span>
          )}
        </div>

        {profiles.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {profiles.map((p) => {
              const isSelected = activeProfileId === p.id;
              return (
                <div
                  key={p.id}
                  className={`inline-flex items-center border transition-colors ${
                    isSelected
                      ? 'bg-[var(--spark-soft)] border-[#FFC000] text-[#FFC000]'
                      : 'bg-[var(--sky-0)]/75 border-[var(--line)] text-[var(--ink)] hover:border-[#707070]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectProfile(p)}
                    className="px-3 py-1.5 text-sm cursor-pointer flex items-center gap-2"
                  >
                    <span className="font-medium">{p.name}</span>
                    {p.thaiSignName && (
                      <span className="text-xs text-[var(--muted)]">{p.thaiSignName}</span>
                    )}
                  </button>
                  {onDeleteProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        if (activeProfileId === p.id) setActiveProfileId(null);
                        onDeleteProfile(p.id);
                      }}
                      className="px-2 py-1.5 border-l border-[var(--line)] text-[var(--muted)] hover:text-[var(--coral)] cursor-pointer"
                      aria-label={`ลบโปรไฟล์ ${p.name}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <input
            type="text"
            aria-label="ชื่อโปรไฟล์"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            placeholder="ตั้งชื่อโปรไฟล์เพื่อบันทึกข้อมูลเกิดด้านล่าง เช่น ของฉัน, แฟน, คุณแม่"
            className="lambo-input flex-1 text-sm min-h-[42px] py-2"
          />
          <button
            type="button"
            onClick={handleSaveCurrentProfile}
            className="lambo-btn-ghost px-4 min-h-[42px] text-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <BookmarkPlus className="h-4 w-4 text-spark" />
            <span>บันทึกโปรไฟล์</span>
          </button>
        </div>
      </div>

      {/* Input Panel */}
      <form onSubmit={handleCalculate} className="lambo-panel p-5 sm:p-8 space-y-6">
        <div className="border-b border-[var(--line)] pb-4">
          <p className="text-xs font-semibold text-[#FFC000] mb-1">
            เทียบราศีไทย–สากล
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold text-white flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-[var(--sky-3)] flex items-center justify-center shrink-0">
              <Compass className="h-5 w-5 text-[#FFC000]" />
            </span>
            เช็กราศีและดวงชะตาของคุณ
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-1">
            คำนวณทันทีแบบออฟไลน์ เทียบโหราศาสตร์ไทย (กลางเดือน) กับสากล (19–23 ของเดือน)
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-[var(--muted)] mb-2 flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#FFC000]" /> วันที่
            </label>
            <select
              id={`${uid}-day`}
              value={safeDay}
              onChange={(e) => setDay(Number(e.target.value))}
              className="lambo-input"
            >
              {Array.from({ length: maxDayInMonth }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d} className="bg-[var(--sky-0)]/75 text-white">
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-[var(--muted)] mb-2">เดือนเกิด</label>
            <select
              id={`${uid}-month`}
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="lambo-input"
            >
              {THAI_MONTHS.map((mName, idx) => (
                <option key={mName} value={idx + 1} className="bg-[var(--sky-0)]/75 text-white">
                  {mName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-[var(--muted)] mb-2">ปีเกิด (พ.ศ.)</label>
            <select
              id={`${uid}-year`}
              value={yearAD}
              onChange={(e) => setYearAD(Number(e.target.value))}
              className="lambo-input"
            >
              {years.map((y) => (
                <option key={y} value={y} className="bg-[var(--sky-0)]/75 text-white">
                  {y + 543} ({y})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block text-sm text-[var(--muted)] mb-2 flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[var(--muted)]" /> เวลาเกิด 24 ชม. (ถ้ารู้ ผลจะละเอียดขึ้น)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="ชั่วโมงเกิด (00-23)"
                value={birthTime ? birthTime.split(':')[0] : ''}
                onChange={(e) => {
                  const h = e.target.value;
                  if (!h) {
                    setBirthTime('');
                  } else {
                    const m = birthTime ? birthTime.split(':')[1] || '00' : '00';
                    setBirthTime(`${h}:${m}`);
                  }
                }}
                className="lambo-input"
              >
                <option value="" className="bg-[#0B1030] text-white">
                  ไม่ระบุชั่วโมง
                </option>
                {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map((h) => (
                  <option key={h} value={h} className="bg-[#0B1030] text-white">
                    {h} นาฬิกา
                  </option>
                ))}
              </select>

              <select
                aria-label="นาทีเกิด (00-59)"
                value={birthTime ? birthTime.split(':')[1] || '00' : ''}
                disabled={!birthTime}
                onChange={(e) => {
                  const h = birthTime ? birthTime.split(':')[0] : '00';
                  setBirthTime(`${h}:${e.target.value}`);
                }}
                className="lambo-input disabled:opacity-50"
              >
                <option value="" className="bg-[#0B1030] text-white">
                  นาที
                </option>
                {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map((m) => (
                  <option key={m} value={m} className="bg-[#0B1030] text-white">
                    {m} นาที
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm text-[var(--muted)] mb-2 flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[var(--muted)]" /> จังหวัดที่เกิด (ไม่บังคับ)
            </label>
            <input
              id={`${uid}-province`}
              type="text"
              list="thai-provinces-list"
              value={birthProvince}
              onChange={(e) => setBirthProvince(e.target.value)}
              placeholder="เช่น กรุงเทพมหานคร, เชียงใหม่"
              className="lambo-input"
            />
            <datalist id="thai-provinces-list">
              {THAI_PROVINCES.map((p) => (
                <option key={p.name} value={p.name} />
              ))}
            </datalist>
          </div>
        </div>

        <button
          type="submit"
          className="lambo-btn-gold w-full px-6 py-4 text-lg flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Sun className="h-5 w-5" />
          ดูราศีของฉัน
        </button>
      </form>

      {/* Instant Client-side Comparison Result */}
      {result && (
        <div ref={resultRef} className="space-y-6 scroll-mt-20 sm:scroll-mt-24">
          {/* Summary Strip */}
          <div className="lambo-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="lambo-badge bg-[var(--spark-soft)] border border-[var(--spark-border)] text-[#FFC000]">
                {result.dayOfWeek.name}
              </span>
              <span className="text-base text-ink font-medium">{result.formattedDateTH}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-sm text-[var(--muted)]">เลขรหัสชีวิต</span>
              <span className="px-3 py-1 bg-[var(--sky-0)]/75 border border-[#FFC000] text-[#FFC000] font-semibold text-base">
                {result.lifePathNumber}
              </span>
            </div>
          </div>

          {/* Side-by-Side Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Thai Sidereal Card */}
            <div className="lambo-card anim-pop border-t-2 border-t-[#FFC000] p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#FFD24D]">
                    โหราศาสตร์ไทย (นิรายนะ)
                  </p>
                  <h3 className="text-2xl font-medium text-ink mt-1">
                    {result.thaiSign.thName}
                  </h3>
                  <p className="text-sm text-[var(--muted)] mt-0.5">
                    ช่วงวันที่: {result.thaiSign.thaiRange}
                  </p>
                </div>
                <span className="lambo-badge bg-[var(--sky-0)]/75 border border-[var(--line)] text-[#FFD24D]">
                  {result.thaiSign.element}
                </span>
              </div>

              <div className="bg-[var(--sky-0)]/75 border border-[var(--line)] px-4 py-2.5 text-sm flex items-center justify-between">
                <span className="text-[var(--muted)]">ดาวประจำตัว</span>
                <span className="text-white font-medium">{result.thaiSign.thaiRuler}</span>
              </div>

              <div className="space-y-3 text-base leading-[1.7]">
                <div>
                  <p className="text-xs font-medium text-[#FFD24D] mb-1">จุดเด่นเชิงจิตวิทยา</p>
                  <p className="text-[var(--ink)]">{result.thaiSign.psychology}</p>
                </div>
                <div className="pt-3 border-t border-[var(--line)]">
                  <p className="text-xs font-medium text-[var(--muted)] mb-1">แนวทางพัฒนาตนเอง</p>
                  <p className="text-[var(--muted)]">{result.thaiSign.growthTip}</p>
                </div>
              </div>
            </div>

            {/* Western Tropical Card */}
            <div className="lambo-card border-t-2 border-t-[var(--violet)] p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display-latin text-[11px] text-[var(--violet)] tracking-[0.225px]">
                    WESTERN TROPICAL
                  </p>
                  <h3 className="text-2xl font-medium text-ink mt-1">
                    {result.westernSign.thName} ({result.westernSign.enName})
                  </h3>
                  <p className="text-sm text-[var(--muted)] mt-0.5">
                    ช่วงวันที่: {result.westernSign.westernRange}
                  </p>
                </div>
                <span className="lambo-badge bg-[var(--sky-0)]/75 border border-[var(--line)] text-[var(--violet)]">
                  {result.westernSign.element}
                </span>
              </div>

              <div className="bg-[var(--sky-0)]/75 border border-[var(--line)] px-4 py-2.5 text-sm flex items-center justify-between">
                <span className="text-[var(--muted)]">ดาวประจำตัว</span>
                <span className="text-white font-medium">{result.westernSign.westernRuler}</span>
              </div>

              <div className="space-y-3 text-base leading-[1.7]">
                <div>
                  <p className="text-xs font-medium text-[var(--violet)] mb-1">จุดเด่นเชิงจิตวิทยา</p>
                  <p className="text-[var(--ink)]">{result.westernSign.psychology}</p>
                </div>
                <div className="pt-3 border-t border-[var(--line)]">
                  <p className="text-xs font-medium text-[var(--muted)] mb-1">แนวทางพัฒนาตนเอง</p>
                  <p className="text-[var(--muted)]">{result.westernSign.growthTip}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Comparative Note */}
          <div className="lambo-panel p-5 flex items-start gap-3.5">
            <Scale className="h-5 w-5 text-[#FFC000] shrink-0 mt-1" />
            <div className="text-base text-[var(--ink)] leading-[1.7]">
              <p className="font-medium text-white mb-1">
                {result.isSameSign
                  ? 'ทั้งสองระบบตรงกัน — พลังธาตุชัดเจน'
                  : 'มุมมองเปรียบเทียบ 2 ระบบ (ไทย vs สากล)'}
              </p>
              <p className="text-[var(--muted)]">{result.comparisonNote}</p>
            </div>
          </div>

          {/* Thai Ascendant & 12-House Wheel */}
          {ascendant ? (
            <ThaiZodiacWheel ascendant={ascendant} sunSignId={result.thaiSign.id} />
          ) : (
            <div className="lambo-inset p-4 flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--muted)]">
              <span>
                ต้องการดู <strong className="text-ink">ลัคนาไทยและผังจักรราศี 12 เรือน (SVG)</strong>?
                กรอก <strong className="text-spark">เวลาเกิด</strong> ด้านบนแล้วกดคำนวณอีกครั้ง
              </span>
            </div>
          )}

          {/* Shareable PNG Card Export */}
          <ShareCardButton
            onGenerateDataUrl={() => renderZodiacCardPng(result)}
            fileName={`zodiac-${result.thaiSign.id}-${result.westernSign.id}.png`}
            label="บันทึกการ์ดภาพสรุปผลราศี (PNG)"
          />

          {/* Deep AI Analysis Trigger */}
          <div className="lambo-panel p-5 sm:p-6 space-y-4">
            <div>
              <p className="font-display-latin text-[11px] text-[var(--muted)] tracking-[0.2px]">
                DEEP ADVISORY
              </p>
              <h3 className="text-base sm:text-lg font-medium text-ink flex items-center gap-2 mt-0.5">
                <Sparkles className="h-4 w-4 text-spark" />
                ต่อยอดวิเคราะห์เชิงลึกด้วย Gemini AI
              </h3>
            </div>
            <input
              type="text"
              aria-label="คำถามเพิ่มเติมสำหรับ AI (ไม่บังคับ)"
              value={focusTopic}
              onChange={(e) => setFocusTopic(e.target.value)}
              placeholder="คำถามเพิ่มเติม (ไม่บังคับ) เช่น อยากวางแผนเปลี่ยนงานช่วงครึ่งปีหลัง หรือบริหารการเงิน"
              className="lambo-input"
            />
            <button
              type="button"
              onClick={handleDeepAnalyze}
              disabled={loadingAI}
              className="lambo-btn-ghost w-full px-5 py-3.5 text-base font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              {loadingAI ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  กำลังวิเคราะห์เชิงลึกด้วย {settings.model}...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-spark" />
                  {isAIConfigured(settings)
                    ? `วิเคราะห์เชิงลึกด้วย AI (${settings.model})`
                    : 'ตั้งค่า Gemini API เพื่อวิเคราะห์เชิงลึก'}
                </>
              )}
            </button>

            {aiError && (
              <div className="bg-[#FF8A80]/15 border border-[var(--coral)]/45 p-4 text-sm text-[var(--coral)] flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{aiError}</span>
              </div>
            )}
          </div>

          {/* AI Analysis Output & Follow-up Chat */}
          {aiResult && (
            <>
              <FormattedAnalysis content={aiResult.analysis} model={settings.model} />
              <FollowUpChat
                settings={settings}
                onOpenSettings={onOpenSettings}
                baseContext={lastAiPrompt}
                baseAnalysis={aiResult.analysis}
              />
            </>
          )}

          <Disclaimer />

          {/* LINE Share Box */}
          <LineShareBox
            text={aiResult ? aiResult.lineSummary : offlineLineSummary}
            title={
              aiResult
                ? 'ข้อความสรุปจาก AI สำหรับส่งต่อใน LINE'
                : 'ข้อความสรุปผลเบื้องต้นสำหรับส่งต่อใน LINE'
            }
          />
        </div>
      )}
    </div>
  );
}

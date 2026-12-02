import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Eye,
  Flame,
  Layers,
  RotateCcw,
  Shuffle,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  MAJOR_ARCANA,
  MAJOR_ARCANA_BY_ID,
  TAROT_SPREADS,
  TAROT_TOPICS,
  buildTarotReading,
  calculateTarotBirthAndYearCards,
  createShuffledDeck,
} from '../utils/tarot';
import { ZODIAC_DATA } from '../utils/zodiac';
import { renderTarotCardPng } from '../utils/shareCard';
import { useProfiles } from '../context/ProfilesContext';
import { useAiAdvisor } from '../hooks/useAiAdvisor';
import { AiActionBlock, SignPicker, TermLink, loadSavedSign, saveSign } from './common';
import FormattedAnalysis from './FormattedAnalysis';
import FollowUpChat from './FollowUpChat';
import LineShareBox from './LineShareBox';
import ShareCardButton from './ShareCardButton';

function TarotGeometricEmblem({ cardId, isReversed }) {
  const accent = isReversed ? '#29ABE2' : '#FFC000';
  const shapeIndex = cardId % 4;
  return (
    <svg
      viewBox="0 0 120 120"
      className={`w-16 h-16 sm:w-20 sm:h-20 mx-auto transition-transform duration-300 ${
        isReversed ? 'rotate-180' : ''
      }`}
      aria-hidden="true"
    >
      {/* Outer hexagon frame */}
      <polygon
        points="60,6 107,33 107,87 60,114 13,87 13,33"
        fill="#121212"
        stroke={accent}
        strokeWidth="2.5"
      />
      <polygon
        points="60,16 98,38 98,82 60,104 22,82 22,38"
        fill="none"
        stroke="#333333"
        strokeWidth="1.5"
      />

      {shapeIndex === 0 && (
        <>
          <polygon
            points="60,24 68,52 96,60 68,68 60,96 52,68 24,60 52,52"
            fill={accent}
            fillOpacity="0.18"
            stroke={accent}
            strokeWidth="2"
          />
          <circle cx="60" cy="60" r="6" fill={accent} />
        </>
      )}

      {shapeIndex === 1 && (
        <>
          <polygon
            points="60,25 92,80 28,80"
            fill={accent}
            fillOpacity="0.16"
            stroke={accent}
            strokeWidth="2"
          />
          <polygon
            points="60,95 92,40 28,40"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <circle cx="60" cy="60" r="5" fill={accent} />
        </>
      )}

      {shapeIndex === 2 && (
        <>
          <rect
            x="36"
            y="36"
            width="48"
            height="48"
            transform="rotate(45 60 60)"
            fill={accent}
            fillOpacity="0.16"
            stroke={accent}
            strokeWidth="2"
          />
          <circle cx="60" cy="60" r="14" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.5" />
          <circle cx="60" cy="60" r="4" fill={accent} />
        </>
      )}

      {shapeIndex === 3 && (
        <>
          <circle
            cx="60"
            cy="60"
            r="26"
            fill={accent}
            fillOpacity="0.14"
            stroke={accent}
            strokeWidth="2"
          />
          <line x1="60" y1="22" x2="60" y2="98" stroke={accent} strokeWidth="1.5" />
          <line x1="22" y1="60" x2="98" y2="60" stroke={accent} strokeWidth="1.5" />
          <polygon points="60,46 74,60 60,74 46,60" fill={accent} />
        </>
      )}
    </svg>
  );
}

export default function TarotTab({ settings, onOpenSettings, onSaveHistory, lastZodiacResult }) {
  const { profiles } = useProfiles();
  const [spreadId, setSpreadId] = useState('time');
  const [topicId, setTopicId] = useState('overview');
  const [question, setQuestion] = useState('');
  const [allowReversed, setAllowReversed] = useState(true);
  const [useBirthSign, setUseBirthSign] = useState(true);
  const [signId, setSignId] = useState(() => loadSavedSign() || 'aries');
  const [hasChosenSign, setHasChosenSign] = useState(() => Boolean(loadSavedSign()));
  const [selectedProfileId, setSelectedProfileId] = useState('');

  const [deck, setDeck] = useState(() => createShuffledDeck({ allowReversed: true }));
  const [shuffleCount, setShuffleCount] = useState(0);
  const [isShuffling, setIsShuffling] = useState(false);
  // pickedDeckIndices: array of deck indices chosen by user in order
  const [pickedIndices, setPickedIndices] = useState([]);
  // revealedSlots: boolean map of which slot (0..spread.count-1) has been flipped open
  const [revealedSlots, setRevealedSlots] = useState({});

  const ai = useAiAdvisor({ settings, onOpenSettings });

  useEffect(() => {
    if (!hasChosenSign && lastZodiacResult?.thaiSign?.id) {
      setSignId(lastZodiacResult.thaiSign.id);
    }
  }, [lastZodiacResult, hasChosenSign]);

  // คำนวณไพ่ประจำตัว & ไพ่ประจำปีอัตโนมัติจากโปรไฟล์หรือผลเช็กราศีล่าสุด
  const birthSource = useMemo(() => {
    if (selectedProfileId) {
      const p = profiles.find((x) => x.id === selectedProfileId);
      if (p) return { label: p.name, day: p.day, month: p.month, yearAD: p.yearAD };
    }
    if (lastZodiacResult?.birthDate) {
      return {
        label: 'วันเกิดล่าสุดที่เช็กราศี',
        day: lastZodiacResult.birthDate.day,
        month: lastZodiacResult.birthDate.month,
        yearAD: lastZodiacResult.birthDate.yearAD,
      };
    }
    if (profiles.length > 0) {
      const p = profiles[0];
      return { label: p.name, day: p.day, month: p.month, yearAD: p.yearAD };
    }
    return null;
  }, [selectedProfileId, profiles, lastZodiacResult]);

  const birthYearCards = useMemo(() => {
    if (!birthSource) return null;
    return calculateTarotBirthAndYearCards({
      day: birthSource.day,
      month: birthSource.month,
      yearAD: birthSource.yearAD,
    });
  }, [birthSource]);

  const spread = TAROT_SPREADS[spreadId] || TAROT_SPREADS.time;
  const requiredCount = spread.count;
  const allPicked = pickedIndices.length >= requiredCount;
  const allRevealed =
    allPicked && spread.positions.every((_, idx) => Boolean(revealedSlots[idx]));

  const picks = useMemo(
    () => pickedIndices.slice(0, requiredCount).map((deckIdx) => deck[deckIdx]),
    [pickedIndices, requiredCount, deck]
  );

  const signThName = useBirthSign && ZODIAC_DATA[signId] ? ZODIAC_DATA[signId].thName : '';

  const reading = useMemo(() => {
    if (!allPicked) return null;
    return buildTarotReading({
      spreadId,
      topicId,
      question,
      picks,
      signThName,
    });
  }, [allPicked, spreadId, topicId, question, picks, signThName]);

  const handleShuffleNewDeck = (nextAllowReversed = allowReversed) => {
    setIsShuffling(true);
    setPickedIndices([]);
    setRevealedSlots({});
    ai.reset();
    setDeck(createShuffledDeck({ allowReversed: nextAllowReversed }));
    setShuffleCount((c) => c + 1);
    setTimeout(() => setIsShuffling(false), 260);
  };

  const handleSpreadChange = (nextSpreadId) => {
    if (nextSpreadId === spreadId) return;
    setSpreadId(nextSpreadId);
    setPickedIndices([]);
    setRevealedSlots({});
    ai.reset();
  };

  const handleToggleReversed = () => {
    const next = !allowReversed;
    setAllowReversed(next);
    handleShuffleNewDeck(next);
  };

  const handleChangeSign = (id) => {
    setSignId(id);
    setHasChosenSign(true);
    saveSign(id);
    ai.reset();
  };

  const handlePickCardFromDeck = (deckIdx) => {
    if (pickedIndices.includes(deckIdx)) return;
    if (pickedIndices.length >= requiredCount) return;

    const nextPicked = [...pickedIndices, deckIdx];
    const slotIdx = nextPicked.length - 1;
    setPickedIndices(nextPicked);
    // Auto-reveal the card with flip transition right when picked, or user can toggle
    setTimeout(() => {
      setRevealedSlots((prev) => ({ ...prev, [slotIdx]: true }));
    }, 120);
    ai.reset();
  };

  const handleQuickDrawRemaining = () => {
    const remainingNeeded = requiredCount - pickedIndices.length;
    if (remainingNeeded <= 0) return;

    const availableIndices = deck
      .map((_, i) => i)
      .filter((i) => !pickedIndices.includes(i));

    const chosen = availableIndices.slice(0, remainingNeeded);
    const nextPicked = [...pickedIndices, ...chosen];
    setPickedIndices(nextPicked);

    const nextRevealed = {};
    for (let i = 0; i < requiredCount; i++) {
      nextRevealed[i] = true;
    }
    setRevealedSlots(nextRevealed);
    ai.reset();
  };

  const handleRevealAll = () => {
    const nextRevealed = {};
    for (let i = 0; i < requiredCount; i++) {
      nextRevealed[i] = true;
    }
    setRevealedSlots(nextRevealed);
  };

  const handleSaveOfflineHistory = () => {
    if (!reading) return;
    const cardSummaryTitle = reading.drawnCards
      .map((d) => `${d.card.enName} (${d.orientationShort})`)
      .join(' • ');
    const analysisText = [
      `รูปแบบการวางไพ่: ${reading.spread.label}`,
      `หมวดคำถาม: ${reading.topic.label}${reading.signThName ? ` | ราศีกำเนิด: ${reading.signThName}` : ''}`,
      reading.question ? `คำถาม: ${reading.question}` : '',
      '',
      ...reading.drawnCards.map(
        (d, i) =>
          `ตำแหน่งที่ ${i + 1} [${d.position.title}]: ไพ่ ${d.card.roman}. ${d.card.enName} — ${d.card.thName} (${d.orientationLabel})\n• ความหมายตามหัวข้อ: ${d.topicMeaning}\n• แก่นจิตวิทยา: ${d.coreMeaning}\n• แนวทางปฏิบัติ: ${d.advice}`
      ),
      '',
      `บทสังเคราะห์ภาพรวม:\n${reading.synthesis}`,
    ]
      .filter(Boolean)
      .join('\n');

    onSaveHistory({
      category: 'tarot',
      isAI: false,
      title: `ไพ่ทาโรต์ ${reading.topic.shortLabel}: ${cardSummaryTitle}`,
      subtitle: reading.question || reading.spread.label,
      analysis: analysisText,
      lineSummary: reading.lineSummary,
    });
  };

  const buildAiPrompt = () => {
    if (!reading) return '';
    return [
      `กรุณาวิเคราะห์ผลการเปิดไพ่ทาโรต์ชุด Major Arcana เชิงจิตวิทยาการรับรู้ตนเอง (Self-Awareness) และการวางแผนตัดสินใจอย่างมีเหตุผล`,
      `- รูปแบบการวางไพ่ (Spread): ${reading.spread.label}`,
      `- หมวดหมู่เรื่องที่ถาม: ${reading.topic.label}`,
      reading.question ? `- คำถามของผู้ใช้: "${reading.question}"` : '- คำถามของผู้ใช้: ขอแนวทางภาพรวมและสิ่งที่ควรโฟกัสในขณะนี้',
      reading.signThName
        ? `- บริบทโหราศาสตร์ของผู้ถาม: ราศีกำเนิดแบบไทยคือ ${reading.signThName} (${ZODIAC_DATA[signId].element}, ดาวเจ้าเรือน: ${ZODIAC_DATA[signId].thaiRuler})`
        : '',
      birthYearCards
        ? `- ไพ่ประจำตัว (Birth Card): ${birthYearCards.personalityCard.roman}. ${birthYearCards.personalityCard.enName} (${birthYearCards.personalityCard.thName})${
            birthYearCards.soulCard
              ? ` คู่กับ ${birthYearCards.soulCard.roman}. ${birthYearCards.soulCard.enName}`
              : ''
          } | ไพ่ประจำปี พ.ศ. ${birthYearCards.targetYearBE}: ${birthYearCards.yearCard.roman}. ${birthYearCards.yearCard.enName} (${birthYearCards.yearCard.thName})`
        : '',
      '',
      `ไพ่ที่จับได้ตามลำดับตำแหน่ง:`,
      ...reading.drawnCards.map(
        (d, idx) =>
          `${idx + 1}. ตำแหน่ง "${d.position.title}" (${d.position.role}): ไพ่หมายเลข ${d.card.roman} ${d.card.enName} (${d.card.thName}) — สถานะ: ${d.orientationLabel} | ความเชื่อมโยงโหราศาสตร์: ${d.card.astroLink} | คีย์เวิร์ด: ${d.keywords.join(', ')}`
      ),
      reading.elementalDignity
        ? `- ความสัมพันธ์ธาตุระหว่างไพ่ (Elemental Dignities): ${reading.elementalDignity.statusLabel} — ${reading.elementalDignity.summary}`
        : '',
      '',
      `แนวทางการวิเคราะห์ที่ต้องการ:`,
      `1. เชื่อมโยงความหมายของไพ่แต่ละตำแหน่งเข้ากับคำถาม บริบทราศี และความสัมพันธ์ของธาตุ (Elemental Dignities) อย่างเป็นระบบ`,
      `2. สังเคราะห์ความสัมพันธ์ของไพ่ทั้งหมดเป็นเรื่องราวเดียวกัน (Storyline & Synthesis) ชี้ให้เห็นทั้งโอกาสและจุดบอดทางความคิดที่ควรระวัง`,
      `3. แนะนำแนวทางปฏิบัติจริง (Actionable Advice) 3-5 ข้อที่นำไปลงมือทำได้ทันที พร้อมสรุปท้ายคำตอบสำหรับส่งต่อใน LINE`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleDeepAnalyze = async () => {
    if (!reading) return;
    const prompt = buildAiPrompt();
    const response = await ai.run(prompt);
    if (response) {
      const cardNames = reading.drawnCards
        .map((d) => `${d.card.enName}${d.isReversed ? ' (กลับ)' : ''}`)
        .join(', ');
      onSaveHistory({
        category: 'tarot',
        isAI: true,
        title: `AI ไพ่ทาโรต์ (${reading.topic.shortLabel}) — ${cardNames}`,
        subtitle: reading.question || reading.spread.label,
        analysis: response.analysis,
        lineSummary: response.lineSummary,
      });
    }
  };

  const showAiSummary = ai.aiResult && !ai.aiResult.streaming;

  return (
    <div className="space-y-6">
      {/* Control & Spread Setup Panel */}
      <div className="lambo-panel p-5 sm:p-8 space-y-6">
        <div className="border-b border-[var(--line)] pb-4">
          <p className="text-xs font-semibold text-[#FFC000] mb-1">
            ไพ่ทาโรต์ชุดใหญ่ 22 ใบ (Major Arcana)
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold text-white flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-[var(--sky-3)] flex items-center justify-center shrink-0">
              <Layers className="h-5 w-5 text-[#FFC000]" />
            </span>
            ดูดวงด้วยไพ่ทาโรต์เชิงจิตวิทยา
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-1">
            ตั้งสมาธิเลือกหมวดคำถาม สับไพ่ และหยิบไพ่ด้วยตนเองเพื่อสำรวจมุมมองภายในใจและแนวทางตัดสินใจ
          </p>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-2">
            ศัพท์ที่ควรรู้: <TermLink id="major-arcana">เมเจอร์อาร์คานา</TermLink> •{' '}
            <TermLink id="tarot-spread">การวางไพ่ (สเปรด)</TermLink> •{' '}
            <TermLink id="tarot-orientation">ไพ่หัวตั้ง/หัวกลับ</TermLink> •{' '}
            <TermLink id="elemental-dignities">ความสัมพันธ์ธาตุ</TermLink> •{' '}
            <TermLink id="tarot-birth-card">ไพ่ประจำตัวและประจำปี</TermLink>
          </p>
        </div>

        {/* Auto Birth Card & Personal Year Card Strip (Zero Friction) */}
        {birthYearCards && (
          <div className="bg-[var(--sky-0)]/75 border border-[var(--line)] border-l-2 border-l-[#FFC000] p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-[#FFC000] shrink-0" />
                <span className="text-xs font-medium text-[#FFD24D]">
                  ไพ่ประจำตัว &amp; ไพ่ประจำปี ({birthSource.label})
                </span>
              </div>
              {profiles.length > 1 && (
                <select
                  aria-label="เลือกโปรไฟล์สำหรับไพ่ประจำตัว"
                  value={selectedProfileId}
                  onChange={(e) => setSelectedProfileId(e.target.value)}
                  className="bg-[var(--sky-1)] border border-[var(--line)] text-xs text-white px-2.5 py-1.5"
                >
                  <option value="">เลือกโปรไฟล์อื่น...</option>
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-[var(--sky-0)]/70 border border-[var(--line-soft)] p-3.5 space-y-1">
                <p className="font-display-latin text-[10px] text-[var(--muted)] tracking-[0.2px]">
                  TAROT BIRTH CARD (ไพ่ประจำตัว)
                </p>
                <p className="text-sm sm:text-base font-medium text-white">
                  {birthYearCards.personalityCard.roman}. {birthYearCards.personalityCard.enName} —{' '}
                  <span className="text-[#FFC000]">{birthYearCards.personalityCard.thName}</span>
                </p>
                {birthYearCards.soulCard && (
                  <p className="text-xs text-[var(--muted)]">
                    ไพ่แก่นจิตวิญญาณคู่กัน: {birthYearCards.soulCard.roman}.{' '}
                    {birthYearCards.soulCard.enName} ({birthYearCards.soulCard.thName})
                  </p>
                )}
                <p className="text-xs text-[var(--muted)] leading-[1.6]">
                  {birthYearCards.personalityCard.archetype}
                </p>
              </div>

              <div className="bg-[var(--sky-0)]/70 border border-[var(--line-soft)] p-3.5 space-y-1">
                <p className="font-display-latin text-[10px] text-[var(--muted)] tracking-[0.2px]">
                  PERSONAL YEAR CARD • พ.ศ. {birthYearCards.targetYearBE} (ไพ่ประจำปี)
                </p>
                <p className="text-sm sm:text-base font-medium text-white">
                  {birthYearCards.yearCard.roman}. {birthYearCards.yearCard.enName} —{' '}
                  <span className="text-[var(--violet)]">{birthYearCards.yearCard.thName}</span>
                </p>
                <p className="text-xs text-[var(--muted)] leading-[1.6]">
                  ธีมหลักปีนี้: {birthYearCards.yearCard.upright.core}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Choose Spread */}
        <div className="space-y-2.5">
          <label className="block text-sm font-medium text-[#FFD24D]">
            1. เลือกรูปแบบการวางไพ่ (Tarot Spread)
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {Object.values(TAROT_SPREADS).map((sp) => {
              const active = sp.id === spreadId;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => handleSpreadChange(sp.id)}
                  aria-pressed={active}
                  className={`p-4 text-left border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                    active
                      ? 'bg-[var(--sky-2)] border-[#FFC000] border-t-2 border-t-[#FFC000]'
                      : 'bg-[var(--sky-0)]/70 border-[var(--line)] hover:border-[var(--line)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-display-latin text-[11px] tracking-[0.2px] ${
                          active ? 'text-[#FFC000]' : 'text-[var(--muted)]'
                        }`}
                      >
                        {sp.enLabel}
                      </span>
                      <span className="lambo-badge bg-[var(--sky-0)]/75 border border-[var(--line)] text-[#FFD24D]">
                        {sp.count} ใบ
                      </span>
                    </div>
                    <p className="text-base font-medium text-white mt-1">{sp.label}</p>
                  </div>
                  <p className="text-xs text-[var(--muted)] leading-[1.6]">{sp.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Topic & Question */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-[#FFD24D]">
            2. เลือกประเด็นที่ต้องการปรึกษาและระบุคำถาม
          </label>
          <div className="flex flex-wrap gap-2">
            {TAROT_TOPICS.map((t) => {
              const active = t.id === topicId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTopicId(t.id);
                    ai.reset();
                  }}
                  aria-pressed={active}
                  className={`px-3.5 py-2 text-sm border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--spark-soft)] border-[#FFC000] text-[#FFC000] font-medium'
                      : 'bg-[var(--sky-0)]/70 border-[var(--line)] text-[var(--muted)] hover:border-[var(--line)] hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div>
            <input
              type="text"
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                ai.reset();
              }}
              placeholder="พิมพ์คำถามในใจ (ไม่บังคับ) เช่น โปรเจกต์ที่กำลังจะเริ่มในเดือนนี้ควรระวังจุดไหน..."
              className="lambo-input"
              aria-label="คำถามที่ต้องการถามไพ่"
            />
          </div>
        </div>

        {/* Optional Astro Link & Reversed Switch */}
        <div className="bg-[var(--sky-0)]/70 border border-[var(--line-soft)] p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2.5 text-sm text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={allowReversed}
                onChange={handleToggleReversed}
                className="h-4 w-4 accent-[#FFC000]"
              />
              <span>เปิดโหมดไพ่หัวตั้ง / หัวกลับ (สะท้อนจุดบอดและการบริหารความเสี่ยง)</span>
            </label>

            <label className="inline-flex items-center gap-2.5 text-sm text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={useBirthSign}
                onChange={(e) => {
                  setUseBirthSign(e.target.checked);
                  ai.reset();
                }}
                className="h-4 w-4 accent-[#FFC000]"
              />
              <span>เชื่อมโยงกับราศีกำเนิดของฉันเวลาวิเคราะห์</span>
            </label>
          </div>

          {useBirthSign && (
            <div className="pt-2 border-t border-[var(--line-soft)]">
              <SignPicker
                signId={signId}
                onChange={handleChangeSign}
                note={!hasChosenSign && lastZodiacResult ? 'ใช้จากผลเช็กราศีล่าสุด' : null}
              />
            </div>
          )}
        </div>
      </div>

      {/* Interactive Card Table: Deck Fan & Pick Slots */}
      <div className="lambo-panel p-5 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
          <div>
            <p className="font-display-latin text-xs text-[#FFC000] tracking-[0.225px]">
              INTERACTIVE TAROT TABLE
            </p>
            <h3 className="text-lg sm:text-xl font-medium text-white mt-0.5">
              {allPicked
                ? 'เลือกไพ่ครบแล้ว — กดที่การ์ดด้านล่างเพื่อพลิกดูหน้าไพ่หรืออ่านคำทำนาย'
                : `3. ตั้งสมาธิแล้วคลิกหยิบไพ่ ${requiredCount} ใบจากสำรับด้านล่าง (${pickedIndices.length}/${requiredCount})`}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!allPicked && (
              <button
                type="button"
                onClick={handleQuickDrawRemaining}
                className="lambo-btn-gold px-4 py-2.5 text-xs sm:text-sm min-h-[40px] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>สุ่มหยิบให้ครบ {requiredCount} ใบ</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleShuffleNewDeck()}
              className="lambo-btn-ghost px-4 py-2.5 text-xs sm:text-sm min-h-[40px] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className={`h-4 w-4 ${isShuffling ? 'animate-spin' : ''}`} />
              <span>สับไพ่ใหม่</span>
            </button>
          </div>
        </div>

        {/* Next Position Prompt Indicator */}
        {!allPicked && (
          <div className="bg-[var(--sky-0)]/75 border border-[var(--line)] border-l-2 border-l-[#FFC000] p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#FFD24D] font-medium">
                กำลังเลือกใบที่ {pickedIndices.length + 1} จาก {requiredCount}
              </p>
              <p className="text-base font-medium text-white mt-0.5">
                {spread.positions[pickedIndices.length].title}
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
                {spread.positions[pickedIndices.length].role}
              </p>
            </div>
            <span className="font-display-latin text-xs text-[var(--muted)] shrink-0 hidden sm:inline">
              {spread.positions[pickedIndices.length].code}
            </span>
          </div>
        )}

        {/* 22-Card Spread Fan Grid */}
        <div aria-label="สำรับไพ่ทาโรต์ 22 ใบ" className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--muted)]">
            <span>สำรับ Major Arcana 22 ใบ (คลิกที่ไพ่คว่ำเพื่อหยิบ)</span>
            {shuffleCount > 0 && <span>สับไพ่แล้ว {shuffleCount} ครั้ง</span>}
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-11 gap-2 pt-1">
            {deck.map((deckItem, deckIdx) => {
              const pickOrder = pickedIndices.indexOf(deckIdx);
              const isPicked = pickOrder !== -1;
              const disabled = isPicked || allPicked;

              return (
                <button
                  key={`${shuffleCount}-${deckIdx}-${deckItem.cardId}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => handlePickCardFromDeck(deckIdx)}
                  style={{ animationDelay: `${Math.min(deckIdx * 22, 420)}ms` }}
                  aria-label={`ไพ่ใบที่ ${deckIdx + 1}${
                    isPicked ? ` (เลือกไว้ในตำแหน่งที่ ${pickOrder + 1})` : ''
                  }`}
                  className={`anim-tarot-fan group relative aspect-[2/3] rounded-xl border transition-all duration-200 flex flex-col items-center justify-between p-1.5 select-none ${
                    isPicked
                      ? 'bg-[var(--spark-soft)] border-[#FFC000] -translate-y-1.5'
                      : allPicked
                        ? 'bg-[var(--sky-0)]/70 border-[var(--line-soft)] opacity-40 cursor-not-allowed'
                        : 'bg-[var(--sky-1)] border-[var(--line)] hover:border-[#FFC000] hover:bg-[var(--sky-3)] hover:-translate-y-1.5 cursor-pointer'
                  }`}
                >
                  <span className="font-display-latin text-[10px] text-[var(--muted)] group-hover:text-[#FFD24D]">
                    {String(deckIdx + 1).padStart(2, '0')}
                  </span>

                  {/* Geometric Back Motif */}
                  <div
                    className={`w-5 h-5 border rotate-45 flex items-center justify-center transition-colors ${
                      isPicked
                        ? 'border-[#FFC000] bg-[#FFC000] text-black'
                        : 'border-[var(--line)] group-hover:border-[#FFC000]'
                    }`}
                  >
                    {isPicked ? (
                      <span className="-rotate-45 text-[10px] font-bold">{pickOrder + 1}</span>
                    ) : (
                      <span className="w-1.5 h-1.5 bg-[#FFC000] opacity-70" />
                    )}
                  </div>

                  <span className="text-[10px] text-[var(--muted)]">
                    {isPicked ? `ใบที่ ${pickOrder + 1}` : 'เลือก'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Slots / Flip Cards Display */}
        <div className="pt-4 border-t border-[var(--line)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display-latin text-xs text-[#FFD24D] tracking-[0.2px]">
              SELECTED SPREAD POSITIONS ({pickedIndices.length}/{requiredCount})
            </p>
            {allPicked && !allRevealed && (
              <button
                type="button"
                onClick={handleRevealAll}
                className="text-xs text-[#FFC000] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>เปิดไพ่ทั้งหมด</span>
              </button>
            )}
          </div>

          <div
            className={`grid grid-cols-1 ${
              requiredCount === 3 ? 'md:grid-cols-3' : 'max-w-xl mx-auto'
            } gap-4`}
          >
            {spread.positions.map((pos, slotIdx) => {
              const deckIdx = pickedIndices[slotIdx];
              const hasCard = deckIdx !== undefined;
              const pick = hasCard ? deck[deckIdx] : null;
              const card = pick ? MAJOR_ARCANA_BY_ID[pick.cardId] : null;
              const isRevealed = Boolean(revealedSlots[slotIdx]);

              return (
                <div
                  key={pos.code}
                  style={hasCard && isRevealed ? { animationDelay: `${slotIdx * 120}ms` } : undefined}
                  className={`rounded-[20px] border flex flex-col justify-between transition-colors ${
                    hasCard && isRevealed ? 'anim-pop ' : ''
                  }${
                    hasCard
                      ? isRevealed
                        ? pick.isReversed
                          ? 'bg-[var(--sky-2)] border-[var(--violet)] border-t-2 border-t-[var(--violet)]'
                          : 'bg-[var(--sky-2)] border-[#FFC000] border-t-2 border-t-[#FFC000]'
                        : 'bg-[var(--sky-1)] border-[var(--line)]'
                      : 'bg-[var(--sky-0)]/70 border-[var(--line-soft)] border-dashed'
                  } p-5 min-h-[320px]`}
                >
                  {/* Slot Header */}
                  <div className="border-b border-[var(--line-soft)] pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display-latin text-[11px] text-[var(--muted)] tracking-[0.2px] truncate">
                        {pos.code}
                      </span>
                      {hasCard && isRevealed && (
                        <span
                          className={`lambo-badge whitespace-nowrap shrink-0 ${
                            pick.isReversed
                              ? 'bg-[var(--violet-soft)] text-[var(--violet)] border border-[var(--violet)]/45'
                              : 'bg-[var(--spark-soft)] text-[#FFC000] border border-[var(--spark-border)]'
                          }`}
                        >
                          {pick.isReversed ? 'หัวกลับ (Reversed)' : 'หัวตั้ง (Upright)'}
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-medium text-white mt-1">{pos.title}</h4>
                    <p className="text-xs text-[var(--muted)] mt-0.5">{pos.role}</p>
                  </div>

                  {/* Slot Body */}
                  {!hasCard ? (
                    <div className="py-10 text-center space-y-2">
                      <div className="w-12 h-16 mx-auto border border-[var(--line)] bg-[var(--sky-0)]/75 flex items-center justify-center text-[#494949] font-display-latin text-sm">
                        0{slotIdx + 1}
                      </div>
                      <p className="text-sm text-[var(--muted)]">
                        รอหยิบไพ่ใบที่ {slotIdx + 1} จากสำรับด้านบน
                      </p>
                    </div>
                  ) : !isRevealed ? (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedSlots((prev) => ({ ...prev, [slotIdx]: true }))
                      }
                      className="my-4 py-8 bg-[var(--sky-0)]/75 border border-[#FFC000] hover:bg-[var(--sky-2)] transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer"
                    >
                      <Eye className="h-6 w-6 text-[#FFC000]" />
                      <span className="text-sm font-medium text-white">
                        คลิกเพื่อพลิกเปิดไพ่ใบที่ {slotIdx + 1}
                      </span>
                      <span className="text-xs text-[var(--muted)]">
                        (เลือกจากไพ่ใบที่ {deckIdx + 1} ในสำรับ)
                      </span>
                    </button>
                  ) : (
                    <div className="py-4 space-y-3 text-center">
                      <TarotGeometricEmblem
                        cardId={card.id}
                        isReversed={pick.isReversed}
                      />

                      <div>
                        <p className="font-display-latin text-xs text-[#FFD24D] tracking-[0.25px]">
                          ARCANA {card.roman}
                        </p>
                        <h5 className="text-xl font-semibold text-white mt-0.5">
                          {card.enName}
                        </h5>
                        <p className="text-sm text-[#FFC000] font-medium mt-0.5">
                          {card.thName}
                        </p>
                        <p className="text-xs text-[var(--muted)] mt-1 flex items-center justify-center gap-1">
                          <Compass className="h-3.5 w-3.5 text-[var(--muted)]" />
                          <span>{card.astroLink}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                        {(pick.isReversed ? card.keywordsReversed : card.keywordsUpright).map(
                          (kw) => (
                            <span
                              key={kw}
                              className="px-2 py-0.5 text-xs bg-[var(--sky-0)]/75 border border-[var(--line)] text-[var(--ink)]"
                            >
                              {kw}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {/* Slot Footer */}
                  <div className="pt-3 border-t border-[var(--line-soft)] flex items-center justify-between text-xs text-[var(--muted)]">
                    <span>
                      {hasCard ? `ไพ่หมายเลข ${card.roman} (${card.enName})` : 'ยังไม่ได้เลือก'}
                    </span>
                    {hasCard && isRevealed && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSlots((prev) => ({
                            ...prev,
                            [slotIdx]: !prev[slotIdx],
                          }))
                        }
                        className="text-[var(--muted)] hover:text-white cursor-pointer"
                      >
                        คว่ำไพ่
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Detailed Reading Results (shown once all cards are picked) */}
      {reading && (
        <div className="space-y-6">
          <div className="lambo-card border-t-2 border-t-[#FFC000] p-5 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
              <div>
                <p className="font-display-latin text-xs text-[#FFC000] tracking-[0.225px]">
                  PSYCHOLOGICAL TAROT INTERPRETATION
                </p>
                <h3 className="text-lg sm:text-xl font-medium text-white mt-0.5">
                  คำทำนายหน้าไพ่: {reading.topic.label}
                </h3>
                {reading.question && (
                  <p className="text-sm text-[#FFD24D] mt-1">
                    คำถามของคุณ: “{reading.question}”
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleSaveOfflineHistory}
                className="lambo-btn-ghost px-4 py-2 text-xs sm:text-sm min-h-[40px] inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                <CheckCircle2 className="h-4 w-4 text-[#FFC000]" />
                <span>บันทึกผลไพ่ชุดนี้ลงประวัติ</span>
              </button>
            </div>

            {/* Per-Position Detailed Breakdown */}
            <div className="space-y-4">
              {reading.drawnCards.map((item, idx) => (
                <div
                  key={item.position.code}
                  className="bg-[var(--sky-0)]/75 border border-[var(--line)] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-soft)] pb-3">
                    <div>
                      <span className="font-display-latin text-[11px] text-[#FFC000] tracking-[0.2px]">
                        POSITION 0{idx + 1} • {item.position.title}
                      </span>
                      <h4 className="text-base sm:text-lg font-medium text-white mt-0.5">
                        ไพ่ {item.card.roman}. {item.card.enName} — {item.card.thName}
                      </h4>
                    </div>
                    <span
                      className={`lambo-badge ${
                        item.isReversed
                          ? 'bg-[var(--violet-soft)] text-[var(--violet)] border border-[var(--violet)]/45'
                          : 'bg-[var(--spark-soft)] text-[#FFC000] border border-[var(--spark-border)]'
                      }`}
                    >
                      {item.orientationLabel}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--muted)]">
                    แก่นสัญลักษณ์ (Archetype): {item.card.archetype} • โหราศาสตร์: {item.card.astroLink}
                  </p>

                  <div className="space-y-2 text-sm sm:text-base leading-[1.7]">
                    <p className="text-[var(--ink)]">
                      <span className="text-[#FFD24D] font-medium">คำทำนายเฉพาะด้าน: </span>
                      {item.topicMeaning}
                    </p>
                    <p className="text-[var(--muted)] text-sm">
                      <span className="text-white font-medium">ความหมายพื้นฐาน: </span>
                      {item.coreMeaning}
                    </p>
                  </div>

                  <div className="bg-[var(--sky-1)] border-l-2 border-l-[#FFC000] px-4 py-2.5 text-sm text-[var(--ink)]">
                    <span className="text-[#FFC000] font-medium">แนวทางลงมือทำ: </span>
                    {item.advice}
                  </div>
                </div>
              ))}
            </div>

            {/* Elemental Dignities Panel (Auto-calculated) */}
            {reading.elementalDignity && (
              <div className="bg-[var(--sky-0)]/75 border border-[var(--line)] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-[#FFC000] shrink-0" />
                    <div>
                      <p className="font-display-latin text-[10px] text-[var(--muted)] tracking-[0.2px]">
                        ELEMENTAL DIGNITIES (ความสัมพันธ์ธาตุระหว่างไพ่)
                      </p>
                      <h4 className="text-sm sm:text-base font-medium text-white">
                        {reading.elementalDignity.statusLabel}
                      </h4>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {reading.elementalDignity.elements.map((el, i) => (
                      <span
                        key={`${el.cardName}-${i}`}
                        className="px-2 py-0.5 text-xs bg-[var(--sky-1)] border border-[var(--line)] text-[#FFD24D]"
                      >
                        ใบที่ {i + 1}: {el.thName}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-sm text-[var(--ink)] leading-[1.7]">
                  {reading.elementalDignity.summary}
                </p>

                {reading.elementalDignity.mode === 'triad' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                    <div className="bg-[var(--sky-0)]/70 border border-[var(--line-soft)] px-3 py-2 text-[var(--muted)]">
                      ซ้าย → กลาง ({reading.elementalDignity.leftRelation.from} →{' '}
                      {reading.elementalDignity.leftRelation.to}):{' '}
                      <span className="text-white font-medium">
                        {reading.elementalDignity.leftRelation.label}
                      </span>
                    </div>
                    <div className="bg-[var(--sky-0)]/70 border border-[var(--line-soft)] px-3 py-2 text-[var(--muted)]">
                      ขวา → กลาง ({reading.elementalDignity.rightRelation.from} →{' '}
                      {reading.elementalDignity.rightRelation.to}):{' '}
                      <span className="text-white font-medium">
                        {reading.elementalDignity.rightRelation.label}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Synthesis & Actionable Checklist */}
            <div className="bg-[var(--sky-1)] border border-[var(--line)] p-5 space-y-4">
              <div>
                <p className="font-display-latin text-[11px] text-[#FFC000] tracking-[0.2px]">
                  SPREAD SYNTHESIS &amp; ACTION PLAN
                </p>
                <h4 className="text-base sm:text-lg font-medium text-white mt-0.5">
                  สรุปเชื่อมโยงหน้าไพ่และแนวทางปฏิบัติ
                </h4>
              </div>
              <p className="text-sm sm:text-base text-[var(--ink)] leading-[1.7]">
                {reading.synthesis}
              </p>
              <div className="space-y-1.5 pt-1">
                {reading.actionChecklist.map((step) => (
                  <p key={step} className="text-sm text-[var(--muted)] leading-[1.6]">
                    {step}
                  </p>
                ))}
              </div>
            </div>

            {/* Save PNG Share Card */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <ShareCardButton
                  onGenerateDataUrl={() => renderTarotCardPng(reading)}
                  fileName={`tarot-${reading.spread.id}-${Date.now()}.png`}
                  label="บันทึกการ์ดภาพผลไพ่ทาโรต์ (PNG)"
                />
              </div>
              <button
                type="button"
                onClick={() => handleShuffleNewDeck()}
                className="lambo-btn-ghost px-5 py-3.5 text-sm sm:text-base font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>สับไพ่และเปิดใหม่</span>
              </button>
            </div>
          </div>

          {/* Deep AI Analysis Block */}
          <AiActionBlock
            settings={settings}
            loadingAI={ai.loadingAI}
            aiError={ai.aiError}
            onRun={handleDeepAnalyze}
            onStop={ai.stop}
            runLabel="ให้ AI วิเคราะห์เชื่อมโยงหน้าไพ่กับคำถามและราศีเชิงลึก"
            loadingLabel="กำลังวิเคราะห์หน้าไพ่ทาโรต์ด้วย"
          />

          {ai.aiResult && (
            <FormattedAnalysis content={ai.aiResult.analysis} model={settings.model} />
          )}

          {showAiSummary && (
            <FollowUpChat
              settings={settings}
              onOpenSettings={onOpenSettings}
              baseContext={buildAiPrompt()}
              baseAnalysis={ai.aiResult.analysis}
              suggestions={[
                'จากหน้าไพ่ชุดนี้ หากต้องตัดสินใจภายในเดือนนี้ควรเลือกแนวทางไหน',
                'ไพ่ใบไหนคือจุดบอดที่ฉันมักมองข้าม และควรแก้อย่างไร',
                'ช่วยสรุปแนวทางปฏิบัติ 3 ขั้นตอนตามลำดับไพ่ที่ได้',
              ]}
            />
          )}

          <LineShareBox
            text={showAiSummary ? ai.aiResult.lineSummary : reading.lineSummary}
            title={
              showAiSummary
                ? 'ข้อความสรุปผลไพ่ทาโรต์จาก AI สำหรับส่งต่อใน LINE'
                : 'ข้อความสรุปผลไพ่ทาโรต์สำหรับส่งต่อใน LINE'
            }
          />
        </div>
      )}

      {/* Major Arcana Quick Reference Accordion */}
      <details className="lambo-panel p-5 sm:p-6 group">
        <summary className="cursor-pointer list-none flex items-center justify-between gap-3">
          <div>
            <p className="font-display-latin text-[11px] text-[var(--muted)] tracking-[0.2px]">
              MAJOR ARCANA REFERENCE
            </p>
            <h3 className="text-base font-medium text-white mt-0.5">
              ดูความหมายไพ่ทาโรต์ชุดใหญ่ทั้ง 22 ใบ (0 The Fool – XXI The World)
            </h3>
          </div>
          <span className="text-xs text-[#FFC000] group-open:rotate-180 transition-transform">
            ▼
          </span>
        </summary>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-[var(--line)]">
          {MAJOR_ARCANA.map((c) => (
            <div key={c.id} className="bg-[var(--sky-0)]/75 border border-[var(--line-soft)] p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display-latin text-xs text-[#FFC000]">
                  {c.roman} • {c.enName}
                </span>
                <span className="text-[11px] text-[var(--muted)]">{c.astroLink}</span>
              </div>
              <p className="text-sm font-medium text-white">{c.thName}</p>
              <p className="text-xs text-[var(--muted)] leading-[1.6]">{c.archetype}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

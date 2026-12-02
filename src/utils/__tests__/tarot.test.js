import { describe, expect, it } from 'vitest';
import {
  MAJOR_ARCANA,
  MAJOR_ARCANA_BY_ID,
  TAROT_SPREADS,
  analyzeElementalDignities,
  buildTarotReading,
  calculateTarotBirthAndYearCards,
  createShuffledDeck,
  getCardTopicMeaning,
} from '../tarot';

describe('MAJOR_ARCANA dataset', () => {
  it('contains all 22 Major Arcana cards (0..21) with complete fields', () => {
    expect(MAJOR_ARCANA).toHaveLength(22);
    MAJOR_ARCANA.forEach((card, index) => {
      expect(card.id).toBe(index);
      expect(card.roman).toBeTruthy();
      expect(card.enName).toBeTruthy();
      expect(card.thName).toBeTruthy();
      expect(card.keywordsUpright.length).toBeGreaterThanOrEqual(3);
      expect(card.keywordsReversed.length).toBeGreaterThanOrEqual(3);
      expect(card.upright.core).toBeTruthy();
      expect(card.upright.work).toBeTruthy();
      expect(card.upright.finance).toBeTruthy();
      expect(card.upright.love).toBeTruthy();
      expect(card.upright.advice).toBeTruthy();
      expect(card.reversed.core).toBeTruthy();
      expect(card.reversed.work).toBeTruthy();
      expect(card.reversed.finance).toBeTruthy();
      expect(card.reversed.love).toBeTruthy();
      expect(card.reversed.advice).toBeTruthy();
    });
  });
});

describe('createShuffledDeck', () => {
  it('returns 22 unique cards', () => {
    const deck = createShuffledDeck({ allowReversed: true });
    expect(deck).toHaveLength(22);
    const ids = new Set(deck.map((d) => d.cardId));
    expect(ids.size).toBe(22);
  });

  it('forces all cards upright when allowReversed is false', () => {
    const deck = createShuffledDeck({ allowReversed: false });
    expect(deck.every((d) => d.isReversed === false)).toBe(true);
  });
});

describe('buildTarotReading', () => {
  it('returns null when picks are fewer than spread count', () => {
    expect(
      buildTarotReading({
        spreadId: 'time',
        topicId: 'work',
        picks: [{ cardId: 0, isReversed: false }],
      })
    ).toBeNull();
  });

  it('builds a 3-card timeline reading with plain-text LINE summary', () => {
    const reading = buildTarotReading({
      spreadId: 'time',
      topicId: 'work',
      question: 'ควรเปลี่ยนงานในไตรมาสนี้ไหม',
      signThName: 'ราศีเมษ',
      picks: [
        { cardId: 1, isReversed: false },
        { cardId: 10, isReversed: true },
        { cardId: 19, isReversed: false },
      ],
    });

    expect(reading).not.toBeNull();
    expect(reading.spread.id).toBe(TAROT_SPREADS.time.id);
    expect(reading.drawnCards).toHaveLength(3);
    expect(reading.drawnCards[0].card.enName).toBe('The Magician');
    expect(reading.drawnCards[1].isReversed).toBe(true);
    expect(reading.drawnCards[2].card.enName).toBe('The Sun');
    expect(reading.actionChecklist).toHaveLength(3);
    expect(reading.lineSummary).toContain('ผลเปิดไพ่ทาโรต์');
    expect(reading.lineSummary).toContain('ควรเปลี่ยนงานในไตรมาสนี้ไหม');
    expect(reading.lineSummary).not.toMatch(/[*#_`]|\p{Extended_Pictographic}/u);
  });

  it('selects topic-specific meanings properly', () => {
    const empress = MAJOR_ARCANA_BY_ID[3];
    expect(getCardTopicMeaning(empress, false, 'finance')).toBe(empress.upright.finance);
    expect(getCardTopicMeaning(empress, true, 'love')).toBe(empress.reversed.love);
  });
});

describe('analyzeElementalDignities', () => {
  it('identifies well-dignified friendly triad (Air - Fire - Air)', () => {
    const reading = buildTarotReading({
      spreadId: 'time',
      topicId: 'overview',
      picks: [
        { cardId: 1, isReversed: false }, // Magician (Air)
        { cardId: 19, isReversed: false }, // Sun (Fire)
        { cardId: 17, isReversed: false }, // Star (Air)
      ],
    });
    expect(reading.elementalDignity.mode).toBe('triad');
    expect(reading.elementalDignity.status).toBe('strong');
    expect(reading.elementalDignity.leftRelation.type).toBe('friendly');
    expect(reading.elementalDignity.rightRelation.type).toBe('friendly');
  });

  it('identifies opposing tension triad (Water - Fire - Water)', () => {
    const res = analyzeElementalDignities([
      { card: MAJOR_ARCANA_BY_ID[2], position: { title: 'อดีต' } }, // High Priestess (Water)
      { card: MAJOR_ARCANA_BY_ID[4], position: { title: 'ปัจจุบัน' } }, // Emperor (Fire)
      { card: MAJOR_ARCANA_BY_ID[18], position: { title: 'อนาคต' } }, // Moon (Water)
    ]);
    expect(res.status).toBe('tension');
    expect(res.leftRelation.type).toBe('opposing');
    expect(res.rightRelation.type).toBe('opposing');
  });
});

describe('calculateTarotBirthAndYearCards', () => {
  it('computes Personality, Soul, and Personal Year cards accurately', () => {
    // 15 + 4 + 1995 = 2014 -> 2+0+1+4 = 7 (The Chariot)
    // Personal year 2026: 15 + 4 + 2026 = 2045 -> 2+0+4+5 = 11 (Justice)
    const result = calculateTarotBirthAndYearCards({
      day: 15,
      month: 4,
      yearAD: 1995,
      targetYearAD: 2026,
    });
    expect(result).not.toBeNull();
    expect(result.personalityCard.id).toBe(7);
    expect(result.soulCard).toBeNull();
    expect(result.yearCard.id).toBe(11);
    expect(result.targetYearBE).toBe(2569);
  });

  it('pairs two-digit birth card with its soul card', () => {
    // 10 + 10 + 1999 = 2019 -> 2+0+1+9 = 12 (The Hanged Man) -> Soul 1+2 = 3 (The Empress)
    const result = calculateTarotBirthAndYearCards({
      day: 10,
      month: 10,
      yearAD: 1999,
      targetYearAD: 2026,
    });
    expect(result.personalityCard.id).toBe(12);
    expect(result.soulCard.id).toBe(3);
  });
});

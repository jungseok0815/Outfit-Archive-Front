import { generatePeriodKeys, getCurrentPeriodKey, getPeriodKey } from './salesPeriod';

const now = new Date(2026, 11, 30, 15, 0); // 2026-12-30(수) 오후 3시

test('일별: 최근 30일만 포함하고 작년 같은 날짜는 섞이지 않는다', () => {
    expect(getPeriodKey('2026-12-30', 'daily', now)).toBe('12/30');
    expect(getPeriodKey('2026-12-01', 'daily', now)).toBe('12/01');
    expect(getPeriodKey('2026-11-30', 'daily', now)).toBeNull();
    expect(getPeriodKey('2025-12-30', 'daily', now)).toBeNull();
    expect(generatePeriodKeys('daily', now)).toHaveLength(30);
});

test('주별: 일요일부터 토요일까지 같은 주', () => {
    const week = getPeriodKey('2026-12-20', 'weekly', now); // 일요일
    expect(getPeriodKey('2026-12-26', 'weekly', now)).toBe(week); // 토요일
    expect(getPeriodKey('2026-12-27', 'weekly', now)).not.toBe(week);
    // 토요일 오후에 봐도 같은 주
    expect(getCurrentPeriodKey('weekly', new Date(2026, 11, 26, 15, 0))).toBe(week);
});

test('주별: 연초의 짧은 주도 차트에 나온다', () => {
    const keys = generatePeriodKeys('weekly', new Date(2027, 0, 6));
    expect(keys).toHaveLength(7);
    expect(keys).toContain(getPeriodKey('2027-01-01', 'weekly'));
});

test('모든 기간에서 오늘 매출이 차트에 포함된다', () => {
    ['daily', 'weekly', 'monthly', 'yearly'].forEach(period => {
        const keys = generatePeriodKeys(period, now);
        expect(keys).toContain(getPeriodKey('2026-12-30', period, now));
        expect(keys).toContain(getCurrentPeriodKey(period, now));
    });
});

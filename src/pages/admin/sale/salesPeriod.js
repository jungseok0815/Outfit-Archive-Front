// 매출 화면의 기간 계산 (차트 막대 하나 = 기간 키 하나)

const DAY_MS = 86400000;
const DAILY_RANGE = 30; // 일별 차트에 표시하는 날짜 수
const WEEKLY_RANGE = 7; // 주별 차트에 표시하는 주 수

const pad = (n) => String(n).padStart(2, '0');
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (from, to) => Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS);
const daysAgo = (now, days) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);

// Date → 기간 키 (주는 일요일에 시작하고, 1월 1일이 있는 주가 1주)
const toPeriodKey = (d, period) => {
    const y = d.getFullYear();
    if (period === 'daily') return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
    if (period === 'weekly') {
        const startOfYear = new Date(y, 0, 1);
        const week = Math.floor((daysBetween(startOfYear, d) + startOfYear.getDay()) / 7) + 1;
        return `${y}-${week}주`;
    }
    if (period === 'monthly') return `${y}.${pad(d.getMonth() + 1)}`;
    return String(y);
};

// 현재 시점의 기간 키
export const getCurrentPeriodKey = (period, now = new Date()) => toPeriodKey(now, period);

// 'YYYY-MM-DD' → 기간 키
// 일별 키에는 연도가 없으므로, 작년 같은 날짜가 섞이지 않게 표시 범위 밖이면 null
export const getPeriodKey = (dateStr, period, now = new Date()) => {
    if (!dateStr) return null;
    const d = new Date(`${dateStr}T00:00:00`);
    if (period === 'daily' && daysBetween(d, now) >= DAILY_RANGE) return null;
    return toPeriodKey(d, period);
};

// 기간별 전체 키 목록 생성 (데이터 없는 구간도 표시)
export const generatePeriodKeys = (period, now = new Date()) => {
    const y = now.getFullYear();
    if (period === 'monthly') return Array.from({ length: 12 }, (_, i) => `${y}.${pad(i + 1)}`);
    if (period === 'yearly') return Array.from({ length: 6 }, (_, i) => String(y - 5 + i));

    const range = period === 'weekly' ? WEEKLY_RANGE : DAILY_RANGE;
    const days = period === 'weekly' ? range * 7 : range;
    // 하루씩 훑어야 연말·연초의 짧은 주도 빠지지 않는다
    const keys = new Set();
    for (let i = days - 1; i >= 0; i--) keys.add(toPeriodKey(daysAgo(now, i), period));
    return [...keys].slice(-range);
};

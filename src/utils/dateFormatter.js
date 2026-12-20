export function campusDate(daysAgo = 0) {
  const date = new Date(Date.now() - daysAgo * 86400000);
  return date.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
}

// 날짜 표시 유틸
// 분실물은 "얼마나 됐는지"가 중요하므로 상대 시간 + 한국식 날짜를 함께 보여줍니다.
// 예) "3일 전 · 12월 17일", "어제 · 12월 19일", "1년 전 · 2025년 8월 7일"

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

// 'YYYY-MM-DD'는 UTC 자정으로 해석되면 시간대에 따라 하루가 밀리므로 현지 날짜로 읽습니다.
const parseDate = (value) => {
  if (!value) return null;
  if (typeof value === 'string' && DATE_ONLY.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return { date: new Date(y, m - 1, d), dateOnly: true };
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : { date, dateOnly: false };
};

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

// "12월 17일" (올해가 아니면 "2025년 12월 17일")
export const formatDate = (value) => {
  const parsed = parseDate(value);
  if (!parsed) return '날짜 없음';
  const { date } = parsed;
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return `${sameYear ? '' : `${date.getFullYear()}년 `}${date.getMonth() + 1}월 ${date.getDate()}일`;
};

// "방금 전", "5분 전", "3시간 전", "어제", "3일 전", "2주 전", "4개월 전", "1년 전"
export const formatTimeAgo = (value) => {
  const parsed = parseDate(value);
  if (!parsed) return '최근';
  const { date, dateOnly } = parsed;
  const now = new Date();

  if (!dateOnly) {
    const seconds = Math.floor((now - date) / 1000);
    if (seconds < 60) return '방금 전';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}분 전`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}시간 전`;
  }

  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);
  if (days <= 0) return '오늘';
  if (days === 1) return '어제';
  if (days < 7) return `${days}일 전`;
  if (days < 30) return `${Math.floor(days / 7)}주 전`;
  if (days < 365) return `${Math.floor(days / 30)}개월 전`;
  return `${Math.floor(days / 365)}년 전`;
};

// "3일 전 · 12월 17일"
export const formatWhen = (value) => {
  if (!parseDate(value)) return '날짜 없음';
  return `${formatTimeAgo(value)} · ${formatDate(value)}`;
};

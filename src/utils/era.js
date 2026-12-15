export function formatGregorianDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return {
    dateStr: `${y}-${m}-${d}`,
    timeStr: `${hh}:${mm}`,
    fullStr: `${y}年${m}月${d}日 ${hh}:${mm}`,
  };
}

/**
 * Compute imperial era year from foundingDate (YYYY-MM-DD).
 * If foundingDate is empty or invalid, returns provisional era label.
 */
export function formatImperialEra(foundingDate, eraName = '帝國紀元') {
  if (!foundingDate) {
    return `${eraName}・暫定元年`;
  }
  const base = new Date(foundingDate);
  if (Number.isNaN(base.getTime())) {
    return `${eraName}・暫定紀年`;
  }
  const now = new Date();
  let yearNum = now.getFullYear() - base.getFullYear() + 1;

  // Before anniversary in the current year
  const beforeAnniversary =
    now.getMonth() < base.getMonth() ||
    (now.getMonth() === base.getMonth() && now.getDate() < base.getDate());
  if (beforeAnniversary && yearNum > 1) {
    yearNum -= 1;
  }

  if (yearNum <= 0) {
    return `${eraName}・開國前 ${Math.abs(yearNum) + 1} 年`;
  }
  if (yearNum === 1) {
    return `${eraName} 元年`;
  }
  return `${eraName} 第 ${yearNum} 年`;
}

export function formatTimeAgo(timestamp) {
  if (!timestamp) return '';
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return '剛剛';
  if (mins < 60) return `${mins} 分鐘前`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} 小時前`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} 天前`;
  return new Date(timestamp).toLocaleDateString('zh-TW');
}

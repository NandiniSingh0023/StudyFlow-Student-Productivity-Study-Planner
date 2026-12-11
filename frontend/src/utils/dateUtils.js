export function toLocalIsoDate(dateInput) {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(dateInput, days) {
  const result = new Date(dateInput);
  result.setDate(result.getDate() + days);
  return result;
}

export function getStartOfWeek(referenceDate = new Date()) {
  const date = new Date(referenceDate);
  date.setHours(12, 0, 0, 0);
  const day = date.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diffToMonday);
  return date;
}

export function getWeekDays(referenceDate = new Date()) {
  const monday = getStartOfWeek(referenceDate);
  const todayIso = toLocalIsoDate(new Date());

  return Array.from({ length: 7 }, (_, index) => {
    const current = addDays(monday, index);
    const isoDate = toLocalIsoDate(current);
    return {
      isoDate,
      dateObj: current,
      dayShort: current.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber: current.getDate(),
      monthShort: current.toLocaleDateString('en-US', { month: 'short' }),
      isToday: isoDate === todayIso,
    };
  });
}

export function formatWeekRangeLabel(weekDays = []) {
  if (weekDays.length === 0) return '';
  const first = weekDays[0].dateObj;
  const last = weekDays[weekDays.length - 1].dateObj;
  const firstLabel = first.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const lastLabel = last.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return `${firstLabel} – ${lastLabel}`;
}

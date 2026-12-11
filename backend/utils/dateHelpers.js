export function toLocalDateKey(dateInput) {
  const date = new Date(dateInput);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDayBounds(dateInput = new Date()) {
  const start = new Date(dateInput);
  start.setHours(0, 0, 0, 0);
  const end = new Date(dateInput);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function buildDailyBuckets(daysCount, referenceDate = new Date()) {
  const buckets = [];
  for (let offset = daysCount - 1; offset >= 0; offset -= 1) {
    const date = new Date(referenceDate);
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - offset);
    buckets.push({
      date: toLocalDateKey(date),
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      completedTasks: 0,
      studyHours: 0,
    });
  }
  return buckets;
}

export function calculateSessionHours(startTime = '00:00', endTime = '00:00') {
  if (typeof startTime !== 'string' || typeof endTime !== 'string') return 0;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 0;
  const diffMinutes = (eh * 60 + em) - (sh * 60 + sm);
  return diffMinutes > 0 ? Number((diffMinutes / 60).toFixed(2)) : 0;
}

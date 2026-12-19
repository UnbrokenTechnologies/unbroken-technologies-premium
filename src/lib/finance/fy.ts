export function getIndianFinancialYearCode(date: Date = new Date()): string {
  const istDate = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const year = istDate.getFullYear();
  const month = istDate.getMonth() + 1; // 1-12
  const startYr = month >= 4 ? year : year - 1;
  const endYr = startYr + 1;
  return `${String(startYr % 100).padStart(2, '0')}-${String(endYr % 100).padStart(2, '0')}`;
}

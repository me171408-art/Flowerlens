export function calcHealthScore(lastWateredDate: string | undefined): number {
  if (!lastWateredDate) return 15;
  const days = Math.floor((Date.now() - new Date(lastWateredDate).getTime()) / 86400000);
  if (days === 0) return 100;
  if (days === 1) return 85;
  if (days === 2) return 70;
  if (days === 3) return 50;
  if (days === 4) return 35;
  if (days === 5) return 20;
  return Math.max(0, 10 - days);
}

export function healthColor(score: number): string {
  if (score >= 75) return '#1D9E75';
  if (score >= 45) return '#BA7517';
  return '#E24B4A';
}

export function healthLabel(score: number, lang: string): string {
  const tr = score >= 75 ? 'Sağlıklı' : score >= 45 ? 'Dikkat' : 'Kritik';
  const en = score >= 75 ? 'Healthy' : score >= 45 ? 'Needs Care' : 'Critical';
  return lang === 'tr' ? tr : en;
}

export const BS_MONTHS = [
  'Baisakh','Jestha','Ashadh','Shrawan',
  'Bhadra','Ashwin','Kartik','Mangsir',
  'Poush','Magh','Falgun','Chaitra'
];

export const BS_DATA: Record<number, number[]> = {
  2075:[31,31,32,32,31,30,30,29,30,29,30,30],
  2076:[31,32,31,32,31,30,30,30,29,30,29,31],
  2077:[31,31,31,32,31,31,30,29,30,29,30,30],
  2078:[31,31,32,31,31,31,30,29,30,29,30,30],
  2079:[31,32,31,32,31,30,30,30,29,30,29,31],
  2080:[31,32,31,32,31,30,30,30,29,30,29,31],
  2081:[31,31,32,31,31,31,30,29,30,29,30,30],
  2082:[31,32,31,32,31,30,30,30,29,30,29,31],
  2083:[31,31,32,31,31,30,30,30,29,30,29,31],
  2084:[31,31,32,31,31,31,30,29,30,29,30,30],
  2085:[31,32,31,32,31,30,30,30,29,30,29,31],
  2086:[31,31,32,31,31,30,30,30,29,30,29,30],
  2087:[31,32,31,32,31,30,30,30,29,30,29,31],
  2088:[30,32,31,32,31,30,30,30,29,30,29,31],
  2089:[31,31,32,31,31,31,30,29,30,29,30,30],
  2090:[31,32,31,32,31,30,30,30,29,30,29,31],
};

const AD_REF = new Date(2024, 3, 13);
const BS_REF = { year: 2081, month: 1, day: 1 };

export function adToBS(adDate: Date): { year: number; month: number; day: number } {
  const msPerDay = 86400000;
  let diff = Math.round((adDate.getTime() - AD_REF.getTime()) / msPerDay);
  let y = BS_REF.year, m = BS_REF.month - 1, d = BS_REF.day - 1;
  if (diff >= 0) {
    d += diff;
    while (true) {
      const mDays = (BS_DATA[y] || BS_DATA[2083])[m];
      if (d < mDays) break;
      d -= mDays; m++;
      if (m === 12) { m = 0; y++; }
    }
  } else {
    diff = -diff;
    while (diff > 0) {
      if (d >= diff) { d -= diff; diff = 0; }
      else {
        diff -= (d + 1); m--;
        if (m < 0) { m = 11; y--; }
        d = (BS_DATA[y] || BS_DATA[2081])[m] - 1;
      }
    }
  }
  return { year: y, month: m + 1, day: d + 1 };
}

export function getDaysInMonth(year: number, month: number): number {
  return (BS_DATA[year] || BS_DATA[2083])[month - 1];
}

export function bsDateString(year: number, month: number, day: number): string {
  return `${day} ${BS_MONTHS[month - 1]} ${year} BS`;
}

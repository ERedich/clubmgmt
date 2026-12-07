export function ageOn(birthDate: Date, on: Date = new Date()): number {
  let age = on.getFullYear() - birthDate.getFullYear();
  const m = on.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && on.getDate() < birthDate.getDate())) age--;
  return age;
}

export function isMinor(birthDate: Date, on: Date = new Date()): boolean {
  return ageOn(birthDate, on) < 18;
}

export function canHaveOwnAccount(birthDate: Date, minorAccountAge: number, on: Date = new Date()): boolean {
  return ageOn(birthDate, on) >= minorAccountAge;
}

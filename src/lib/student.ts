type DateParts = { year: number; month: number; day: number };

const dateParts = (value: string): DateParts | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() + 1 !== month || parsed.getUTCDate() !== day) {
    return null;
  }
  return { year, month, day };
};

export const calculateAge = (birthDate: string, today: Date): number | null => {
  const parts = dateParts(birthDate);
  if (!parts) return null;

  let age = today.getFullYear() - parts.year;
  if (today.getMonth() + 1 < parts.month || (today.getMonth() + 1 === parts.month && today.getDate() < parts.day)) {
    age -= 1;
  }
  return age >= 0 ? age : null;
};

export const formatBirthDate = (birthDate: string): string => {
  const parts = dateParts(birthDate);
  if (!parts) return "Date not set";
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric" })
    .format(new Date(parts.year, parts.month - 1, parts.day));
};
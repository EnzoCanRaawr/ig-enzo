import { useEffect, useState } from "react";
import { BookOpen, CalendarDays, GraduationCap, School, Sparkles } from "lucide-react";

type StudentSnapshotProps = {
  birthDate: string;
  schoolName?: string | null;
  schoolLevel?: string | null;
  schoolProgram?: string | null;
  graduationYear?: string | null;
};

const dateParts = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, year, month, day] = match;
  return { year: Number(year), month: Number(month), day: Number(day) };
};

export const calculateAge = (birthDate: string, today: Date) => {
  const parts = dateParts(birthDate);
  if (!parts) return null;

  let age = today.getFullYear() - parts.year;
  if (today.getMonth() + 1 < parts.month || (today.getMonth() + 1 === parts.month && today.getDate() < parts.day)) {
    age -= 1;
  }
  return age >= 0 ? age : null;
};

const formatBirthDate = (birthDate: string) => {
  const parts = dateParts(birthDate);
  if (!parts) return "Date not set";
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric" })
    .format(new Date(parts.year, parts.month - 1, parts.day));
};

const StudentSnapshot = ({
  birthDate,
  schoolName,
  schoolLevel,
  schoolProgram,
  graduationYear,
}: StudentSnapshotProps) => {
  const [today, setToday] = useState(() => new Date());
  const age = calculateAge(birthDate, today);

  useEffect(() => {
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    const timer = window.setTimeout(() => setToday(new Date()), nextMidnight.getTime() - now.getTime());
    return () => window.clearTimeout(timer);
  }, [today]);

  const details = [
    schoolLevel && { icon: BookOpen, label: "Year level", value: schoolLevel },
    schoolProgram && { icon: GraduationCap, label: "Program", value: schoolProgram },
    graduationYear && { icon: Sparkles, label: "Graduation", value: graduationYear },
  ].filter((detail): detail is { icon: typeof BookOpen; label: string; value: string } => Boolean(detail));

  const cards = [
    { icon: Sparkles, label: "Age", value: age === null ? "—" : `${age} years old`, emphasis: true },
    { icon: CalendarDays, label: "Birthday", value: formatBirthDate(birthDate), emphasis: false },
    ...(schoolName ? [{ icon: School, label: "School", value: schoolName, emphasis: false }] : []),
    ...details.map((detail) => ({ ...detail, emphasis: false })),
  ];

  return (
    <section
      aria-label="Student profile details"
      className="relative mb-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-950 via-zinc-950 to-slate-900/80 p-4 shadow-2xl shadow-sky-950/20 sm:p-6"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-sky-500/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 left-1/3 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

      <div className="relative">
        <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-300/15 bg-sky-300/10 text-sky-200">
              <GraduationCap className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <div>
              <p className="text-[9px] uppercase tracking-[0.24em] text-sky-200/65">Student profile</p>
              <h2 className="mt-0.5 text-sm font-semibold tracking-wide text-white sm:text-base">School &amp; details</h2>
            </div>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-white/45">
            Student
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
          {cards.map(({ icon: Icon, label, value, emphasis }) => (
            <div
              key={label}
              className={`min-w-0 rounded-2xl border p-3 sm:p-4 ${
                emphasis
                  ? "border-sky-300/15 bg-sky-300/[0.07]"
                  : "border-white/[0.07] bg-white/[0.035]"
              }`}
            >
              <div className="mb-3 flex items-center gap-2 text-white/45">
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
                <span className="text-[9px] uppercase tracking-[0.18em]">{label}</span>
              </div>
              <p className={`break-words text-sm font-semibold leading-snug ${emphasis ? "text-sky-100" : "text-white/90"}`}>
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StudentSnapshot;
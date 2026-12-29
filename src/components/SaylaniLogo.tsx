interface SaylaniLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  compact?: boolean;
  subtitle?: string;
}

export function SaylaniLogo({
  variant = 'light',
  size = 'md',
  compact = false,
  subtitle = 'Student Complaint Portal',
}: SaylaniLogoProps) {
  const isDark = variant === 'dark';

  const imgBoxClasses =
    size === 'lg'
      ? 'h-20 px-4 py-2.5 rounded-2xl'
      : size === 'sm'
        ? 'h-9 px-2 py-1 rounded-lg'
        : 'h-12 px-2.5 py-1.5 rounded-xl';

  if (compact) {
    return (
      <div
        className={`inline-flex shrink-0 items-center justify-center bg-white border ${
          isDark ? 'border-white/20 shadow-sm' : 'border-slate-200 shadow-xs'
        } ${imgBoxClasses}`}
      >
        <img
          src="/assets/smit-saylani-logo.png"
          alt="SMIT Saylani Mass IT Training logo"
          className="h-full w-auto object-contain select-none"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex ${size === 'lg' ? 'flex-col items-start gap-3' : 'flex-col items-start gap-1.5'} select-none min-w-0`}
    >
      <div
        className={`inline-flex shrink-0 items-center justify-center bg-white border ${
          isDark ? 'border-white/25 shadow-sm' : 'border-slate-200 shadow-xs'
        } ${imgBoxClasses}`}
      >
        <img
          src="/assets/smit-saylani-logo.png"
          alt="SMIT Saylani Mass IT Training logo"
          className="h-full w-auto object-contain"
        />
      </div>
      {subtitle && (
        <p
          className={`${size === 'lg' ? 'text-xs' : 'text-[11px]'} font-semibold tracking-wide truncate ${
            isDark ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

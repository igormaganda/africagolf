interface AfricGolfLogoProps {
  compact?: boolean;
  inverted?: boolean;
}

export function AfricGolfLogo({ compact = false, inverted = false }: AfricGolfLogoProps) {
  const size = compact ? 30 : 38;
  const gradId = compact ? 'agGradSm' : 'agGradLg';

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 select-none group">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
      >
        <defs>
          <linearGradient id={gradId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#092817" />
            <stop offset="65%" stopColor="#12472C" />
            <stop offset="100%" stopColor="#1B6440" />
          </linearGradient>
        </defs>

        {/* Forme squircle contemporaine */}
        <rect width="40" height="40" rx="12" fill={`url(#${gradId})`} />

        {/* Soleil / balle terracotta — signature Afrique */}
        <circle cx="28.5" cy="11.5" r="4.2" fill="#D14D12" />
        <circle cx="27.2" cy="10.2" r="1.1" fill="#FDE0D2" fillOpacity="0.85" />

        {/* Monogramme "A" sculpté façon fairway montant */}
        <path
          d="M11.2 30.2L19.4 10.6C20 9.1 22.1 9.2 22.5 10.8L27.8 30.2"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Arc dynamique coupé en négatif (trajectoire & horizon green) */}
        <path
          d="M7.5 25.4C13.5 20.6 22.5 19.6 32.5 22.4"
          stroke="#092817"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M7.5 25.4C13.5 20.6 22.5 19.6 32.5 22.4"
          stroke="#B9E2CA"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>

      <span className="leading-none flex items-baseline tracking-[-0.045em]">
        <span
          className={`${compact ? 'text-[17px]' : 'text-[22px]'} font-black ${
            inverted ? 'text-white' : 'text-[#092817]'
          }`}
        >
          Africa
        </span>
        <span
          className={`${compact ? 'text-[17px]' : 'text-[22px]'} font-extrabold ${
            inverted ? 'text-[#B9E2CA]' : 'text-[#165335]'
          }`}
        >
          Golf
        </span>
        <span
          className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[#B33F0B]"
          aria-hidden="true"
        />
      </span>
    </span>
  );
}

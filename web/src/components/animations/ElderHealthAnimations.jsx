import React from 'react';

/**
 * Reusable, high-clarity animated SVG illustrations for HealthSpan elder health cards.
 * - Bold, clean silhouettes and high-contrast soft pastel palette for elderly legibility.
 * - Friendly Indian elderly characters where human figures appear.
 * - Automatically falls back to static illustrations under `prefers-reduced-motion: reduce`.
 */

export function SleepTrackerIllustration({ className = 'w-16 h-16' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sleepCircleGrad" x1="48" y1="6" x2="48" y2="90" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E0E7FF" />
          <stop offset="1" stopColor="#EDE9FE" />
        </linearGradient>
        <linearGradient id="blanketGrad" x1="36" y1="50" x2="76" y2="68" gradientUnits="userSpaceOnUse">
          <stop stopColor="#818CF8" />
          <stop offset="1" stopColor="#6366F1" />
        </linearGradient>
      </defs>

      <circle cx="48" cy="48" r="44" fill="url(#sleepCircleGrad)" stroke="#C7D2FE" strokeWidth="2" />

      {/* Glowing Crescent Moon */}
      <g className="hs-anim-glow">
        <path
          d="M68 20C62.2 20 57.5 24.7 57.5 30.5C57.5 36.3 62.2 41 68 41C70.9 41 73.5 39.8 75.4 37.9C71.5 38.3 67.8 35.3 67.8 30.5C67.8 25.7 71.5 22.7 75.4 23.1C73.5 21.2 70.9 20 68 20Z"
          fill="#FBBF24"
          stroke="#F59E0B"
          strokeWidth="1.5"
        />
      </g>

      {/* Twinkling Stars */}
      <circle cx="27" cy="24" r="2.3" fill="#818CF8" className="hs-anim-twinkle" />
      <circle cx="42" cy="17" r="1.8" fill="#FBBF24" className="hs-anim-twinkle-delay" />
      <circle cx="77" cy="48" r="1.7" fill="#818CF8" className="hs-anim-twinkle" />

      {/* Wooden Bed Frame */}
      <rect x="14" y="48" width="6" height="26" rx="3" fill="#64748B" />
      <rect x="76" y="55" width="6" height="19" rx="3" fill="#64748B" />
      <rect x="16" y="64" width="64" height="6.5" rx="3" fill="#94A3B8" />

      {/* Soft White Pillow */}
      <rect x="20" y="52" width="18" height="10.5" rx="5" fill="#FFFFFF" stroke="#A5B4FC" strokeWidth="2" />

      {/* Peaceful Elderly Indian Person Head */}
      <circle cx="30" cy="50" r="7.8" fill="#D99B72" stroke="#B47852" strokeWidth="1.2" />
      {/* Silver hair + bun */}
      <path d="M22.5 48.5C23 44 26.8 41.5 31 42C34.8 42.4 37.4 45 37.6 48.2C34.2 46.2 27.2 46.2 22.5 48.5Z" fill="#F1F5F9" />
      <circle cx="21.8" cy="49.5" r="2.8" fill="#E2E8F0" />
      {/* Peaceful closed eye & gentle smile */}
      <path d="M29.5 50.5C30.8 51.8 32.8 51.8 34 50.5" stroke="#334155" strokeWidth="1.6" strokeLinecap="round" />

      {/* Gentle Breathing Blanket */}
      <g className="hs-anim-breathe">
        <path d="M35 54C46 49.5 64 51 76 56.5V65H35V54Z" fill="url(#blanketGrad)" />
        <path d="M35 54C42 51.8 48 52.5 52 54.5V65H35V54Z" fill="#A5B4FC" />
      </g>

      {/* Clear Zzz */}
      <text x="45" y="39" fill="#4F46E5" fontSize="10" fontWeight="900" className="hs-anim-float-soft">
        z
      </text>
      <text x="51" y="33" fill="#6366F1" fontSize="8" fontWeight="900" className="hs-anim-float-soft-delay">
        z
      </text>
    </svg>
  );
}

export function WalkingTrackerIllustration({ className = 'w-16 h-16' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="walkCircleGrad" x1="48" y1="6" x2="48" y2="90" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ECFDF5" />
          <stop offset="1" stopColor="#D1FAE5" />
        </linearGradient>
      </defs>

      <circle cx="48" cy="48" r="44" fill="url(#walkCircleGrad)" stroke="#A7F3D0" strokeWidth="2" />

      {/* Warm Sun */}
      <circle cx="71" cy="23" r="6.5" fill="#FDE047" stroke="#FBBF24" strokeWidth="1.5" className="hs-anim-glow" />

      {/* Lush Garden Trees */}
      <circle cx="23" cy="42" r="12" fill="#6EE7B7" />
      <rect x="21.5" y="50" width="3" height="16" rx="1.5" fill="#059669" opacity="0.6" />
      <circle cx="73" cy="40" r="13" fill="#6EE7B7" />
      <rect x="71.5" y="49" width="3" height="17" rx="1.5" fill="#059669" opacity="0.6" />

      {/* Clear Garden Path */}
      <path d="M13 67C30 63 66 63 83 67V75C66 81 30 81 13 75V67Z" fill="#A7F3D0" />
      <path d="M16 70C33 67.5 63 67.5 80 70" stroke="#059669" strokeWidth="2" strokeDasharray="5 5" opacity="0.55" />

      {/* Friendly Elderly Indian Man Walking */}
      <g className="hs-anim-walk-bob">
        {/* Back & Front Legs */}
        <path d="M45 53L39 68" stroke="#475569" strokeWidth="4.4" strokeLinecap="round" className="hs-anim-leg-back" />
        <path d="M49 53L55 68" stroke="#1E293B" strokeWidth="4.4" strokeLinecap="round" className="hs-anim-leg-front" />

        {/* Emerald Kurta */}
        <rect x="40" y="34" width="15" height="21" rx="6.5" fill="#059669" stroke="#047857" strokeWidth="1.5" />

        {/* Arm & Walking Cane */}
        <path d="M52 39L61 48" stroke="#D99B72" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M61 47L63 69" stroke="#B45309" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M59 47C59 45.2 62.5 45.2 62.5 47" stroke="#B45309" strokeWidth="2.6" strokeLinecap="round" />

        {/* Head, Silver Hair & Smile */}
        <circle cx="47.5" cy="25.5" r="7" fill="#D99B72" stroke="#B47852" strokeWidth="1.2" />
        <path d="M41 24C41.8 19.5 45.5 18 49.5 18.8C52.8 19.3 54.3 21.4 54.4 24C51.2 22.3 44.2 22.3 41 24Z" fill="#F1F5F9" />
        <path d="M46 28.2C47.5 29.2 49.6 29.2 51 28.2" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function HydrationTrackerIllustration({ progress = 40, className = 'w-16 h-16' }) {
  const clamped = Math.max(10, Math.min(100, Number(progress) || 0));
  const liquidHeight = Math.round((clamped / 100) * 42);
  const liquidY = 71 - liquidHeight;

  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id="glassClipLg">
          <path d="M30 24H66L61 73C60.7 75.3 58.7 77 56.4 77H39.6C37.3 77 35.3 75.3 35 73L30 24Z" />
        </clipPath>
        <linearGradient id="waterFillLg" x1="48" y1="26" x2="48" y2="77" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38BDF8" />
          <stop offset="1" stopColor="#0284C7" />
        </linearGradient>
      </defs>

      <circle cx="48" cy="48" r="44" fill="#F0F9FF" stroke="#BAE6FD" strokeWidth="2" />

      {/* Glass Interior */}
      <g clipPath="url(#glassClipLg)">
        <rect x="28" y="22" width="40" height="58" fill="#E0F2FE" opacity="0.65" />
        <g className="hs-anim-wave">
          <rect
            x="26"
            y={liquidY}
            width="44"
            height={liquidHeight + 12}
            fill="url(#waterFillLg)"
            style={{ transition: 'y 0.7s ease, height 0.7s ease' }}
          />
          <ellipse
            cx="48"
            cy={liquidY}
            rx="19"
            ry="3.2"
            fill="#7DD3FC"
            opacity="0.95"
            style={{ transition: 'cy 0.7s ease' }}
          />
        </g>

        {/* Clear Rising Bubbles */}
        <circle cx="42" cy="66" r="2.2" fill="#FFFFFF" opacity="0.8" className="hs-anim-bubble" />
        <circle cx="54" cy="70" r="1.7" fill="#FFFFFF" opacity="0.7" className="hs-anim-bubble-delay" />
        <circle cx="48" cy="60" r="2" fill="#FFFFFF" opacity="0.75" className="hs-anim-bubble" />
      </g>

      {/* Crisp Glass Outline */}
      <path
        d="M30 24H66L61 73C60.7 75.3 58.7 77 56.4 77H39.6C37.3 77 35.3 75.3 35 73L30 24Z"
        stroke="#0284C7"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <ellipse cx="48" cy="24" rx="18" ry="2.8" fill="#FFFFFF" fillOpacity="0.6" stroke="#0284C7" strokeWidth="2.2" />
      <path d="M36 32L39 68" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

export function MealNutritionIllustration({ className = 'w-16 h-16' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mealCircleGrad" x1="48" y1="6" x2="48" y2="90" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF7ED" />
          <stop offset="1" stopColor="#FFEDD5" />
        </linearGradient>
        <linearGradient id="bowlGrad" x1="48" y1="48" x2="48" y2="74" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FB923C" />
          <stop offset="1" stopColor="#EA580C" />
        </linearGradient>
      </defs>

      <circle cx="48" cy="48" r="44" fill="url(#mealCircleGrad)" stroke="#FED7AA" strokeWidth="2" />

      {/* Gentle Rising Warm Steam */}
      <g className="hs-anim-float-soft">
        <path d="M35 38C33 34 37 30 35 26" stroke="#F97316" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
        <path d="M48 35C46 30 50 26 48 21" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
        <path d="M61 38C59 34 63 30 61 26" stroke="#F97316" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
      </g>

      {/* Clean Spoon on Right */}
      <path d="M68 35L59 50" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="70" cy="33" rx="4" ry="5.5" transform="rotate(30 70 33)" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.8" />

      {/* Warm Steaming Food Dome (Rice, Dal & Greens) */}
      <path
        d="M25 50C26 41 36 37 48 37C60 37 70 41 71 50H25Z"
        fill="#FDE047"
        stroke="#CA8A04"
        strokeWidth="2"
      />
      {/* Healthy Green Leaf / Herb Garnish */}
      <path d="M48 39C48 35 53 33 56 36C54 40 50 41 48 39Z" fill="#10B981" stroke="#059669" strokeWidth="1.5" />
      <path d="M47 39C44 35 40 36 39 39C42 41 45 41 47 39Z" fill="#34D399" stroke="#059669" strokeWidth="1.5" />

      {/* Crisp Deep Meal Bowl */}
      <path
        d="M21 50H75C74 64 63 72 48 72C33 72 22 64 21 50Z"
        fill="url(#bowlGrad)"
        stroke="#C2410C"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Bowl Rim & Base */}
      <ellipse cx="48" cy="50" rx="27" ry="4" fill="#FDBA74" stroke="#C2410C" strokeWidth="2" />
      <rect x="37" y="72" width="22" height="4.5" rx="2.2" fill="#C2410C" />
    </svg>
  );
}

export function HeartVitalsIllustration({ className = 'w-14 h-14' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="44" fill="#FFF1F2" stroke="#FECDD3" strokeWidth="2" />
      <circle cx="48" cy="48" r="34" stroke="#FDA4AF" strokeWidth="2" strokeDasharray="4 5" className="hs-anim-pulse-ring" />

      {/* Animated Heartbeat */}
      <g className="hs-anim-heartbeat">
        <path
          d="M48 70C48 70 23 54.5 23 38.5C23 31 29 25.5 36.2 25.5C40.8 25.5 45 28 48 31.8C51 28 55.2 25.5 59.8 25.5C67 25.5 73 31 73 38.5C73 54.5 48 70 48 70Z"
          fill="#F43F5E"
          stroke="#E11D48"
          strokeWidth="2.2"
        />
        <path d="M30 37C30 33.5 32.8 30.8 36.5 30.8" stroke="#FFE4E6" strokeWidth="2.6" strokeLinecap="round" />
        {/* Crisp ECG Wave */}
        <path
          d="M31 47H39L43 39L48 54L53 43L57 47H65"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function BoneHealthIllustration({ className = 'w-14 h-14' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="44" fill="#FEF3C7" stroke="#FDE68A" strokeWidth="2" />
      <circle cx="48" cy="48" r="29" fill="#FDE68A" opacity="0.55" className="hs-anim-glow" />

      <g transform="rotate(-32 48 48)">
        <path
          d="M26 43C21.8 43 18.8 40 18.8 35.8C18.8 31.6 22.2 28.5 26.4 28.5C29.5 28.5 32 30.4 33 32.8H63C64 30.4 66.5 28.5 69.6 28.5C73.8 28.5 77.2 31.6 77.2 35.8C77.2 40 74.2 43 70 43C72.2 44.5 73.6 46.8 73.6 49.6C73.6 53.8 70.2 57 66 57C62.6 57 59.8 54.8 59 51.6H37C36.2 54.8 33.4 57 30 57C25.8 57 22.4 53.8 22.4 49.6C22.4 46.8 23.8 44.5 26 43Z"
          fill="#FFFFFF"
          stroke="#D97706"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </g>

      <circle cx="68" cy="26" r="2.8" fill="#F59E0B" className="hs-anim-twinkle" />
      <circle cx="28" cy="68" r="2.4" fill="#10B981" className="hs-anim-twinkle-delay" />
    </svg>
  );
}

export function BrainMemoryIllustration({ className = 'w-14 h-14' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="44" fill="#EEF2FF" stroke="#C7D2FE" strokeWidth="2" />

      <path
        d="M47 28C41 24.5 32 27 29.5 33C24.5 35 22 41 24.5 46.5C22.5 52 25.8 58.8 32 60.5C34.5 65.5 42 67.2 47 63.5V28Z"
        fill="#C7D2FE"
        stroke="#4F46E5"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M49 28C55 24.5 64 27 66.5 33C71.5 35 74 41 71.5 46.5C73.5 52 70.2 58.8 64 60.5C61.5 65.5 54 67.2 49 63.5V28Z"
        fill="#A5B4FC"
        stroke="#4F46E5"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      <path d="M35 39L42 45L34 53" stroke="#4338CA" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <path d="M61 39L54 45L62 53" stroke="#4338CA" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

      <circle cx="35" cy="39" r="3" fill="#10B981" className="hs-anim-twinkle" />
      <circle cx="42" cy="45" r="3" fill="#4F46E5" className="hs-anim-twinkle-delay" />
      <circle cx="61" cy="39" r="3" fill="#10B981" className="hs-anim-twinkle-delay" />
      <circle cx="54" cy="45" r="3" fill="#4F46E5" className="hs-anim-twinkle" />
      <circle cx="62" cy="53" r="2.6" fill="#0EA5E9" className="hs-anim-twinkle" />
    </svg>
  );
}

export function MedicationReminderIllustration({ className = 'w-14 h-14' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="44" fill="#FEF3C7" stroke="#FDE68A" strokeWidth="2" />

      {/* Swaying Reminder Bell */}
      <g className="hs-anim-bell">
        <path
          d="M64 28C64 22.5 59.5 18 54 18C48.5 18 44 22.5 44 28V37L40 42H68L64 37V28Z"
          fill="#F59E0B"
          stroke="#B45309"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="54" cy="44.5" r="3" fill="#B45309" />
      </g>

      {/* Crisp Medicine Bottle */}
      <rect x="23" y="40" width="25" height="33" rx="6" fill="#FFFFFF" stroke="#059669" strokeWidth="2.5" />
      <rect x="25.5" y="34" width="20" height="7" rx="2.5" fill="#10B981" />
      <path d="M35.5 50V63M29 56.5H42" stroke="#059669" strokeWidth="3.2" strokeLinecap="round" />

      {/* Friendly Two-Tone Capsule */}
      <g transform="rotate(-25 65 63)">
        <rect x="54" y="57" width="22" height="11" rx="5.5" fill="#10B981" stroke="#047857" strokeWidth="2" />
        <path d="M65 57H70.5C73.5 57 76 59.5 76 62.5C76 65.5 73.5 68 70.5 68H65V57Z" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

export function PendingBellIllustration({ className = 'w-10 h-10' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="44" fill="#F59E0B" />
      {/* Soft ringing sound arcs */}
      <path d="M22 36C18 42 18 50 22 56" stroke="#FEF3C7" strokeWidth="3.5" strokeLinecap="round" className="hs-anim-twinkle" />
      <path d="M74 36C78 42 78 50 74 56" stroke="#FEF3C7" strokeWidth="3.5" strokeLinecap="round" className="hs-anim-twinkle-delay" />

      {/* Moving / Swaying Bell */}
      <g className="hs-anim-bell" style={{ transformOrigin: '48px 22px' }}>
        <path
          d="M65 40C65 30.6 57.4 23 48 23C38.6 23 31 30.6 31 40V54L25 61H71L65 54V40Z"
          fill="#FFFFFF"
          stroke="#B45309"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="48" cy="66" r="5" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
        <circle cx="48" cy="20" r="3" fill="#FEF3C7" />
      </g>
    </svg>
  );
}

export function NutritionScoreIllustration({ className = 'w-12 h-12' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="44" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="2" />
      <g className="hs-anim-glow">
        <path
          d="M48 18L73 28V47C73 63 62 74 48 79C34 74 23 63 23 47V28L48 18Z"
          fill="#10B981"
          stroke="#047857"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </g>
      <path
        d="M37 49L44.5 56.5L60 40"
        stroke="#FFFFFF"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DietSparklesIllustration({ className = 'w-12 h-12' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="44" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="2" />
      {/* Healthy Fresh Leaf */}
      <g className="hs-anim-float-soft">
        <path
          d="M28 65C28 42 44 26 68 26C68 50 52 66 28 65Z"
          fill="#10B981"
          stroke="#047857"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M29 64C39 54 50 44 62 32" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
      </g>
      {/* Twinkling Nutrition Sparkles */}
      <circle cx="29" cy="30" r="3.2" fill="#F59E0B" className="hs-anim-twinkle" />
      <circle cx="67" cy="64" r="2.8" fill="#34D399" className="hs-anim-twinkle-delay" />
    </svg>
  );
}

export function SunWisdomIllustration({ className = 'w-14 h-14' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="44" fill="#FEF3C7" stroke="#FDE68A" strokeWidth="2" />
      <g className="hs-anim-glow">
        <circle cx="48" cy="48" r="28" fill="#FDE68A" opacity="0.7" />
      </g>
      {/* Sun Rays */}
      <g className="hs-anim-twinkle">
        <path d="M48 14V21M48 75V82M14 48H21M75 48H82M24 24L29 29M67 67L72 72M72 24L67 29M29 67L24 72" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      {/* Warm Sun Core */}
      <circle cx="48" cy="48" r="18" fill="#F59E0B" stroke="#D97706" strokeWidth="2.2" />
      <circle cx="42" cy="43" r="4" fill="#FEF3C7" opacity="0.6" />
    </svg>
  );
}

export function MealStatusIllustration({ isFasting = false, hasMeals = false, className = 'w-12 h-12' }) {
  const bg = isFasting ? '#FEF3C7' : hasMeals ? '#ECFDF5' : '#F1F5F9';
  const ring = isFasting ? '#FDE68A' : hasMeals ? '#A7F3D0' : '#CBD5E1';
  const accent = isFasting ? '#D97706' : hasMeals ? '#059669' : '#64748B';

  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="44" fill={bg} stroke={ring} strokeWidth="2" />
      <rect x="24" y="26" width="48" height="46" rx="10" fill="#FFFFFF" stroke={accent} strokeWidth="2.6" />
      <path d="M24 39H72" stroke={accent} strokeWidth="2.6" />
      <path d="M36 20V30M60 20V30" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
      <g className="hs-anim-glow">
        {hasMeals && !isFasting ? (
          <path d="M37 55L44.5 62L60 47" stroke="#059669" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <circle cx="48" cy="55" r="7" fill={accent} opacity="0.85" />
        )}
      </g>
    </svg>
  );
}

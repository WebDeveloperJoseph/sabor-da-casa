"use client";

export function GiftBoxIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14 9 C11.5 3.5 6.5 4 7.5 8 C8 9.6 11.2 9.8 14 9 Z"
        fill="#ffd966"
        stroke="#c48200"
        strokeWidth="0.9"
      />
      <path
        d="M14 9 C16.5 3.5 21.5 4 20.5 8 C20 9.6 16.8 9.8 14 9 Z"
        fill="#ffe794"
        stroke="#c48200"
        strokeWidth="0.9"
      />
      <rect x="4" y="8.5" width="20" height="4.8" rx="1.6" fill="#e5242e" />
      <rect x="12.2" y="8.5" width="3.6" height="4.8" fill="#ffd452" />
      <rect x="5.2" y="13.3" width="17.6" height="11.2" rx="1.8" fill="#c71620" />
      <rect x="12.2" y="13.3" width="3.6" height="11.2" fill="#f7c438" />
      <rect
        x="5.2"
        y="13.3"
        width="17.6"
        height="1.4"
        fill="#820a10"
        fillOpacity="0.35"
      />
    </svg>
  );
}

/** Fluffy sculpted white snowdrift cap for top-left / top-right corners */
export function SnowCapTop({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle icy-blue bottom contour */}
      <path
        d="M2 18 C2 9, 10 3, 24 3 C42 3, 56 5, 76 4 C96 3, 114 6, 134 5 C150 4, 166 7, 176 11 C166 14, 152 15, 138 14 C122 13, 108 18, 92 17 C76 16, 62 12, 46 15 C30 18, 18 22, 8 23 C4 23, 2 21, 2 18 Z"
        fill="#d5e5f4"
      />
      {/* Pure bright snow top layer */}
      <path
        d="M4 16 C4 8, 12 3, 26 3 C44 3, 58 5, 76 4 C95 3, 114 5.5, 134 5 C149 4.5, 164 6.5, 174 10 C163 12, 150 13, 137 12 C121 11, 108 15.5, 92 14.5 C76 13.5, 62 10, 46 12.5 C31 15, 19 19, 9 20 C5 20, 4 18.5, 4 16 Z"
        fill="#ffffff"
      />
    </svg>
  );
}

/** Fluffy sculpted white snowdrift cap for bottom-right edge */
export function SnowCapBottom({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 150 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 19 C18 14, 34 15, 50 12 C68 9, 84 12, 102 8 C118 4, 134 3, 146 6 C148 12, 145 21, 134 22 L12 22 C6 22, 2 21, 4 19 Z"
        fill="#d4e4f3"
      />
      <path
        d="M7 18 C20 13.5, 35 14.5, 51 11.5 C68 8.5, 84 11, 102 7.5 C117 4.5, 133 4, 144 6.5 C145 11.5, 142 19, 132 20 L14 20 C8 20, 5 19.5, 7 18 Z"
        fill="#ffffff"
      />
    </svg>
  );
}

/** Crisp illustrated Pizza Slice icon for tabs & titles */
export function PizzaSliceIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Golden crust */}
      <path
        d="M5 7.5 C10 3.5, 18 3.5, 23 7.5 L21 10.5 C17 7.5, 11 7.5, 7 10.5 Z"
        fill="#d9862b"
        stroke="#a85e12"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {/* Melted cheese triangle */}
      <path
        d="M7 10.2 C11 7.6, 17 7.6, 21 10.2 L14 25 Z"
        fill="#ffd147"
        stroke="#d99a16"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {/* Pepperoni slices */}
      <circle cx="11.5" cy="13" r="2.1" fill="#d92525" />
      <circle cx="16.5" cy="14" r="2" fill="#c91d1d" />
      <circle cx="14" cy="19" r="1.9" fill="#d92525" />
      {/* Basil leaf dot */}
      <ellipse
        cx="14"
        cy="11.5"
        rx="1.6"
        ry="0.9"
        transform="rotate(-18 14 11.5)"
        fill="#2d8a47"
      />
    </svg>
  );
}

/** Crisp glossy red Heart icon for Favoritos tab & badges */
export function GlossyHeartIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="heartRedG" x1="12" y1="3" x2="12" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff4757" />
          <stop offset="55%" stopColor="#dc1c26" />
          <stop offset="100%" stopColor="#a80d16" />
        </linearGradient>
      </defs>
      <path
        d="M12 20.6 C12 20.6 3.5 15.2 3.5 9.1 C3.5 6.1 5.8 4 8.5 4 C10.1 4 11.4 4.8 12 6 C12.6 4.8 13.9 4 15.5 4 C18.2 4 20.5 6.1 20.5 9.1 C20.5 15.2 12 20.6 12 20.6 Z"
        fill="url(#heartRedG)"
      />
      <ellipse
        cx="8.2"
        cy="7.6"
        rx="1.8"
        ry="1.1"
        transform="rotate(-32 8.2 7.6)"
        fill="#ffffff"
        fillOpacity="0.45"
      />
    </svg>
  );
}

/** Crisp illustrated Cake Slice icon for Sobremesas tab */
export function CakeSliceIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Plate shadow */}
      <ellipse cx="14" cy="23.5" rx="10" ry="2" fill="#e6d6c3" />
      {/* Sponge cake body */}
      <path d="M5 13 L23 13 L23 22.5 L5 22.5 Z" fill="#f7ca74" />
      {/* Cream filling layer */}
      <rect x="5" y="16.5" width="18" height="2.4" fill="#fff7ea" />
      <rect x="5" y="18.6" width="18" height="1" fill="#e53945" />
      {/* Top frosting */}
      <path
        d="M5 13 L18 7.5 L23 13 Z"
        fill="#fff8ee"
        stroke="#ead8c0"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      {/* Dripping icing */}
      <path
        d="M5 13 C7 14.8, 9 14.8, 11 13 C13 14.8, 15 14.8, 17 13 C19 14.8, 21 14.8, 23 13"
        stroke="#fff8ee"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Strawberry on top */}
      <circle cx="15.5" cy="8.2" r="2.5" fill="#e0202a" />
      <path d="M14.5 5.8 L15.5 6.8 L16.8 5.6" stroke="#2d8a47" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/** Crisp illustrated Soda Cup with straw icon for Bebidas tab */
export function SodaCupIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Straw */}
      <path
        d="M15.5 9 L17 3.5 L20.5 4.2"
        stroke="#d92027"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Cup body */}
      <path
        d="M8.5 10.5 L19.5 10.5 L17.8 24 C17.7 24.6 17.2 25 16.6 25 L11.4 25 C10.8 25 10.3 24.6 10.2 24 Z"
        fill="#e0232b"
      />
      {/* White stripe on cup */}
      <path d="M9.3 15.5 L18.7 15.5 L18.3 18.8 L9.7 18.8 Z" fill="#ffffff" fillOpacity="0.92" />
      {/* Lid */}
      <rect x="7" y="8.5" width="14" height="2.6" rx="1.3" fill="#f7f1e8" stroke="#d9cab8" strokeWidth="0.7" />
    </svg>
  );
}

/** Crisp warm Flame icon for "Mais Pedido nas Festas" badge */
export function FlameBadgeIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M10.5 2 C11.2 5.2, 14.5 6.8, 14.5 11.2 C14.5 14.5, 12.2 17.2, 9.8 17.2 C7.2 17.2, 5.2 15, 5.2 11.8 C5.2 9.4, 6.6 7.5, 7.6 6.2 C7.5 7.8, 8.2 8.8, 8.8 8.8 C8.5 6.2, 9.2 3.8, 10.5 2 Z"
        fill="#f97316"
      />
      <path
        d="M10.2 8.2 C11.4 10, 12.2 11.5, 12.2 13.3 C12.2 15.1, 11 16.4, 9.8 16.4 C8.5 16.4, 7.5 15.2, 7.5 13.6 C7.5 12, 8.8 10.4, 10.2 8.2 Z"
        fill="#fde047"
      />
    </svg>
  );
}

/** Crisp icy Snowflake icon for Search bar */
export function SearchSnowflakeIcon({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
        <path d="M14 2.5 V25.5" />
        <path d="M4.04 8.25 L23.96 19.75" />
        <path d="M23.96 8.25 L4.04 19.75" />
        <path d="M11 5.2 L14 8 L17 5.2" />
        <path d="M11 22.8 L14 20 L17 22.8" />
        <path d="M6.2 12.5 L9.3 11.4 L8.4 8.3" />
        <path d="M21.8 15.5 L18.7 16.6 L19.6 19.7" />
        <path d="M19.6 8.3 L18.7 11.4 L21.8 12.5" />
        <path d="M8.4 19.7 L9.3 16.6 L6.2 15.5" />
      </g>
    </svg>
  );
}

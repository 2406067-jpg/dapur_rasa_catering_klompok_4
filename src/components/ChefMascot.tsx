"use client";

export function ChefMascot() {
  return (
    <div className="group relative mx-auto flex w-full max-w-[320px] flex-col items-center justify-center md:max-w-[360px] [perspective:1000px]">
      {/* Background Glow & Floating Orbs */}
      <div className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.35)_0%,rgba(251,146,60,0.12)_45%,transparent_70%)] blur-2xl transition-opacity duration-500 group-hover:opacity-90" />
      <div className="absolute right-1 top-8 h-10 w-10 rounded-full bg-gradient-to-br from-amber-200 to-orange-300/70 opacity-80 shadow-inner animate-pulse" />
      <div className="absolute bottom-14 left-3 h-7 w-7 rounded-xl rotate-12 bg-gradient-to-br from-orange-100 to-amber-300/80 shadow-md animate-bounce [animation-duration:3.4s]" />

      {/* Floating Speech Bubble (3D Pill) */}
      <div className="absolute -left-2 top-3 z-20 animate-float-slow rounded-2xl rounded-br-sm border border-white/80 bg-gradient-to-b from-white to-amber-50/90 px-4 py-2 text-xs font-bold text-amber-950 shadow-[0_10px_25px_rgba(120,53,15,0.14),inset_0_2px_0_rgba(255,255,255,0.9)] backdrop-blur-sm">
        Masakan segar siap kirim! 🍱
      </div>

      {/* 3D Tilt Wrapper */}
      <div className="relative z-10 w-full transition-transform duration-500 ease-out [transform-style:preserve-3d] group-hover:[transform:rotateY(-8deg)_rotateX(5deg)_scale(1.03)]">
        <svg
          viewBox="0 0 240 240"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full animate-float-slow drop-shadow-[0_22px_28px_rgba(120,53,15,0.22)]"
          aria-label="Maskot koki catering 3D yang ramah"
        >
          <defs>
            {/* Skin 3D Gradient */}
            <radialGradient id="skin3d" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#fff1e2" />
              <stop offset="48%" stopColor="#fed7aa" />
              <stop offset="85%" stopColor="#f5b882" />
              <stop offset="100%" stopColor="#e09a63" />
            </radialGradient>

            {/* White Chef Hat & Coat 3D Gradient */}
            <radialGradient id="white3d" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#e2e8f0" />
            </radialGradient>

            <linearGradient id="coat3d" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#f5f5f4" />
              <stop offset="100%" stopColor="#d6d3d1" />
            </linearGradient>

            {/* Amber Apron 3D Gradient */}
            <linearGradient id="apron3d" x1="20%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#fcd34d" />
              <stop offset="40%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>

            {/* Scarf 3D Gradient */}
            <linearGradient id="scarf3d" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>

            {/* Bowl 3D Gradient */}
            <linearGradient id="bowl3d" x1="15%" y1="10%" x2="90%" y2="95%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="35%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>

            {/* Rice 3D Gradient */}
            <radialGradient id="rice3d" cx="42%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="70%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#e7d9b8" />
            </radialGradient>

            {/* Soft Inner Shadow Filter for Depth */}
            <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Uap Panas dari Mangkuk */}
          <path
            d="M62 115C62 108 68 106 68 100"
            stroke="#d97706"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.85"
            className="animate-steam-1"
          />
          <path
            d="M74 112C74 105 80 103 80 97"
            stroke="#f59e0b"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.85"
            className="animate-steam-2"
          />
          <path
            d="M86 116C86 109 92 107 92 101"
            stroke="#d97706"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.85"
            className="animate-steam-3"
          />

          {/* Lengan Kanan (Melambai) - di belakang badan sedikit agar bervolume */}
          <g className="animate-wave-hand">
            <path
              d="M156 148C174 140 184 127 190 112"
              stroke="#cbd5e1"
              strokeWidth="17"
              strokeLinecap="round"
            />
            <path
              d="M156 147C174 139 184 126 190 111"
              stroke="url(#coat3d)"
              strokeWidth="13"
              strokeLinecap="round"
            />
            {/* Highlight lengan */}
            <path
              d="M161 141C174 134 182 123 186 112"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.8"
            />
            {/* Tangan 3D */}
            <circle cx="192" cy="108" r="9.5" fill="url(#skin3d)" />
            <ellipse cx="189" cy="104" rx="3" ry="1.8" fill="#ffffff" opacity="0.55" transform="rotate(-30 189 104)" />
          </g>

          {/* Badan / Baju Koki 3D */}
          <path
            d="M78 158C78 140 96 132 120 132C144 132 162 140 162 158L169 206C169 209 166 211 163 211H77C74 211 71 209 71 206L78 158Z"
            fill="url(#coat3d)"
          />
          {/* Bayangan halus di bawah dagu/kepala pada badan */}
          <ellipse cx="120" cy="138" rx="28" ry="8" fill="#78350f" opacity="0.16" />

          {/* Celemek Amber 3D */}
          <path
            d="M94 156H146L151 211H89L94 156Z"
            fill="url(#apron3d)"
          />
          {/* Highlight tepi kiri celemek */}
          <path
            d="M96 158L92 208"
            stroke="#fef3c7"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.5"
          />
          {/* Kantong Celemek 3D */}
          <rect
            x="104"
            y="174"
            width="32"
            height="19"
            rx="5"
            fill="#92400e"
            opacity="0.25"
            transform="translate(0, 2)"
          />
          <rect
            x="104"
            y="174"
            width="32"
            height="19"
            rx="5"
            fill="url(#white3d)"
          />
          <line x1="108" y1="179" x2="132" y2="179" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" opacity="0.6" />

          {/* Syal / Dasi Leher 3D */}
          <path
            d="M101 135C108 144 132 144 139 135L133 149C126 152 114 152 107 149L101 135Z"
            fill="url(#scarf3d)"
          />
          <path
            d="M104 136C110 142 130 142 136 136"
            stroke="#fbbf24"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.45"
          />

          {/* Telinga 3D */}
          <circle cx="83" cy="105" r="8" fill="url(#skin3d)" />
          <circle cx="83" cy="105" r="3.5" fill="#d97706" opacity="0.18" />
          <circle cx="157" cy="105" r="8" fill="url(#skin3d)" />
          <circle cx="157" cy="105" r="3.5" fill="#d97706" opacity="0.18" />

          {/* Kepala 3D */}
          <circle cx="120" cy="102" r="37" fill="url(#skin3d)" />
          {/* Specular highlight dahi */}
          <ellipse cx="107" cy="84" rx="10" ry="4.5" fill="#ffffff" opacity="0.38" transform="rotate(-18 107 84)" />

          {/* Pipi Merona Soft Glow */}
          <ellipse cx="97" cy="112" rx="7.5" ry="4.2" fill="#fb7185" opacity="0.45" />
          <ellipse cx="143" cy="112" rx="7.5" ry="4.2" fill="#fb7185" opacity="0.45" />

          {/* Mata 3D (Berkedip + Kilau Ganda) */}
          <g className="animate-blink">
            <ellipse cx="106" cy="102" rx="4.8" ry="5.2" fill="#292524" />
            <circle cx="107.6" cy="99.8" r="1.8" fill="#ffffff" />
            <circle cx="104.5" cy="103.8" r="0.8" fill="#ffffff" opacity="0.8" />
          </g>
          <g className="animate-blink">
            <ellipse cx="134" cy="102" rx="4.8" ry="5.2" fill="#292524" />
            <circle cx="135.6" cy="99.8" r="1.8" fill="#ffffff" />
            <circle cx="132.5" cy="103.8" r="0.8" fill="#ffffff" opacity="0.8" />
          </g>

          {/* Hidung Kecil 3D */}
          <ellipse cx="120" cy="108.5" rx="3.2" ry="2.2" fill="#ea580c" opacity="0.22" />

          {/* Senyum Ramah */}
          <path
            d="M111 115.5C114.5 120.5 125.5 120.5 129 115.5"
            stroke="#573a2c"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Topi Koki 3D (Puffy Cloud Effect) */}
          {/* Bayangan bawah topi di dahi */}
          <ellipse cx="120" cy="83" rx="34" ry="5.5" fill="#9a3412" opacity="0.18" />

          {/* Gelembung Topi */}
          <circle cx="94" cy="57" r="18" fill="url(#white3d)" />
          <circle cx="146" cy="57" r="18" fill="url(#white3d)" />
          <circle cx="120" cy="48" r="24" fill="url(#white3d)" />
          <rect x="85" y="55" width="70" height="22" fill="url(#white3d)" />

          {/* Highlight puffy di topi */}
          <ellipse cx="111" cy="36" rx="9" ry="4" fill="#ffffff" opacity="0.9" transform="rotate(-15 111 36)" />
          <ellipse cx="89" cy="48" rx="5" ry="2.8" fill="#ffffff" opacity="0.85" transform="rotate(-25 89 48)" />

          {/* Band / Ikat Topi 3D */}
          <rect x="83" y="69" width="74" height="14" rx="5" fill="url(#white3d)" />
          <rect x="84" y="76" width="72" height="4" rx="2" fill="url(#apron3d)" opacity="0.85" />
          <path d="M88 71H152" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />

          {/* Lengan Kiri + Mangkuk Nasi Hangat 3D */}
          <path
            d="M84 152C68 156 62 148 58 140"
            stroke="#cbd5e1"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M84 151C68 155 62 147 58 139"
            stroke="url(#coat3d)"
            strokeWidth="11.5"
            strokeLinecap="round"
          />

          {/* Isi Mangkuk (Nasi 3D) */}
          <path
            d="M46 132C46 116 98 116 98 132H46Z"
            fill="url(#rice3d)"
          />
          <ellipse cx="64" cy="124" rx="7" ry="2.8" fill="#ffffff" opacity="0.9" transform="rotate(-12 64 124)" />

          {/* Mangkuk 3D */}
          <path
            d="M41 132H103C103 153 89 164 72 164C55 164 41 153 41 132Z"
            fill="url(#bowl3d)"
          />
          {/* Bibir Mangkuk & Pantulan */}
          <ellipse cx="72" cy="132" rx="31" ry="4.5" fill="#f59e0b" opacity="0.35" />
          <path
            d="M47 141C51 150 58 155 64 157"
            stroke="#fef3c7"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.55"
          />
          <line x1="45" y1="142" x2="99" y2="142" stroke="#fef3c7" strokeWidth="2.5" opacity="0.55" />
        </svg>
      </div>

      {/* Bayangan Lantai (Ground Shadow) */}
      <div className="mt-1 h-4 w-44 rounded-full bg-amber-950/15 blur-md transition-transform duration-500 group-hover:scale-95" />
    </div>
  );
}
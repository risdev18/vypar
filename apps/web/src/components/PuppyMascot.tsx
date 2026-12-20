import React, { useEffect, useRef, useState } from 'react';

interface PuppyMascotProps {
  /** True when user is focused on / typing a password */
  isPasswordFocused: boolean;
  /** True when the user clicked the eye icon to reveal the password */
  isPasswordVisible: boolean;
  /** True when user is typing in email / name / shop fields (triggers happy laughing ^ ^ eyes!) */
  isTypingText?: boolean;
  /** True when login/validation failed (triggers shocked O_O expression!) */
  hasError?: boolean;
  /** True on the New Shop tab: puppy claps, WELCOME Malgadi train rolls by, dog watches it, then rests! */
  isNewShopMode?: boolean;
}

export const PuppyMascot: React.FC<PuppyMascotProps> = ({
  isPasswordFocused,
  isPasswordVisible,
  isTypingText = false,
  hasError = false,
  isNewShopMode = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [clapping, setClapping] = useState(false);
  const [trainActive, setTrainActive] = useState(false);
  const [trainEyeX, setTrainEyeX] = useState<number | null>(null);

  // When switching to New Shop:
  // 1) Puppy claps happily (0 - 900ms)
  // 2) Malgadi toy train with WELCOME! banner rolls left -> right (400ms - 3500ms) while dog watches it!
  // 3) Returns smoothly to normal resting pose with open eyes!
  useEffect(() => {
    if (!isNewShopMode) {
      setClapping(false);
      setTrainActive(false);
      setTrainEyeX(null);
      return;
    }

    setClapping(true);
    setTrainActive(true);
    setTrainEyeX(-1);

    const tClapStop = setTimeout(() => setClapping(false), 1100);
    const tSweepMid = setTimeout(() => setTrainEyeX(0), 1400);
    const tSweepRight = setTimeout(() => setTrainEyeX(1), 2300);
    const tTrainDone = setTimeout(() => {
      setTrainActive(false);
      setTrainEyeX(null);
    }, 3500);

    return () => {
      clearTimeout(tClapStop);
      clearTimeout(tSweepMid);
      clearTimeout(tSweepRight);
      clearTimeout(tTrainDone);
    };
  }, [isNewShopMode]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / 240;
      const dy = (e.clientY - cy) / 240;
      setLook({
        x: Math.max(-1, Math.min(1, dx)),
        y: Math.max(-1, Math.min(1, dy)),
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const coverEyes = isPasswordFocused && !isPasswordVisible;
  const peekEye = isPasswordFocused && isPasswordVisible;
  // Eyes are ONLY closed (^ ^) briefly while clapping or typing text — NOT stuck closed on New Shop!
  const isLaughing = (isTypingText || clapping) && !coverEyes && !hasError;
  const isShocked = hasError && !coverEyes;

  const targetX = coverEyes
    ? 0
    : trainEyeX !== null
      ? trainEyeX
      : isTypingText
        ? look.x * 0.5
        : look.x;
  const targetY = coverEyes
    ? 0
    : trainEyeX !== null
      ? 0.45
      : isTypingText
        ? Math.max(0.4, look.y)
        : look.y;

  const pupilX = targetX * 4.8;
  const pupilY = targetY * 3.5;
  const headRotate = isShocked ? -4 : targetX * 6;
  const headTranslateY = isShocked ? -3 : targetY * 3;
  const leftEarRotate = isShocked ? -18 : isLaughing ? 8 : -4 + targetX * 9;
  const rightEarRotate = isShocked ? 18 : isLaughing ? -8 : 6 + targetX * 9;

  return (
    <div
      ref={containerRef}
      className="relative mx-auto -mb-[20px] h-[170px] w-[260px] select-none pointer-events-none z-10"
      aria-hidden="true"
    >
      <svg viewBox="0 0 260 175" className="h-full w-full overflow-visible drop-shadow-sm">
        <defs>
          <linearGradient id="goldenFur" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FBB24C" />
            <stop offset="65%" stopColor="#ED8A2B" />
            <stop offset="100%" stopColor="#D9721B" />
          </linearGradient>
          <linearGradient id="earFur" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9A63B" />
            <stop offset="100%" stopColor="#D16A18" />
          </linearGradient>
          <radialGradient id="blushGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF7A95" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FF7A95" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* WAGGING TAIL (wags faster when clapping / train / typing!) */}
        <g
          style={{ transformOrigin: '176px 148px' }}
          className={isLaughing || trainActive ? 'animate-puppy-tail-fast' : 'animate-puppy-tail'}
        >
          <path
            d="M174 148 Q196 138 192 120 Q183 128 173 139 Z"
            fill="#FFFDF9"
            stroke="#593215"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </g>

        {/* LIVING BREATHING BODY + HEAD */}
        <g className="animate-puppy-breathe">
          <path
            d="M94 114 C72 120, 66 142, 68 172 L192 172 C194 142, 188 120, 166 114 Z"
            fill="url(#goldenFur)"
            stroke="#593215"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M107 118 C101 136, 101 154, 103 172 L157 172 C159 154, 159 136, 153 118 Z"
            fill="#FFFDF9"
          />

          {/* ANIMATED HEAD GROUP */}
          <g
            style={{
              transform: `translate(0px, ${headTranslateY}px) rotate(${headRotate}deg)`,
              transformOrigin: '130px 98px',
              transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Left Floppy Ear */}
            <g
              style={{
                transform: `rotate(${leftEarRotate}deg)`,
                transformOrigin: '88px 50px',
                transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <path
                d="M90 44 C62 34, 38 50, 42 74 C46 88, 62 88, 80 68 Z"
                fill="url(#earFur)"
                stroke="#593215"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path d="M76 54 C60 54, 52 66, 58 76 C64 78, 74 68, 78 58 Z" fill="#F7A7B8" />
            </g>

            {/* Right Floppy Ear */}
            <g
              style={{
                transform: `rotate(${rightEarRotate}deg)`,
                transformOrigin: '172px 50px',
                transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <path
                d="M170 44 C198 34, 222 50, 218 74 C214 88, 198 88, 180 68 Z"
                fill="url(#earFur)"
                stroke="#593215"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path d="M184 54 C200 54, 208 66, 202 76 C196 78, 186 68, 182 58 Z" fill="#F7A7B8" />
            </g>

            {/* Head Outline + Golden Fur + Top Hair Tuft */}
            <path
              d="M127 25 C133 16, 141 16, 139 25 C161 28, 183 48, 183 82 C183 109, 161 124, 130 124 C99 124, 77 109, 77 82 C77 48, 99 28, 127 25 Z"
              fill="url(#goldenFur)"
              stroke="#593215"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M126 27 C129 44, 126 62, 118 74 C101 76, 83 85, 83 101 C83 115, 103 123, 130 123 C157 123, 177 115, 177 101 C177 85, 159 76, 142 74 C134 62, 131 44, 134 27 Z"
              fill="#FFFDF9"
            />

            {/* Eyebrows */}
            <path
              d={isShocked ? 'M90 58 Q99 52 108 50' : 'M91 55 Q100 49 109 54'}
              fill="none"
              stroke="#593215"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d={isShocked ? 'M152 50 Q161 52 170 58' : 'M151 54 Q160 49 169 55'}
              fill="none"
              stroke="#593215"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* EYES — Open by default (watching cursor or train!), Laughing (^ ^) only during clap/typing, Shocked (O_O) on error */}
            {isLaughing ? (
              <g>
                <path
                  d="M90 78 Q102 64 114 78"
                  fill="none"
                  stroke="#2B1608"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M146 78 Q158 64 170 78"
                  fill="none"
                  stroke="#2B1608"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </g>
            ) : isShocked ? (
              <g>
                <circle cx="102" cy="76" r="12.5" fill="#FFFFFF" stroke="#2B1608" strokeWidth="2.2" />
                <circle cx="102" cy="76" r="4.5" fill="#1F1209" />
                <circle cx="100" cy="74" r="1.6" fill="#FFFFFF" />
                <circle cx="158" cy="76" r="12.5" fill="#FFFFFF" stroke="#2B1608" strokeWidth="2.2" />
                <circle cx="158" cy="76" r="4.5" fill="#1F1209" />
                <circle cx="156" cy="74" r="1.6" fill="#FFFFFF" />
              </g>
            ) : (
              <g className="animate-puppy-blink" style={{ transformOrigin: '130px 76px' }}>
                <ellipse cx="102" cy="75" rx="11.5" ry="13.5" fill="#1F1209" />
                <g
                  style={{
                    transform: `translate(${pupilX}px, ${pupilY}px)`,
                    transition: 'transform 160ms ease-out',
                  }}
                >
                  <circle cx="99" cy="70" r="4.8" fill="#FFFFFF" />
                  <circle cx="106" cy="80" r="2.1" fill="#FFFFFF" opacity="0.9" />
                </g>

                <ellipse cx="158" cy="75" rx="11.5" ry="13.5" fill="#1F1209" />
                <g
                  style={{
                    transform: `translate(${pupilX}px, ${pupilY}px)`,
                    transition: 'transform 160ms ease-out',
                  }}
                >
                  <circle cx="155" cy="70" r="4.8" fill="#FFFFFF" />
                  <circle cx="162" cy="80" r="2.1" fill="#FFFFFF" opacity="0.9" />
                </g>
              </g>
            )}

            {/* Rosy Cheeks */}
            <ellipse cx="88" cy="94" rx="11" ry="6.5" fill="url(#blushGlow)" />
            <ellipse cx="172" cy="94" rx="11" ry="6.5" fill="url(#blushGlow)" />

            {/* Shiny Nose */}
            <path
              d="M122 89 C122 85, 138 85, 138 89 C138 93.5, 133 97, 130 97 C127 97, 122 93.5, 122 89 Z"
              fill="#2B1608"
            />
            <ellipse cx="127" cy="88" rx="3" ry="1.3" fill="#FFFFFF" opacity="0.55" />

            {/* Mouth */}
            {isShocked ? (
              <ellipse cx="130" cy="107" rx="5.5" ry="6.5" fill="#FF7B93" stroke="#3B1D0A" strokeWidth="2.1" />
            ) : (
              <g>
                <path
                  d="M118 100 Q124 106 130 99 Q136 106 142 100"
                  fill="none"
                  stroke="#3B1D0A"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <path
                  d={isLaughing ? 'M122 101 C122 116, 138 116, 138 101 Z' : 'M124 102 C124 114, 136 114, 136 102 Z'}
                  fill="#FF7B93"
                  stroke="#3B1D0A"
                  strokeWidth="1.9"
                />
              </g>
            )}
          </g>
        </g>

        {/* LEFT PAW — Claps when New Shop clicked, covers eye on password, rests normally after */}
        <g
          className={clapping && !coverEyes ? 'animate-paw-clap-l' : undefined}
          style={
            clapping && !coverEyes
              ? { transformOrigin: '84px 175px' }
              : {
                  transform: coverEyes
                    ? 'translate(22px, -84px) rotate(8deg)'
                    : peekEye
                      ? 'translate(18px, -70px) rotate(5deg)'
                      : 'translate(0px, 0px) rotate(0deg)',
                  transformOrigin: '84px 175px',
                  transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
                }
          }
        >
          <path
            d="M66 275 C62 225, 65 154, 74 142 C77 137, 83 137, 85 142 C88 136, 94 136, 96 142 C100 140, 105 146, 103 160 C100 190, 97 235, 94 275 Z"
            fill="#FFFDF9"
            stroke="#593215"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M66 274 C63 230, 64 166, 70 154 C74 160, 75 215, 74 274 Z" fill="#F49A3B" />
          <ellipse cx="85" cy="159" rx="7.5" ry="5.5" fill="#F99EB1" />
          <circle cx="77" cy="148.5" r="2.6" fill="#F99EB1" />
          <circle cx="85" cy="146" r="2.8" fill="#F99EB1" />
          <circle cx="93" cy="148.5" r="2.6" fill="#F99EB1" />
        </g>

        {/* RIGHT PAW — Claps when New Shop clicked, covers eye on password, rests normally after */}
        <g
          className={clapping && !coverEyes ? 'animate-paw-clap-r' : undefined}
          style={
            clapping && !coverEyes
              ? { transformOrigin: '176px 175px' }
              : {
                  transform: coverEyes
                    ? 'translate(-22px, -84px) rotate(-8deg)'
                    : peekEye
                      ? 'translate(-8px, -26px) rotate(-4deg)'
                      : 'translate(0px, 0px) rotate(0deg)',
                  transformOrigin: '176px 175px',
                  transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
                }
          }
        >
          <path
            d="M194 275 C198 225, 195 154, 186 142 C183 137, 177 137, 175 142 C172 136, 166 136, 164 142 C160 140, 155 146, 157 160 C160 190, 163 235, 166 275 Z"
            fill="#FFFDF9"
            stroke="#593215"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M194 274 C197 230, 196 166, 190 154 C186 160, 185 215, 186 274 Z" fill="#F49A3B" />
          <ellipse cx="175" cy="159" rx="7.5" ry="5.5" fill="#F99EB1" />
          <circle cx="167" cy="148.5" r="2.6" fill="#F99EB1" />
          <circle cx="175" cy="146" r="2.8" fill="#F99EB1" />
          <circle cx="183" cy="148.5" r="2.6" fill="#F99EB1" />
        </g>

        {/* MALGADI TOY TRAIN WITH WELCOME BANNER (rolls smoothly from left -> right across the card edge!) */}
        {trainActive && (
          <g className="animate-malgadi">
            {/* Steam puffs */}
            <circle cx="165" cy="118" r="4" fill="#E5E7EB" opacity="0.8" />
            <circle cx="155" cy="111" r="5.5" fill="#E5E7EB" opacity="0.6" />

            {/* Carriage with WELCOME! banner */}
            <rect x="44" y="128" width="96" height="24" rx="5" fill="#4F6D5F" stroke="#2B1608" strokeWidth="1.8" />
            <text
              x="92"
              y="144"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10.5"
              fontWeight="800"
              letterSpacing="1.4"
            >
              WELCOME!
            </text>
            {/* Coupling */}
            <line x1="140" y1="146" x2="148" y2="146" stroke="#2B1608" strokeWidth="2.5" />

            {/* Engine (Malgadi) */}
            <rect x="148" y="126" width="38" height="26" rx="4" fill="#F25533" stroke="#2B1608" strokeWidth="1.8" />
            <rect x="150" y="116" width="16" height="12" rx="2" fill="#FBB24C" stroke="#2B1608" strokeWidth="1.6" />
            <rect x="174" y="118" width="6" height="8" rx="1" fill="#2B1608" />
            {/* Wheels */}
            <circle cx="62" cy="154" r="5.5" fill="#141414" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="122" cy="154" r="5.5" fill="#141414" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="158" cy="154" r="5.5" fill="#141414" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="177" cy="154" r="5.5" fill="#141414" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>
        )}
      </svg>
    </div>
  );
};

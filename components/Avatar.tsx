'use client';

import { useId } from 'react';
import {
  decodeAvatar,
  type AvatarConfig,
  type Shape,
  type EyeStyle,
  type MouthStyle,
  type Accessory,
  type Palette,
} from '@/lib/avatar';

interface Props extends AvatarConfig {
  size?: number;
  className?: string;
}

export function Avatar({ color, eyes, mouth, size = 56, className = '' }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const decoded = decodeAvatar({ color, eyes, mouth });
  const gradId = `av-grad-${uid}`;
  const clipId = `av-clip-${uid}`;
  const skinFill = decoded.gradient === 'solid' ? decoded.palette.from : `url(#${gradId})`;

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Avatar"
    >
      <defs>
        {decoded.gradient === 'diagonal' && (
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={decoded.palette.from} />
            <stop offset="100%" stopColor={decoded.palette.to} />
          </linearGradient>
        )}
        {decoded.gradient === 'radial' && (
          <radialGradient id={gradId} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor={decoded.palette.to} />
            <stop offset="100%" stopColor={decoded.palette.from} />
          </radialGradient>
        )}
        {decoded.gradient === 'duo' && (
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={decoded.palette.from} />
            <stop offset="49.9%" stopColor={decoded.palette.from} />
            <stop offset="50%" stopColor={decoded.palette.to} />
            <stop offset="100%" stopColor={decoded.palette.to} />
          </linearGradient>
        )}
        <clipPath id={clipId}>
          <ShapeBody shape={decoded.shape} fill="#000" />
        </clipPath>
      </defs>

      <ShapeBody shape={decoded.shape} fill={skinFill} />

      <g clipPath={`url(#${clipId})`}>
        <ellipse cx={35} cy={26} rx={30} ry={18} fill="#ffffff" opacity={0.14} />
      </g>

      <EyesLayer eye={decoded.eye} hidden={decoded.accessory === 'shades'} />
      <MouthLayer mouth={decoded.mouth} />
      <AccessoryLayer accessory={decoded.accessory} palette={decoded.palette} />
    </svg>
  );
}

function ShapeBody({ shape, fill }: { shape: Shape; fill: string }) {
  switch (shape) {
    case 'circle':
      return <circle cx={50} cy={50} r={46} fill={fill} />;
    case 'squircle':
      return <rect x={6} y={6} width={88} height={88} rx={26} fill={fill} />;
    case 'hexagon':
      return <polygon points="50,5 91,27.5 91,72.5 50,95 9,72.5 9,27.5" fill={fill} />;
    case 'diamond':
      return (
        <rect
          x={20}
          y={20}
          width={60}
          height={60}
          rx={14}
          fill={fill}
          transform="rotate(45 50 50)"
        />
      );
    default:
      return (
        <path
          d="M50 6C69 6 91 17 93 41C95 66 78 94 50 94C23 94 6 68 8 43C10 19 31 6 50 6Z"
          fill={fill}
        />
      );
  }
}

function starPath(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.42;
    pts.push(`${(cx + Math.cos(angle) * radius).toFixed(1)},${(cy + Math.sin(angle) * radius).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

function heartPath(cx: number, cy: number, s: number) {
  return `M${cx} ${cy + s * 0.35}
    C ${cx - s} ${cy - s * 0.3} ${cx - s * 0.4} ${cy - s} ${cx} ${cy - s * 0.25}
    C ${cx + s * 0.4} ${cy - s} ${cx + s} ${cy - s * 0.3} ${cx} ${cy + s * 0.35} Z`;
}

function EyesLayer({ eye, hidden }: { eye: EyeStyle; hidden: boolean }) {
  if (hidden) return null;
  const dark = '#1a1523';
  const pos: [number, number][] = [
    [35, 42],
    [65, 42],
  ];

  switch (eye) {
    case 'round':
      return (
        <>
          {pos.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={8} fill="#fff" />
              <circle cx={x + 1.5} cy={y + 1.5} r={4.5} fill={dark} />
              <circle cx={x - 1} cy={y - 1} r={1.4} fill="#fff" />
            </g>
          ))}
        </>
      );
    case 'wink':
      return (
        <>
          <circle cx={pos[0][0]} cy={pos[0][1]} r={6} fill={dark} />
          <path
            d={`M${pos[1][0] - 7} ${pos[1][1]} Q ${pos[1][0]} ${pos[1][1] + 6} ${pos[1][0] + 7} ${pos[1][1]}`}
            stroke={dark}
            strokeWidth={3.5}
            strokeLinecap="round"
            fill="none"
          />
        </>
      );
    case 'sleepy':
      return (
        <>
          {pos.map(([x, y], i) => (
            <path
              key={i}
              d={`M${x - 7} ${y} Q ${x} ${y + 5} ${x + 7} ${y}`}
              stroke={dark}
              strokeWidth={3.5}
              strokeLinecap="round"
              fill="none"
            />
          ))}
        </>
      );
    case 'star':
      return (
        <>
          {pos.map(([x, y], i) => (
            <path key={i} d={starPath(x, y, 7)} fill="#FFD93D" stroke={dark} strokeWidth={1} />
          ))}
        </>
      );
    case 'heart':
      return (
        <>
          {pos.map(([x, y], i) => (
            <path key={i} d={heartPath(x, y, 6.5)} fill="#FF4D6D" />
          ))}
        </>
      );
    default:
      return (
        <>
          {pos.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={5.5} fill={dark} />
          ))}
        </>
      );
  }
}

function MouthLayer({ mouth }: { mouth: MouthStyle }) {
  const dark = '#1a1523';
  switch (mouth) {
    case 'grin':
      return (
        <g>
          <path d="M34 60 Q50 78 66 60 Q50 70 34 60 Z" fill={dark} />
          <rect x="40" y="60" width="20" height="5" rx="2" fill="#fff" />
        </g>
      );
    case 'smirk':
      return (
        <path d="M38 62 Q52 68 60 58" stroke={dark} strokeWidth={3.5} strokeLinecap="round" fill="none" />
      );
    case 'o':
      return <ellipse cx={50} cy={64} rx={7} ry={9} fill={dark} />;
    case 'cat':
      return (
        <path
          d="M36 58 Q43 66 50 58 Q57 66 64 58"
          stroke={dark}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      );
    case 'tongue':
      return (
        <g>
          <path d="M37 58 Q50 70 63 58" stroke={dark} strokeWidth={3.5} strokeLinecap="round" fill="none" />
          <ellipse cx={50} cy={68} rx={5.5} ry={6.5} fill="#FF6B8A" />
        </g>
      );
    default:
      return <path d="M38 59 Q50 70 62 59" stroke={dark} strokeWidth={3.5} strokeLinecap="round" fill="none" />;
  }
}

function AccessoryLayer({ accessory, palette }: { accessory: Accessory; palette: Palette }) {
  switch (accessory) {
    case 'headphones':
      return (
        <g>
          <path d="M14 46 Q50 -8 86 46" stroke="#22202b" strokeWidth={7} fill="none" strokeLinecap="round" />
          <rect x="6" y="38" width="15" height="24" rx="7" fill="#22202b" />
          <rect x="79" y="38" width="15" height="24" rx="7" fill="#22202b" />
          <rect x="9" y="42" width="9" height="16" rx="4" fill={palette.from} />
          <rect x="82" y="42" width="9" height="16" rx="4" fill={palette.from} />
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d="M10 40 Q50 -6 90 40 L90 48 Q50 22 10 48 Z" fill="#22202b" />
          <rect x="4" y="40" width="30" height="10" rx="5" fill="#22202b" />
        </g>
      );
    case 'shades':
      return (
        <g>
          <rect x="25" y="36" width="22" height="15" rx="6" fill="#15121c" />
          <rect x="53" y="36" width="22" height="15" rx="6" fill="#15121c" />
          <rect x="47" y="41" width="6" height="3" fill="#15121c" />
          <rect x="29" y="39" width="7" height="4" rx="2" fill="#ffffff55" />
          <rect x="57" y="39" width="7" height="4" rx="2" fill="#ffffff55" />
        </g>
      );
    case 'bow':
      return (
        <g transform="translate(50 10)">
          <path d="M0 0 L-14 -8 L-14 8 Z" fill="#F72585" />
          <path d="M0 0 L14 -8 L14 8 Z" fill="#F72585" />
          <circle cx={0} cy={0} r={4} fill="#C2185B" />
        </g>
      );
    case 'party':
      return (
        <g transform="rotate(-8 50 50)">
          <path d="M50 -18 L66 16 L34 16 Z" fill={palette.to} stroke={palette.from} strokeWidth={2} />
          <circle cx={50} cy={-18} r={5} fill="#fff" />
          <rect x="38" y="4" width="24" height="3" fill="#ffffff88" />
        </g>
      );
    default:
      return null;
  }
}

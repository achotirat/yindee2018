import type { DesignState } from './design-state';
import { getBottleTemplate } from './bottle-templates';
import { SCENES } from './scenes';

const SCENE_SIZE = 1080;
const BOTTLE_AREA_H = 660;
const BOTTLE_BOTTOM_Y = 980;

export function labelFontSize(name: string, rectW: number): number {
  const fit = Math.floor((rectW - 24) / (Math.max(1, name.length) * 0.72));
  return Math.max(14, Math.min(34, fit));
}

export function BottleScene({ design, idPrefix = 'bs' }: { design: DesignState; idPrefix?: string }) {
  const scene = SCENES.find((s) => s.id === design.scene) ?? SCENES[0];
  const tpl = getBottleTemplate(design.bottle);
  const scale = BOTTLE_AREA_H / tpl.viewBox.h;
  const x0 = SCENE_SIZE / 2 - (tpl.viewBox.w * scale) / 2;
  const y0 = BOTTLE_BOTTOM_Y - tpl.viewBox.h * scale;
  const bgId = `${idPrefix}-bg`;
  const clipId = `${idPrefix}-clip`;
  const label = tpl.labelRect;
  const labelText = design.brandName || 'โลโก้ของคุณ';
  const labelTextFill = design.brandName ? '#3D3226' : '#9CA3AF';
  const fs = labelFontSize(labelText, label.w);
  const labelCx = label.x + label.w / 2;
  const labelCy = label.y + label.h / 2;

  return (
    <svg
      viewBox={`0 0 ${SCENE_SIZE} ${SCENE_SIZE}`}
      role="img"
      aria-label="ตัวอย่างขวดพร้อมแบรนด์ของคุณ"
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={scene.bgFrom} />
          <stop offset="100%" stopColor={scene.bgTo} />
        </linearGradient>
        <clipPath id={clipId}>
          <path d={tpl.glassPath} />
        </clipPath>
      </defs>

      {/* scene background + soft accents */}
      <rect width={SCENE_SIZE} height={SCENE_SIZE} fill={`url(#${bgId})`} />
      <circle cx="160" cy="820" r="150" fill={scene.accentColor} opacity="0.45" />
      <circle cx="940" cy="380" r="110" fill={scene.accentColor} opacity="0.35" />
      <circle cx="890" cy="900" r="60" fill={scene.accentColor} opacity="0.5" />

      {/* ad headline + tagline */}
      {design.brandName && (
        <text
          x={SCENE_SIZE / 2}
          y={150}
          textAnchor="middle"
          fontSize="76"
          fontWeight="700"
          fill={scene.textColor}
        >
          {design.brandName}
        </text>
      )}
      {design.tagline && (
        <text
          x={SCENE_SIZE / 2}
          y={218}
          textAnchor="middle"
          fontSize="32"
          fill={scene.textColor}
          opacity="0.75"
        >
          {design.tagline}
        </text>
      )}

      {/* floor shadow */}
      <ellipse cx={SCENE_SIZE / 2} cy={BOTTLE_BOTTOM_Y + 8} rx="250" ry="26" fill="#000000" opacity={scene.shadowOpacity} />

      {/* bottle */}
      <g transform={`translate(${x0} ${y0}) scale(${scale})`}>
        {/* liquid: a rect clipped to the bottle silhouette */}
        <g clipPath={`url(#${clipId})`}>
          <rect
            x="0"
            y={tpl.liquidTopY}
            width={tpl.viewBox.w}
            height={tpl.viewBox.h - tpl.liquidTopY}
            fill={design.liquidColor}
            opacity="0.9"
          />
          <ellipse {...tpl.meniscus} fill="#FFFFFF" opacity="0.18" />
        </g>
        {/* glass tint + outline */}
        <path d={tpl.glassPath} fill="#FFFFFF" opacity="0.08" />
        <path d={tpl.glassPath} fill="none" stroke="rgba(30,40,50,0.4)" strokeWidth="3" />
        {/* shine */}
        <rect
          x={tpl.highlight.x}
          y={tpl.highlight.y}
          width={tpl.highlight.w}
          height={tpl.highlight.h}
          rx={tpl.highlight.rx}
          fill="#FFFFFF"
          opacity="0.35"
        />
        {/* cap */}
        <path d={tpl.capPath} fill="#C8CCD0" stroke="rgba(30,40,50,0.4)" strokeWidth="2.5" />

        {/* label */}
        <rect
          x={label.x}
          y={label.y}
          width={label.w}
          height={label.h}
          rx={label.rx}
          fill="#FFFFFF"
          opacity="0.96"
          stroke="rgba(30,40,50,0.15)"
        />
        {design.logoImage ? (
          <image
            href={design.logoImage}
            x={label.x + 14}
            y={label.y + 14}
            width={label.w - 28}
            height={label.h - 28}
            preserveAspectRatio="xMidYMid meet"
          />
        ) : (
          <LabelText
            text={labelText}
            fill={labelTextFill}
            fontSize={fs}
            cx={labelCx}
            cy={labelCy}
            style={design.textStyle}
            label={label}
            accent={design.liquidColor}
          />
        )}
      </g>
    </svg>
  );
}

function LabelText({
  text,
  fill,
  fontSize,
  cx,
  cy,
  style,
  label,
  accent,
}: {
  text: string;
  fill: string;
  fontSize: number;
  cx: number;
  cy: number;
  style: DesignState['textStyle'];
  label: { x: number; y: number; w: number; h: number; rx: number };
  accent: string;
}) {
  const common = {
    x: cx,
    y: cy,
    textAnchor: 'middle' as const,
    dominantBaseline: 'central' as const,
    fontSize,
  };
  if (style === 'classic') {
    return (
      <>
        <rect x={label.x + 8} y={label.y + 8} width={label.w - 16} height={label.h - 16} rx={label.rx - 4} fill="none" stroke={fill} strokeWidth="1.5" opacity="0.5" />
        <rect x={label.x + 14} y={label.y + 14} width={label.w - 28} height={label.h - 28} rx={label.rx - 8} fill="none" stroke={fill} strokeWidth="0.75" opacity="0.4" />
        <text {...common} fontWeight="700" letterSpacing="1" fill={fill}>
          {text}
        </text>
      </>
    );
  }
  if (style === 'modern') {
    return (
      <>
        <text {...common} fontWeight="500" letterSpacing="3" fill={fill}>
          {text}
        </text>
        <line x1={cx - label.w * 0.2} y1={cy + fontSize} x2={cx + label.w * 0.2} y2={cy + fontSize} stroke={fill} strokeWidth="1.5" opacity="0.6" />
      </>
    );
  }
  // fun: dark pill behind white text, slight tilt; accent keeps the liquid color visible
  return (
    <g transform={`rotate(-3 ${cx} ${cy})`}>
      <rect x={label.x + 12} y={cy - fontSize} width={label.w - 24} height={fontSize * 2} rx={fontSize} fill="#26261F" />
      <circle cx={label.x + 12 + fontSize} cy={cy} r={fontSize * 0.35} fill={accent} />
      <text {...common} fontWeight="700" fill="#FFFFFF">
        {text}
      </text>
    </g>
  );
}

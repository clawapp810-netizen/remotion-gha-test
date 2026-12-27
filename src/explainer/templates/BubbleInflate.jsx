// BubbleInflate -- gelembung besar yang terus mengembang pelan (metafora "bubble"),
// berlabel di tengah, plus chip keterangan yang muncul mengikuti narasi di bawahnya.
// Generik: teks lewat `params`, warna lewat `palette`.
//
// Gerak: gelembung pop masuk, mengembang sepanjang scene, permukaannya beriak dan kilau
// berputar; partikel kecil mengorbit; chip pop bergantian, chip terbaru berdenyut.
//
// params: { title?, label, sub?, tags?:[{text, at?}], footnote? }
//   at = frame lokal chip muncul (default 30 + i*20)
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, enterStyle } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const BubbleInflate = ({ width, height, durationInFrames, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, label = "", sub, tags = [], footnote } = params;
  const text = palette.text || "#FFFFFF";
  const hi = palette.highlight || "#FACC15";
  const bad = palette.bad || "#F97316";
  const portrait = width < height;

  const D = Math.min(height * (portrait ? 0.3 : 0.38), width * 0.66);
  const grow = interpolate(frame, [0, Math.max(30, durationInFrames - 15)], [0.72, 1], CLAMP);
  const pop = Math.min(1.08, popAt(frame, 0, fps, 11));
  const R = 100;
  const pts = Array.from({ length: 64 }).map((_, i) => {
    const a = (i / 64) * Math.PI * 2;
    const r = R + 2.2 * Math.sin(3 * a + frame / 11) + 1.4 * Math.sin(5 * a - frame / 14);
    return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
  });
  const starts = tags.map((t, i) => t.at ?? 30 + i * 20);
  let latest = -1;
  starts.forEach((s, i) => {
    if (frame >= s && (latest < 0 || s >= starts[latest])) latest = i;
  });
  const labelFs = Math.min(D * 0.24, (D * 0.82) / (Math.max(1, label.length) * 0.62));

  return (
    <Stage width={width} height={height} gap={0.022}>
      <Title height={height} color={text} size={portrait ? 0.032 : 0.046}>{title}</Title>
      <div style={{ position: "relative", width: D, height: D, transform: `translateY(${idleY(frame, height, 0, 0.008)}px) scale(${pop * grow})` }}>
        <svg width={D} height={D} viewBox="-115 -115 230 230" style={{ overflow: "visible" }}>
          <polygon points={pts.join(" ")} fill={hi} fillOpacity="0.14" stroke={hi} strokeWidth="3" />
          <g transform={`rotate(${frame * 0.9})`}>
            <path d="M -74 -30 A 80 80 0 0 1 -30 -74" stroke={text} strokeOpacity="0.75" strokeWidth="7" fill="none" strokeLinecap="round" />
          </g>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = frame / 45 + i * 1.256;
            return <circle key={i} cx={Math.cos(a) * 111} cy={Math.sin(a) * 111} r={2.5 + (i % 3)} fill={i % 2 ? bad : hi} opacity="0.8" />;
          })}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: sansFont, textAlign: "center" }}>
          <div style={{ color: text, fontWeight: 800, fontSize: labelFs, lineHeight: 1.1, transform: `scale(${idleScale(frame, 1, 0.025)})` }}>{label}</div>
          {sub && <div style={{ color: hi, fontWeight: 700, fontSize: D * 0.075, marginTop: D * 0.02, maxWidth: D * 0.74, lineHeight: 1.2 }}>{sub}</div>}
        </div>
      </div>
      {tags.length > 0 && (
        <div style={{ display: "flex", flexDirection: portrait ? "column" : "row", alignItems: "center", justifyContent: "center", gap: height * 0.014 }}>
          {tags.map((t, i) => (
            <div key={i} style={{ ...enterStyle(frame, starts[i], fps, 26) }}>
              <div
                style={{
                  border: `${Math.max(3, height * 0.004)}px solid ${i === latest ? hi : "rgba(255,255,255,0.35)"}`,
                  borderRadius: height * 0.05,
                  padding: `${height * 0.009}px ${height * 0.022}px`,
                  color: text,
                  fontFamily: sansFont,
                  fontWeight: 700,
                  fontSize: height * (portrait ? 0.024 : 0.032),
                  transform: `translateY(${idleY(frame, height, i + 1, 0.004)}px) scale(${i === latest ? idleScale(frame, i, 0.03) : 1})`,
                  whiteSpace: "nowrap",
                }}
              >
                {t.text}
              </div>
            </div>
          ))}
        </div>
      )}
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};

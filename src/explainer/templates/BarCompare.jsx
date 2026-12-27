// BarCompare -- batang horizontal yang tumbuh sebanding nilainya, muncul mengikuti narasi,
// plus lencana kesimpulan (mis. "7-8x lipat"). Semua batang satu skala.
// Generik: teks/angka lewat `params`, warna lewat `palette`.
//
// Gerak: batang tumbuh dari kiri dgn ease-out, kilau menyapu terus, lencana pop + berdenyut.
//
// params: { title?, bars:[{label, value, display, at?, tone?:"hi"|"ok"|"bad"}], max?,
//           badge?:{text, at?}, footnote? }   (at = frame lokal)
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, enterStyle } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const BarCompare = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, bars = [], max, badge, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const tones = { hi: palette.highlight || "#FACC15", ok: palette.ok || "#22C55E", bad: palette.bad || "#F97316" };
  const portrait = width < height;
  const W = width * (portrait ? 0.84 : 0.72);
  const barH = height * (portrait ? 0.04 : 0.075);
  const top = max || Math.max(1, ...bars.map((b) => b.value || 0));
  const fs = portrait ? width * 0.038 : height * 0.036;

  return (
    <Stage width={width} height={height} gap={0.035}>
      <Title height={height} color={text} size={portrait ? 0.03 : 0.046}>{title}</Title>
      <div style={{ width: W, display: "flex", flexDirection: "column", gap: height * 0.035, fontFamily: sansFont }}>
        {bars.map((b, i) => {
          const start = b.at ?? 8 + i * 30;
          const g = interpolate(frame, [start, start + 26], [0, 1], CLAMP);
          const ease = 1 - Math.pow(1 - g, 3);
          const color = tones[b.tone] || tones.hi;
          const sweep = ((frame + i * 25) % 80) / 80;
          return (
            <div key={i} style={{ ...enterStyle(frame, start, fps, 22) }}>
              <div style={{ transform: `translateY(${idleY(frame, height, i, 0.003)}px)` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: height * 0.008 }}>
                  <div style={{ color: text, fontWeight: 700, fontSize: fs }}>{b.label}</div>
                  <div style={{ color, fontWeight: 800, fontSize: fs * 1.45 }}>{b.display}</div>
                </div>
                <div style={{ height: barH, background: "rgba(255,255,255,0.1)" }}>
                  <div style={{ position: "relative", height: "100%", width: `${((b.value || 0) / top) * 100 * ease}%`, background: color, overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: 0, bottom: 0, left: `${-30 + 150 * sweep}%`, width: "24%", background: "linear-gradient(100deg, rgba(255,255,255,0), rgba(255,255,255,0.45), rgba(255,255,255,0))" }} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {badge && (
        <div style={{ ...enterStyle(frame, badge.at ?? 70, fps, 30) }}>
          <div style={{ background: tones.hi, color: ink, fontFamily: sansFont, fontWeight: 800, fontSize: fs * 1.35, padding: `${height * 0.012}px ${height * 0.028}px`, transform: `translateY(${idleY(frame, height, 4, 0.004)}px) scale(${idleScale(frame, 1, 0.035)})`, textAlign: "center" }}>
            {badge.text}
          </div>
        </div>
      )}
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};

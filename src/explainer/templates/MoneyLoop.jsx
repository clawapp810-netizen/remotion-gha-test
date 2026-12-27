// MoneyLoop -- dua pihak yang saling mengalirkan sesuatu (dana/barang): simpul kiri & kanan,
// busur atas (A -> B) dan busur bawah (B -> A) dengan titik yang terus mengalir.
// Generik: teks lewat `params`, warna lewat `palette`.
//
// Gerak: simpul pop masuk, busur tergambar saat `at`-nya, titik mengalir tanpa henti,
// teks tengah pop + berdenyut.
//
// params: { title?, a:{label}, b:{label}, forward:{text, at?}, back:{text, at?},
//           center?:{text, at?}, footnote? }   (at = frame lokal)
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, enterStyle } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

const PERIOD = 66;

export const MoneyLoop = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, a = {}, b = {}, forward = {}, back = {}, center, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const hi = palette.highlight || "#FACC15";
  const ok = palette.ok || "#22C55E";
  const bad = palette.bad || "#F97316";
  const portrait = width < height;

  const W = width * 0.84;
  const H = height * (portrait ? 0.3 : 0.38);
  const node = Math.min(H * 0.5, W * 0.24);
  const y = H / 2;
  const x1 = node / 2;
  const x2 = W - node / 2;
  const fs = portrait ? width * 0.036 : height * 0.036;
  const lift = H * 0.36;
  const arc = (dir) =>
    dir > 0
      ? { p0: [x1, y - node / 2], c: [W / 2, y - node / 2 - lift], p1: [x2, y - node / 2] }
      : { p0: [x2, y + node / 2], c: [W / 2, y + node / 2 + lift], p1: [x1, y + node / 2] };
  const at = (s, t) => [0, 1].map((k) => (1 - t) * (1 - t) * s.p0[k] + 2 * (1 - t) * t * s.c[k] + t * t * s.p1[k]);

  const flows = [
    { ...forward, at: forward.at ?? 14, shape: arc(1), color: ok },
    { ...back, at: back.at ?? 40, shape: arc(-1), color: bad },
  ];

  const Label = ({ f }) => (
    <div style={{ ...enterStyle(frame, f.at, fps, 18), color: f.color, fontFamily: sansFont, fontWeight: 800, fontSize: fs, textAlign: "center", minHeight: fs * 1.3, maxWidth: W }}>
      {f.text}
    </div>
  );

  return (
    <Stage width={width} height={height} gap={0.012}>
      <Title height={height} color={text} size={portrait ? 0.03 : 0.044}>{title}</Title>
      <Label f={flows[0]} />
      <div style={{ position: "relative", width: W, height: H }}>
        <svg width={W} height={H} style={{ overflow: "visible", position: "absolute" }}>
          {flows.map((f, i) => {
            const p = interpolate(frame, [f.at, f.at + 20], [0, 1], CLAMP);
            if (p <= 0) return null;
            const s = f.shape;
            const line = Array.from({ length: 41 }).map((_, j) => at(s, (j / 40) * p).join(",")).join(" ");
            const tip = at(s, p);
            const prev = at(s, Math.max(0, p - 0.04));
            const ang = (Math.atan2(tip[1] - prev[1], tip[0] - prev[0]) * 180) / Math.PI;
            const head = H * 0.04;
            return (
              <g key={i}>
                <polyline points={line} fill="none" stroke={f.color} strokeWidth={H * 0.012} strokeLinecap="round" />
                <path d={`M ${-head} ${-head * 0.8} L 0 0 L ${-head} ${head * 0.8}`} transform={`translate(${tip[0]} ${tip[1]}) rotate(${ang})`} fill="none" stroke={f.color} strokeWidth={H * 0.014} strokeLinecap="round" strokeLinejoin="round" />
                {p >= 1 &&
                  [0, 1, 2].map((d) => {
                    const t = ((frame - f.at + (d * PERIOD) / 3) % PERIOD) / PERIOD;
                    const [cx, cy] = at(s, t);
                    return <circle key={d} cx={cx} cy={cy} r={H * 0.026} fill={f.color} opacity={Math.sin(Math.PI * t)} />;
                  })}
              </g>
            );
          })}
        </svg>
        {[{ d: a, x: x1 }, { d: b, x: x2 }].map((n, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: n.x - node / 2,
              top: y - node / 2,
              width: node,
              height: node,
              borderRadius: "50%",
              border: `${Math.max(3, H * 0.012)}px solid ${hi}`,
              background: "rgba(255,255,255,0.1)",
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: text,
              fontFamily: sansFont,
              fontWeight: 800,
              fontSize: Math.min(node * 0.22, (node * 0.82) / (Math.max(1, (n.d.label || "").length) * 0.62)),
              transform: `translateY(${idleY(frame, height, i, 0.006)}px) scale(${Math.min(1.1, popAt(frame, i * 6, fps, 11)) * idleScale(frame, i, 0.02)})`,
            }}
          >
            {n.d.label}
          </div>
        ))}
        {center && (
          <div style={{ position: "absolute", left: node + W * 0.02, right: node + W * 0.02, top: y - fs, ...enterStyle(frame, center.at ?? 70, fps, 16) }}>
            <div style={{ color: hi, fontFamily: sansFont, fontWeight: 800, fontSize: fs * 1.25, textAlign: "center", transform: `scale(${idleScale(frame, 2, 0.04)})` }}>{center.text}</div>
          </div>
        )}
      </div>
      <Label f={flows[1]} />
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};

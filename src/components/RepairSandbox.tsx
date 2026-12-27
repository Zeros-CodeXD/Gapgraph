import React, { useEffect, useState } from 'react';
import type { ConceptNode, MotionMode, NodeEvaluation } from '../engine/types';
import {
  IconArrowLeft,
  IconCheck,
  IconPause,
  IconPlay,
  IconRotateCcw,
  IconXCircle,
} from './Icons';

interface RepairSandboxProps {
  node: ConceptNode;
  evaluation: NodeEvaluation;
  onClose: () => void;
  onNodeRepaired: (nodeId: string) => void;
}

const AreaModelLab: React.FC = () => {
  const [a, setA] = useState(4);
  const [b, setB] = useState(2);
  const [compareWrong, setCompareWrong] = useState(true);

  const total = a + b;
  const maxPx = 220;
  const aPx = Math.round((a / total) * maxPx);
  const bPx = maxPx - aPx;
  const originX = 65;
  const originY = 48;

  const exactVal = total * total;
  const wrongVal = a * a + b * b;
  const missingGap = 2 * a * b;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 flex justify-center bg-paper border border-line rounded-md p-4">
        <svg viewBox="0 0 360 315" className="w-full max-w-[360px] h-auto select-none">
          {/* Top dimension labels */}
          <text x={originX + aPx / 2} y={34} textAnchor="middle" fontSize="13" fontFamily="ui-monospace, monospace" fill="#14181f">
            a = {a}
          </text>
          <text x={originX + aPx + bPx / 2} y={34} textAnchor="middle" fontSize="13" fontFamily="ui-monospace, monospace" fill="#525d6e">
            b = {b}
          </text>
          {/* Left dimension labels */}
          <text x={originX - 14} y={originY + aPx / 2 + 4} textAnchor="end" fontSize="13" fontFamily="ui-monospace, monospace" fill="#14181f">
            {a}
          </text>
          <text x={originX - 14} y={originY + aPx + bPx / 2 + 4} textAnchor="end" fontSize="13" fontFamily="ui-monospace, monospace" fill="#525d6e">
            {b}
          </text>

          {/* a^2 block */}
          <rect x={originX} y={originY} width={aPx} height={aPx} fill="#eefaf2" stroke="#15803d" strokeWidth="1.5" />
          {aPx >= 50 ? (
            <text x={originX + aPx / 2} y={originY + aPx / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill="#15803d" fontFamily="ui-monospace, monospace">
              a² = {a * a}
            </text>
          ) : aPx >= 26 ? (
            <text x={originX + aPx / 2} y={originY + aPx / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="600" fill="#15803d" fontFamily="ui-monospace, monospace">
              {a * a}
            </text>
          ) : null}

          {/* ab top-right block */}
          <rect
            x={originX + aPx}
            y={originY}
            width={bPx}
            height={aPx}
            fill={compareWrong ? '#fef2f2' : '#fef7e6'}
            stroke={compareWrong ? '#b91c1c' : '#b45309'}
            strokeWidth="1.5"
            strokeDasharray={compareWrong ? '4 2' : undefined}
          />
          {bPx >= 52 && aPx >= 36 ? (
            <text
              x={originX + aPx + bPx / 2}
              y={originY + aPx / 2 + 4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill={compareWrong ? '#b91c1c' : '#b45309'}
              fontFamily="ui-monospace, monospace"
            >
              ab={a * b}
            </text>
          ) : bPx >= 28 && aPx >= 24 ? (
            <text
              x={originX + aPx + bPx / 2}
              y={originY + aPx / 2 + 4}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill={compareWrong ? '#b91c1c' : '#b45309'}
              fontFamily="ui-monospace, monospace"
            >
              {a * b}
            </text>
          ) : null}

          {/* ab bottom-left block */}
          <rect
            x={originX}
            y={originY + aPx}
            width={aPx}
            height={bPx}
            fill={compareWrong ? '#fef2f2' : '#fef7e6'}
            stroke={compareWrong ? '#b91c1c' : '#b45309'}
            strokeWidth="1.5"
            strokeDasharray={compareWrong ? '4 2' : undefined}
          />
          {aPx >= 52 && bPx >= 34 ? (
            <text
              x={originX + aPx / 2}
              y={originY + aPx + bPx / 2 + 4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill={compareWrong ? '#b91c1c' : '#b45309'}
              fontFamily="ui-monospace, monospace"
            >
              ab={a * b}
            </text>
          ) : aPx >= 28 && bPx >= 24 ? (
            <text
              x={originX + aPx / 2}
              y={originY + aPx + bPx / 2 + 4}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill={compareWrong ? '#b91c1c' : '#b45309'}
              fontFamily="ui-monospace, monospace"
            >
              {a * b}
            </text>
          ) : null}

          {/* b^2 block */}
          <rect x={originX + aPx} y={originY + aPx} width={bPx} height={bPx} fill="#f1f5f9" stroke="#64748b" strokeWidth="1.5" />
          {bPx >= 52 ? (
            <text x={originX + aPx + bPx / 2} y={originY + aPx + bPx / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="#14181f" fontFamily="ui-monospace, monospace">
              b²={b * b}
            </text>
          ) : bPx >= 26 ? (
            <text x={originX + aPx + bPx / 2} y={originY + aPx + bPx / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="600" fill="#14181f" fontFamily="ui-monospace, monospace">
              {b * b}
            </text>
          ) : null}

          {/* Bottom summary caption inside SVG */}
          <text x={180} y={294} textAnchor="middle" fontSize="12" fontFamily="ui-monospace, monospace" fill="#14181f">
            ({a} + {b})² = {exactVal}  ·  a² + b² = {wrongVal}
          </text>
        </svg>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <p className="text-sm text-ink leading-relaxed">
          Drag <span className="font-mono">a</span> and <span className="font-mono">b</span> to inspect how a square of side <span className="font-mono">(a + b)</span> splits into four regions. Dropping the two <span className="font-mono">ab</span> rectangles leaves a real geometric hole.
        </p>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs font-mono text-muted mb-1">
              <span>Side a</span>
              <span className="text-ink tabular-nums">{a}</span>
            </div>
            <input type="range" min={1} max={6} value={a} onChange={(e) => setA(Number(e.target.value))} className="studio-slider w-full" />
          </div>
          <div>
            <div className="flex justify-between text-xs font-mono text-muted mb-1">
              <span>Side b</span>
              <span className="text-ink tabular-nums">{b}</span>
            </div>
            <input type="range" min={1} max={6} value={b} onChange={(e) => setB(Number(e.target.value))} className="studio-slider w-full" />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={compareWrong}
            onChange={(e) => setCompareWrong(e.target.checked)}
            className="w-4 h-4 accent-[#14181f]"
          />
          Highlight missing <span className="font-mono">2ab</span> region vs. <span className="font-mono">a² + b²</span>
        </label>

        <div className="bg-paper border border-line rounded-md p-3 font-mono text-xs space-y-1 tabular-nums">
          <div className="flex justify-between">
            <span className="text-muted">Exact (a + b)²:</span>
            <span className="text-mastered font-semibold">{exactVal} sq units</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Shortcut a² + b²:</span>
            <span className="text-ink">{wrongVal} sq units</span>
          </div>
          <div className="flex justify-between border-t border-line pt-1">
            <span className="text-gap">Missing 2ab gap:</span>
            <span className="text-gap font-semibold">-{missingGap} sq units</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const NumberLineFlipLab: React.FC = () => {
  const [x, setX] = useState(-2);
  const [y, setY] = useState(3);
  const [multiplier, setMultiplier] = useState<number>(-1);

  const sx = x * multiplier;
  const sy = y * multiplier;
  const origRel = x < y ? '<' : x > y ? '>' : '=';
  const newRel = sx < sy ? '<' : sx > sy ? '>' : '=';
  const flipped = multiplier < 0 && x !== y;

  const mapX = (val: number) => 30 + ((val + 10) / 20) * 440;
  const ticks = [-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10];

  return (
    <div className="space-y-4">
      <div className="bg-paper border border-line rounded-md p-4 overflow-x-auto">
        <svg viewBox="0 0 500 165" className="w-full min-w-[440px] h-auto select-none">
          {/* Reflection arcs when negative */}
          {flipped && (
            <>
              <path
                d={`M ${mapX(x)} 86 Q ${(mapX(x) + mapX(sx)) / 2} 34 ${mapX(sx)} 86`}
                fill="none"
                stroke="#b91c1c"
                strokeWidth="1.3"
                strokeDasharray="4 2"
              />
              <path
                d={`M ${mapX(y)} 86 Q ${(mapX(y) + mapX(sy)) / 2} 14 ${mapX(sy)} 86`}
                fill="none"
                stroke="#15803d"
                strokeWidth="1.3"
                strokeDasharray="4 2"
              />
            </>
          )}

          {/* Zero mirror line */}
          <line x1={mapX(0)} y1={28} x2={mapX(0)} y2={132} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.2" />

          {/* Number line axis */}
          <line x1={22} y1={90} x2={478} y2={90} stroke="#14181f" strokeWidth="1.5" />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={mapX(t)} y1={85} x2={mapX(t)} y2={95} stroke="#525d6e" strokeWidth="1.2" />
              <text
                x={mapX(t)}
                y={112}
                textAnchor="middle"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
                fill={t === 0 ? '#14181f' : '#525d6e'}
                fontWeight={t === 0 ? '700' : '400'}
              >
                {t}
              </text>
            </g>
          ))}

          {/* Original markers (hollow) */}
          <circle cx={mapX(x)} cy={90} r="6" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
          <text x={mapX(x)} y={134} textAnchor="middle" fontSize="10" fontFamily="ui-monospace, monospace" fill="#b91c1c">
            x={x}
          </text>
          <circle cx={mapX(y)} cy={90} r="6" fill="#ffffff" stroke="#15803d" strokeWidth="2" />
          <text x={mapX(y)} y={149} textAnchor="middle" fontSize="10" fontFamily="ui-monospace, monospace" fill="#15803d">
            y={y}
          </text>

          {/* Scaled markers (solid) */}
          <circle cx={mapX(sx)} cy={90} r="7" fill="#b91c1c" />
          <text x={mapX(sx)} y={74} textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#b91c1c">
            {sx}
          </text>
          <circle cx={mapX(sy)} cy={90} r="7" fill="#15803d" />
          <text x={mapX(sy)} y={58} textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#15803d">
            {sy}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 space-y-2.5">
          <div>
            <div className="flex justify-between text-xs font-mono text-muted mb-1">
              <span>Point x (hollow red)</span>
              <span className="text-ink tabular-nums">{x}</span>
            </div>
            <input type="range" min={-4} max={4} value={x} onChange={(e) => setX(Number(e.target.value))} className="studio-slider w-full" />
          </div>
          <div>
            <div className="flex justify-between text-xs font-mono text-muted mb-1">
              <span>Point y (hollow green)</span>
              <span className="text-ink tabular-nums">{y}</span>
            </div>
            <input type="range" min={-4} max={4} value={y} onChange={(e) => setY(Number(e.target.value))} className="studio-slider w-full" />
          </div>
        </div>

        <div className="md:col-span-4 space-y-2">
          <p className="text-xs font-mono uppercase tracking-wider text-muted">
            Multiply both sides by
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {[2, 1, -1, -2].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMultiplier(m)}
                className={`py-2 rounded text-xs font-mono border transition-colors ${
                  multiplier === m
                    ? 'bg-ink text-white border-ink'
                    : 'bg-card text-ink border-line hover:bg-paper'
                }`}
              >
                × {m > 0 ? `+${m}` : m}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-3 bg-paper border border-line rounded-md p-3 font-mono text-xs space-y-1.5 tabular-nums">
          <div className="flex justify-between">
            <span className="text-muted">Before:</span>
            <span className="text-ink font-semibold">
              {x} {origRel} {y}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">After ×{multiplier}:</span>
            <span className={flipped ? 'text-gap font-semibold' : 'text-mastered font-semibold'}>
              {sx} {newRel} {sy}
            </span>
          </div>
          <p className="text-[10.5px] leading-snug text-muted pt-1 border-t border-line">
            {flipped
              ? 'Order reversed across 0 — flip the inequality symbol.'
              : 'Order preserved — symbol stays the same.'}
          </p>
        </div>
      </div>
    </div>
  );
};

const FactorCancelLab: React.FC = () => {
  const [k, setK] = useState(2);
  const [m, setM] = useState(3);
  const [xVal, setXVal] = useState(2);

  const c = k * m;
  const trueNumerator = k * xVal + c;
  const trueValue = trueNumerator / k;
  const validShortcut = xVal + m;
  const brokenShortcut = xVal + c;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-center justify-between bg-paper border border-line rounded-md p-3.5">
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
          <label className="flex items-center gap-2">
            <span className="text-muted">Factor k:</span>
            <select
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="border border-line rounded px-2 py-1 bg-card text-ink"
            >
              {[2, 3, 4, 5].map((val) => (
                <option key={val} value={val}>
                  {val}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <span className="text-muted">Constant c:</span>
            <select
              value={m}
              onChange={(e) => setM(Number(e.target.value))}
              className="border border-line rounded px-2 py-1 bg-card text-ink"
            >
              {[1, 2, 3, 4].map((val) => (
                <option key={val} value={val}>
                  {k * val} ({k} × {val})
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <span className="text-muted">Test x =</span>
            <input
              type="range"
              min={1}
              max={5}
              value={xVal}
              onChange={(e) => setXVal(Number(e.target.value))}
              className="studio-slider w-24"
            />
            <span className="text-ink font-semibold w-4 tabular-nums">{xVal}</span>
          </label>
        </div>
        <div className="font-mono text-sm font-semibold text-ink tabular-nums">
          Expression: ({k}x + {c}) / {k}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Valid factoring path */}
        <div className="border border-mastered/40 bg-mastered-bg rounded-md p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-mastered uppercase">
              Valid Term-by-Term Factoring
            </span>
            <IconCheck className="w-4 h-4 text-mastered" />
          </div>
          <svg viewBox="0 0 280 96" className="w-full h-auto">
            <rect x="10" y="10" width="122" height="36" rx="4" fill="#ffffff" stroke="#15803d" strokeWidth="1.2" />
            <text x="71" y="32" textAnchor="middle" fontSize="12" fontFamily="ui-monospace, monospace" fill="#14181f">
              {k}x / {k} = x
            </text>
            <text x="140" y="33" textAnchor="middle" fontSize="15" fontFamily="ui-monospace, monospace" fill="#15803d">
              +
            </text>
            <rect x="148" y="10" width="122" height="36" rx="4" fill="#ffffff" stroke="#15803d" strokeWidth="1.2" />
            <text x="209" y="32" textAnchor="middle" fontSize="12" fontFamily="ui-monospace, monospace" fill="#14181f">
              {c} / {k} = {m}
            </text>
            <rect x="52" y="56" width="176" height="30" rx="4" fill="#15803d" />
            <text x="140" y="75" textAnchor="middle" fontSize="12" fontWeight="600" fontFamily="ui-monospace, monospace" fill="#ffffff">
              Result: x + {m}
            </text>
          </svg>
          <p className="text-xs font-mono text-ink tabular-nums">
            At x = {xVal}: ({trueNumerator}) / {k} = <strong>{trueValue}</strong> · x + {m} = <strong>{validShortcut}</strong> (Match)
          </p>
        </div>

        {/* Illegal cancellation path */}
        <div className="border border-gap/40 bg-gap-bg rounded-md p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-gap uppercase">
              Illegal Partial Cancellation
            </span>
            <IconXCircle className="w-4 h-4 text-gap" />
          </div>
          <svg viewBox="0 0 280 96" className="w-full h-auto">
            <rect x="10" y="10" width="122" height="36" rx="4" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.2" />
            <text x="71" y="32" textAnchor="middle" fontSize="12" fontFamily="ui-monospace, monospace" fill="#14181f">
              {k}x / {k} = x
            </text>
            <text x="140" y="33" textAnchor="middle" fontSize="15" fontFamily="ui-monospace, monospace" fill="#b91c1c">
              +
            </text>
            <rect x="148" y="10" width="122" height="36" rx="4" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.2" strokeDasharray="4 2" />
            <text x="209" y="32" textAnchor="middle" fontSize="12" fontFamily="ui-monospace, monospace" fill="#b91c1c">
              {c} (undivided)
            </text>
            <rect x="52" y="56" width="176" height="30" rx="4" fill="#b91c1c" />
            <text x="140" y="75" textAnchor="middle" fontSize="12" fontWeight="600" fontFamily="ui-monospace, monospace" fill="#ffffff">
              Broken: x + {c}
            </text>
          </svg>
          <p className="text-xs font-mono text-ink tabular-nums">
            At x = {xVal}: True value is <strong>{trueValue}</strong>, but x + {c} = <strong className="text-gap">{brokenShortcut}</strong> (Off by +{c - m})
          </p>
        </div>
      </div>
    </div>
  );
};

interface MotionGraphLabProps {
  initialMode: MotionMode;
}

const MotionGraphLab: React.FC<MotionGraphLabProps> = ({ initialMode }) => {
  const [mode, setMode] = useState<MotionMode>(initialMode);
  const [v0, setV0] = useState<number>(6);
  const [acc, setAcc] = useState<number>(-2);
  const [slopeA, setSlopeA] = useState<number>(4);
  const [slopeB, setSlopeB] = useState<number>(1);
  const [t, setT] = useState<number>(initialMode === 'apex' ? 2 : 1.5);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    setMode(initialMode);
    if (initialMode === 'apex') setT(2);
    else if (initialMode === 'braking') {
      setV0(6);
      setAcc(-2);
      setT(1.5);
    } else if (initialMode === 'equilibrium') {
      setV0(5);
      setAcc(0);
      setT(1.5);
    } else {
      setT(2);
    }
    setPlaying(false);
  }, [initialMode]);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((prev) => {
        const next = prev + dt;
        return next > 4 ? 0 : next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  // Derived kinematics based on active mode
  const isApex = mode === 'apex';
  const isEquilibrium = mode === 'equilibrium';
  const isSlope = mode === 'slope';

  const activeV0 = isApex ? 19.6 : isEquilibrium ? 5 : v0;
  const activeA = isApex ? -9.8 : isEquilibrium ? 0 : acc;
  const curV = activeV0 + activeA * t;
  const curX = activeV0 * t + 0.5 * activeA * t * t; // height y for apex

  const mapTime = (time: number) => 42 + (time / 4) * 238;
  const mapV = (vel: number) => {
    const maxV = isApex ? 22 : 24;
    const raw = 56 - (vel / maxV) * 38;
    return Math.max(16, Math.min(94, raw));
  };
  const mapA = (accel: number) => {
    const maxA = isApex ? 12 : 6;
    const raw = 56 - (accel / maxA) * 36;
    return Math.max(16, Math.min(94, raw));
  };

  // Track coordinate mapping
  const trackX = (pos: number) => {
    const clamped = Math.max(-12, Math.min(20, pos));
    return 36 + ((clamped + 12) / 32) * 320;
  };
  const apexY = (height: number) => 160 - (Math.max(0, Math.min(21, height)) / 21) * 124;

  const modes: Array<{ id: MotionMode; label: string }> = [
    { id: 'braking', label: '1D Braking' },
    { id: 'apex', label: 'Apex Toss' },
    { id: 'equilibrium', label: 'Constant Velocity' },
    { id: 'slope', label: 'Position-Time Slope' },
  ];

  return (
    <div className="space-y-4">
      {/* Mode selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMode(item.id);
                setPlaying(false);
                setT(item.id === 'apex' ? 2 : 1.5);
                if (item.id === 'braking') {
                  setV0(6);
                  setAcc(-2);
                } else if (item.id === 'equilibrium') {
                  setV0(5);
                  setAcc(0);
                }
              }}
              className={`px-3 py-1.5 rounded text-xs font-mono border transition-colors ${
                mode === item.id
                  ? 'bg-ink text-white border-ink'
                  : 'bg-card text-muted border-line hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border border-line bg-card hover:bg-paper text-ink"
          >
            {playing ? <IconPause className="w-3.5 h-3.5" /> : <IconPlay className="w-3.5 h-3.5" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setT(isApex ? 2 : 0);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-mono border border-line bg-card hover:bg-paper text-muted hover:text-ink"
          >
            <IconRotateCcw className="w-3.5 h-3.5" />
            {isApex ? 'Apex' : 'Reset'}
          </button>
        </div>
      </div>

      {/* Live Visualizers */}
      {isSlope ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 bg-paper border border-line rounded-md p-3">
            <svg viewBox="0 0 360 190" className="w-full h-auto">
              <line x1="42" y1="158" x2="335" y2="158" stroke="#14181f" strokeWidth="1.4" />
              <line x1="42" y1="18" x2="42" y2="158" stroke="#14181f" strokeWidth="1.4" />
              <text x="190" y="180" textAnchor="middle" fontSize="10" fontFamily="ui-monospace, monospace" fill="#525d6e">
                Time t (seconds)
              </text>
              <text x="15" y="90" textAnchor="middle" fontSize="10" fontFamily="ui-monospace, monospace" fill="#525d6e" transform="rotate(-90 15 90)">
                Position x (m)
              </text>
              {/* Track A line */}
              <line
                x1="42"
                y1="158"
                x2="322"
                y2={158 - Math.min(130, (slopeA * 4 / 24) * 130)}
                stroke="#15803d"
                strokeWidth="2.2"
              />
              {/* Track B line */}
              <line
                x1="42"
                y1="158"
                x2="322"
                y2={158 - Math.min(130, (slopeB * 4 / 24) * 130)}
                stroke="#b45309"
                strokeWidth="2.2"
              />
              {/* Current time dot A */}
              <circle
                cx={42 + (t / 4) * 280}
                cy={158 - Math.min(130, (slopeA * t / 24) * 130)}
                r="4.5"
                fill="#15803d"
              />
              {/* Current time dot B */}
              <circle
                cx={42 + (t / 4) * 280}
                cy={158 - Math.min(130, (slopeB * t / 24) * 130)}
                r="4.5"
                fill="#b45309"
              />
            </svg>
          </div>
          <div className="lg:col-span-5 space-y-3">
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-mastered">Track A slope (v_A)</span>
                <span className="tabular-nums">{slopeA} m/s</span>
              </div>
              <input type="range" min={1} max={6} step={1} value={slopeA} onChange={(e) => setSlopeA(Number(e.target.value))} className="studio-slider w-full" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-fragile">Track B slope (v_B)</span>
                <span className="tabular-nums">{slopeB} m/s</span>
              </div>
              <input type="range" min={1} max={6} step={1} value={slopeB} onChange={(e) => setSlopeB(Number(e.target.value))} className="studio-slider w-full" />
            </div>
            <div className="bg-paper border border-line rounded-md p-3 text-xs font-mono space-y-1 tabular-nums">
              <div>At t = {t.toFixed(1)}s:</div>
              <div className="text-mastered">x_A = {(slopeA * t).toFixed(1)} m (slope {slopeA} m/s)</div>
              <div className="text-fragile">x_B = {(slopeB * t).toFixed(1)} m (slope {slopeB} m/s)</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Particle Track */}
          <div className="lg:col-span-6 bg-paper border border-line rounded-md p-3 flex flex-col justify-between">
            <p className="text-[11px] font-mono uppercase tracking-wider text-muted px-1">
              {isApex ? 'Vertical Toss Track (upward = +)' : 'Horizontal Motion Track (+x right)'}
            </p>
            {isApex ? (
              <svg viewBox="0 0 360 195" className="w-full h-auto">
                <line x1="150" y1="20" x2="150" y2="164" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
                <line x1="80" y1="164" x2="220" y2="164" stroke="#14181f" strokeWidth="1.5" />
                <text x="150" y="182" textAnchor="middle" fontSize="10" fontFamily="ui-monospace, monospace" fill="#525d6e">
                  Ground (y = 0 m)
                </text>
                {/* Peak guide line */}
                <line x1="90" y1={apexY(19.6)} x2="210" y2={apexY(19.6)} stroke="#94a3b8" strokeDasharray="3 2" strokeWidth="1" />
                <text x="218" y={apexY(19.6) + 3} fontSize="10" fontFamily="ui-monospace, monospace" fill="#525d6e">
                  Apex (t = 2.0s)
                </text>
                {/* Ball */}
                <circle cx="150" cy={apexY(curX)} r="9" fill="#14181f" />
                {/* Velocity vector (clamped strictly inside viewBox) */}
                {Math.abs(curV) > 0.4 && (() => {
                  const baseY = apexY(curX);
                  const tipY = Math.max(18, Math.min(162, baseY - curV * 1.35));
                  const dir = tipY < baseY ? -1 : 1;
                  return (
                    <>
                      <line x1="134" y1={baseY} x2="134" y2={tipY} stroke="#15803d" strokeWidth="2.5" />
                      <polygon
                        points={`129,${tipY - dir * 2} 139,${tipY - dir * 2} 134,${tipY + dir * 6}`}
                        fill="#15803d"
                      />
                    </>
                  );
                })()}
                <text x="120" y={Math.max(24, Math.min(160, apexY(curX) + 4))} textAnchor="end" fontSize="10.5" fontFamily="ui-monospace, monospace" fill="#15803d">
                  v = {curV.toFixed(1)}
                </text>
                {/* Constant gravity vector */}
                <line
                  x1="168"
                  y1={Math.min(126, apexY(curX))}
                  x2="168"
                  y2={Math.min(154, apexY(curX) + 28)}
                  stroke="#b91c1c"
                  strokeWidth="2.5"
                />
                <polygon
                  points={`163,${Math.min(152, apexY(curX) + 26)} 173,${Math.min(152, apexY(curX) + 26)} 168,${Math.min(160, apexY(curX) + 34)}`}
                  fill="#b91c1c"
                />
                <text x="178" y={Math.min(148, apexY(curX) + 20)} fontSize="10.5" fontFamily="ui-monospace, monospace" fill="#b91c1c">
                  a = -9.8 m/s²
                </text>
              </svg>
            ) : (
              <svg viewBox="0 0 380 155" className="w-full h-auto">
                <line x1="28" y1="92" x2="360" y2="92" stroke="#14181f" strokeWidth="1.5" />
                {[-10, -5, 0, 5, 10, 15, 20].map((tick) => (
                  <g key={tick}>
                    <line x1={trackX(tick)} y1="87" x2={trackX(tick)} y2="97" stroke="#64748b" strokeWidth="1" />
                    <text x={trackX(tick)} y="112" textAnchor="middle" fontSize="9.5" fontFamily="ui-monospace, monospace" fill="#525d6e">
                      {tick}
                    </text>
                  </g>
                ))}
                {/* Cart */}
                <rect x={trackX(curX) - 14} y="66" width="28" height="22" rx="3" fill="#14181f" />
                {/* Velocity vector above cart (clamped with directional arrowhead) */}
                {Math.abs(curV) > 0.25 && (() => {
                  const baseX = trackX(curX);
                  const tipX = Math.max(18, Math.min(362, baseX + curV * 5));
                  const dir = tipX >= baseX ? 1 : -1;
                  return (
                    <>
                      <line x1={baseX} y1="52" x2={tipX} y2="52" stroke="#15803d" strokeWidth="2.4" />
                      <polygon
                        points={`${tipX - dir * 2},47 ${tipX - dir * 2},57 ${tipX + dir * 6},52`}
                        fill="#15803d"
                      />
                    </>
                  );
                })()}
                <text
                  x={Math.max(54, Math.min(326, trackX(curX)))}
                  y="41"
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="ui-monospace, monospace"
                  fill="#15803d"
                >
                  v = {curV >= 0 ? `+${curV.toFixed(1)}` : curV.toFixed(1)} m/s
                </text>
                {/* Acceleration / net force vector below track (clamped with arrowhead) */}
                {Math.abs(activeA) > 0.1 ? (() => {
                  const baseX = trackX(curX);
                  const tipX = Math.max(18, Math.min(362, baseX + activeA * 7.5));
                  const dir = tipX >= baseX ? 1 : -1;
                  return (
                    <>
                      <line x1={baseX} y1="128" x2={tipX} y2="128" stroke="#b91c1c" strokeWidth="2.4" />
                      <polygon
                        points={`${tipX - dir * 2},123 ${tipX - dir * 2},133 ${tipX + dir * 6},128`}
                        fill="#b91c1c"
                      />
                      <text x={Math.max(58, Math.min(322, baseX))} y="146" textAnchor="middle" fontSize="10" fontFamily="ui-monospace, monospace" fill="#b91c1c">
                        a = {activeA >= 0 ? `+${activeA.toFixed(1)}` : activeA.toFixed(1)} m/s²
                      </text>
                    </>
                  );
                })() : (
                  <text x={Math.max(76, Math.min(304, trackX(curX)))} y="138" textAnchor="middle" fontSize="10" fontFamily="ui-monospace, monospace" fill="#525d6e">
                    F_net = 0 N · a = 0 m/s²
                  </text>
                )}
              </svg>
            )}

            <div className="bg-card border border-line rounded px-3 py-2 font-mono text-[11px] flex flex-wrap justify-between gap-2 tabular-nums">
              <span>t = {t.toFixed(2)}s</span>
              <span className="text-mastered">v = {curV.toFixed(1)} m/s</span>
              <span className={activeA === 0 ? 'text-muted' : 'text-gap'}>
                a = {activeA.toFixed(1)} m/s²
              </span>
            </div>
          </div>

          {/* Synced v(t) and a(t) plots */}
          <div className="lg:col-span-6 space-y-2.5">
            <div className="bg-paper border border-line rounded-md p-2.5">
              <p className="text-[10.5px] font-mono uppercase tracking-wider text-muted px-1">
                Velocity v(t)
              </p>
              <svg viewBox="0 0 300 105" className="w-full h-auto">
                <line x1="42" y1="60" x2="280" y2="60" stroke="#94a3b8" strokeDasharray="3 2" strokeWidth="1" />
                <line x1="42" y1="14" x2="42" y2="96" stroke="#14181f" strokeWidth="1.2" />
                <line
                  x1={mapTime(0)}
                  y1={mapV(activeV0)}
                  x2={mapTime(4)}
                  y2={mapV(activeV0 + activeA * 4)}
                  stroke="#15803d"
                  strokeWidth="2.2"
                />
                <line x1={mapTime(t)} y1="14" x2={mapTime(t)} y2="96" stroke="#14181f" strokeWidth="1" opacity="0.35" />
                <circle cx={mapTime(t)} cy={mapV(curV)} r="4" fill="#15803d" />
                <text x="36" y="63" textAnchor="end" fontSize="9.5" fontFamily="ui-monospace, monospace" fill="#525d6e">
                  0
                </text>
              </svg>
            </div>

            <div className="bg-paper border border-line rounded-md p-2.5">
              <p className="text-[10.5px] font-mono uppercase tracking-wider text-muted px-1">
                Acceleration a(t)
              </p>
              <svg viewBox="0 0 300 105" className="w-full h-auto">
                <line x1="42" y1="60" x2="280" y2="60" stroke="#94a3b8" strokeDasharray="3 2" strokeWidth="1" />
                <line x1="42" y1="14" x2="42" y2="96" stroke="#14181f" strokeWidth="1.2" />
                <line
                  x1={mapTime(0)}
                  y1={mapA(activeA)}
                  x2={mapTime(4)}
                  y2={mapA(activeA)}
                  stroke="#b91c1c"
                  strokeWidth="2.2"
                />
                <line x1={mapTime(t)} y1="14" x2={mapTime(t)} y2="96" stroke="#14181f" strokeWidth="1" opacity="0.35" />
                <circle cx={mapTime(t)} cy={mapA(activeA)} r="4" fill="#b91c1c" />
                <text x="36" y="63" textAnchor="end" fontSize="9.5" fontFamily="ui-monospace, monospace" fill="#525d6e">
                  0
                </text>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Time scrubber + optional v0/a sliders */}
      <div className="bg-paper border border-line rounded-md p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
        <div>
          <div className="flex justify-between text-xs font-mono text-muted mb-1">
            <span>Scrub Time t</span>
            <span className="text-ink tabular-nums">{t.toFixed(2)} s</span>
          </div>
          <input
            type="range"
            min={0}
            max={4}
            step={0.05}
            value={t}
            onChange={(e) => {
              setPlaying(false);
              setT(Number(e.target.value));
            }}
            className="studio-slider w-full"
          />
        </div>

        {mode === 'braking' && (
          <>
            <div>
              <div className="flex justify-between text-xs font-mono text-muted mb-1">
                <span>Initial velocity v0</span>
                <span className="text-ink tabular-nums">{v0} m/s</span>
              </div>
              <input type="range" min={-6} max={6} step={1} value={v0} onChange={(e) => setV0(Number(e.target.value))} className="studio-slider w-full" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-mono text-muted mb-1">
                <span>Acceleration a</span>
                <span className="text-ink tabular-nums">{acc} m/s²</span>
              </div>
              <input type="range" min={-4} max={4} step={2} value={acc} onChange={(e) => setAcc(Number(e.target.value))} className="studio-slider w-full" />
            </div>
          </>
        )}

        {mode === 'apex' && (
          <p className="sm:col-span-2 text-xs text-ink leading-relaxed">
            Scrub to <strong>t = 2.00 s</strong>. Notice that instantaneous velocity crosses <span className="font-mono">0 m/s</span> while gravitational acceleration stays locked at <span className="font-mono text-gap">-9.8 m/s²</span>.
          </p>
        )}

        {mode === 'equilibrium' && (
          <p className="sm:col-span-2 text-xs text-ink leading-relaxed">
            The puck glides steadily at <span className="font-mono">+5.0 m/s</span> with <span className="font-mono">F_net = 0 N</span> and <span className="font-mono">a = 0 m/s²</span>. No forward force is required to sustain constant velocity.
          </p>
        )}

        {mode === 'slope' && (
          <p className="sm:col-span-2 text-xs text-ink leading-relaxed">
            Compare the steepness (<span className="font-mono">dx/dt</span>) of both lines. A steeper line covers more distance per second at every instant.
          </p>
        )}
      </div>
    </div>
  );
};

export const RepairSandbox: React.FC<RepairSandboxProps> = ({
  node,
  evaluation,
  onClose,
  onNodeRepaired,
}) => {
  const [selectedTransferOpt, setSelectedTransferOpt] = useState<string>('');
  const [submittedOpt, setSubmittedOpt] = useState<string>('');

  useEffect(() => {
    setSelectedTransferOpt('');
    setSubmittedOpt('');
  }, [node.id]);

  const submittedChoice = node.transferCheck.options.find((o) => o.id === submittedOpt);
  const passed = Boolean(submittedChoice?.isCorrect) || evaluation.wasRepaired;

  const handleSubmitTransfer = () => {
    if (!selectedTransferOpt) return;
    setSubmittedOpt(selectedTransferOpt);
    const chosen = node.transferCheck.options.find((o) => o.id === selectedTransferOpt);
    if (chosen?.isCorrect) {
      onNodeRepaired(node.id);
    }
  };

  return (
    <section className="bg-card border border-line rounded-lg divide-y divide-line">
      {/* Header */}
      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-ink mb-2"
          >
            <IconArrowLeft className="w-3.5 h-3.5" />
            Back to Prerequisite Graph
          </button>
          <h2 className="font-serif text-xl sm:text-2xl text-ink">
            Visual Repair Lab · {node.title}
          </h2>
          <p className="text-sm text-muted mt-1 max-w-2xl">{node.description}</p>
        </div>
        <span
          className={`self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-mono font-semibold border ${
            evaluation.wasRepaired
              ? 'bg-mastered-bg text-mastered border-mastered/30'
              : evaluation.status === 'root_gap'
                ? 'bg-gap-bg text-gap border-gap/30'
                : evaluation.status === 'fragile'
                  ? 'bg-fragile-bg text-fragile border-fragile/30'
                  : 'bg-paper text-muted border-line'
          }`}
        >
          {evaluation.wasRepaired ? 'REPAIRED' : evaluation.status.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      {/* Interactive Micro-Lab */}
      <div className="p-5 sm:p-6 space-y-3">
        <p className="text-xs font-mono uppercase tracking-wider text-muted">
          Part 1 — Interactive Concept Model ({node.sandboxType})
        </p>
        {node.sandboxType === 'area-model' && <AreaModelLab key={node.id} />}
        {node.sandboxType === 'number-line-flip' && <NumberLineFlipLab key={node.id} />}
        {node.sandboxType === 'factor-cancel' && <FactorCancelLab key={node.id} />}
        {node.sandboxType === 'motion-graph' && (
          <MotionGraphLab key={node.id} initialMode={node.motionMode ?? 'braking'} />
        )}
      </div>

      {/* Mandatory Transfer Check */}
      <div className="p-5 sm:p-6 space-y-4 bg-paper/50 rounded-b-lg">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-muted">
            Part 2 — Fresh Transfer Check (Required to Heal Node)
          </p>
          <h3 className="font-serif text-lg text-ink mt-1">
            {node.transferCheck.prompt}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {node.transferCheck.options.map((opt) => {
            const selected = selectedTransferOpt === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedTransferOpt(opt.id)}
                className={`w-full text-left px-4 py-3 rounded-md border text-sm font-mono transition-colors ${
                  selected
                    ? 'border-ink bg-card ring-1 ring-ink text-ink'
                    : 'border-line bg-card hover:bg-paper text-ink'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {submittedChoice && (
          <div
            className={`rounded-md border p-3.5 text-sm leading-relaxed flex items-start gap-2.5 ${
              submittedChoice.isCorrect
                ? 'bg-mastered-bg border-mastered/35 text-ink'
                : 'bg-gap-bg border-gap/35 text-ink'
            }`}
          >
            {submittedChoice.isCorrect ? (
              <IconCheck className="w-4 h-4 text-mastered shrink-0 mt-0.5" />
            ) : (
              <IconXCircle className="w-4 h-4 text-gap shrink-0 mt-0.5" />
            )}
            <div>
              <p className={`font-semibold text-xs font-mono uppercase mb-0.5 ${submittedChoice.isCorrect ? 'text-mastered' : 'text-gap'}`}>
                {submittedChoice.isCorrect ? 'Node Repaired & Verified' : 'Try Again'}
              </p>
              <p>{submittedChoice.feedback}</p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={!selectedTransferOpt}
            onClick={handleSubmitTransfer}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-ink text-white text-sm font-medium hover:bg-ink/90 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            Verify Transfer Check
          </button>

          {passed && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-mastered/40 bg-mastered-bg text-mastered text-sm font-medium hover:border-mastered transition-colors"
            >
              Return to Updated Graph
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

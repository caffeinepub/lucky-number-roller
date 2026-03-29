import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";

type Rarity = "common" | "rare" | "ultra" | "legendary";

interface RollResult {
  number: number;
  rarity: Rarity;
  key: number;
}

function getRarity(n: number): Rarity {
  if (n <= 10) return "common";
  if (n <= 18) return "rare";
  if (n <= 24) return "ultra";
  return "legendary";
}

// Individual exponential decay weights: weight(n) = exp(-0.18 * (n-1))
const RAW_WEIGHTS = Array.from({ length: 25 }, (_, i) => Math.exp(-0.18 * i));
const TOTAL_WEIGHT = RAW_WEIGHTS.reduce((s, w) => s + w, 0);
const PROBS = RAW_WEIGHTS.map((w) => w / TOTAL_WEIGHT);

function rollNumber(): number {
  const rand = Math.random();
  let cumulative = 0;
  for (let i = 0; i < 25; i++) {
    cumulative += PROBS[i];
    if (rand < cumulative) return i + 1;
  }
  return 25;
}

const RARITY_LABELS: Record<Rarity, string> = {
  common: "COMMON",
  rare: "RARE",
  ultra: "ULTRA-RARE",
  legendary: "LEGENDARY",
};

const RARITY_TEXT_CLASSES: Record<Rarity, string> = {
  common: "text-gray-400",
  rare: "text-blue-500",
  ultra: "text-purple-500",
  legendary: "text-yellow-500",
};

const RARITY_BG_CLASSES: Record<Rarity, string> = {
  common: "bg-gray-200 text-gray-600",
  rare: "bg-blue-100 text-blue-700",
  ultra: "bg-purple-100 text-purple-700",
  legendary: "bg-yellow-100 text-yellow-700",
};

const RARITY_SWATCH_CLASSES: Record<Rarity, string> = {
  common: "bg-gray-300",
  rare: "bg-blue-500",
  ultra: "bg-purple-500",
  legendary: "bg-yellow-500",
};

// Pre-compute individual odds table
const NUMBER_ODDS = Array.from({ length: 25 }, (_, i) => ({
  n: i + 1,
  rarity: getRarity(i + 1),
  pct: `${(PROBS[i] * 100).toFixed(2)}%`,
}));

export default function App() {
  const [result, setResult] = useState<RollResult | null>(null);
  const [rollCount, setRollCount] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [displayNumber, setDisplayNumber] = useState<number | null>(null);
  const spinTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSpinningRef = useRef(false);

  const handleRoll = useCallback(() => {
    if (isSpinningRef.current) return;
    isSpinningRef.current = true;
    const finalNumber = rollNumber();
    setIsSpinning(true);
    setResult(null);

    const totalDuration = 1500;
    const startTime = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= totalDuration) {
        if (spinTimerRef.current) {
          clearTimeout(spinTimerRef.current);
          spinTimerRef.current = null;
        }
        isSpinningRef.current = false;
        setIsSpinning(false);
        setDisplayNumber(null);
        setResult({
          number: finalNumber,
          rarity: getRarity(finalNumber),
          key: Date.now(),
        });
        setRollCount((c) => c + 1);
        return;
      }
      const progress = elapsed / totalDuration;
      const interval = 60 + progress * progress * 220;
      setDisplayNumber(Math.floor(Math.random() * 25) + 1);
      spinTimerRef.current = setTimeout(tick, interval);
    };

    spinTimerRef.current = setTimeout(tick, 60);
  }, []);

  const isLegendary = result?.rarity === "legendary";
  const spinRarity = displayNumber ? getRarity(displayNumber) : null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-border shadow-xs">
        <nav className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-black tracking-tight select-none">
            <span className="text-foreground">LUCKY</span>
            <span className="text-primary">ROLL</span>
          </span>
          <div className="hidden sm:flex items-center gap-6 text-sm font-semibold text-muted-foreground">
            <a
              href="#how-to-play"
              className="hover:text-foreground transition-colors"
              data-ocid="nav.link"
            >
              How to Play
            </a>
            <a
              href="#rarity"
              className="hover:text-foreground transition-colors"
              data-ocid="nav.link"
            >
              Rarity
            </a>
          </div>
          <button
            type="button"
            onClick={handleRoll}
            disabled={isSpinning}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold text-white bg-gradient-to-r from-blue-400 to-blue-600 shadow-btn hover:shadow-lg hover:scale-105 transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
            data-ocid="nav.primary_button"
          >
            {isSpinning ? "Rolling..." : "Start Rolling"}
          </button>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-16 px-6">
          <div className="max-w-lg mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-2xl shadow-card p-10 flex flex-col items-center gap-6 text-center"
            >
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-muted-foreground">
                YOUR ROLL
              </p>

              {/* Number display */}
              <div className="relative h-36 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {isSpinning && displayNumber ? (
                    <motion.div
                      key={`spin-${displayNumber}-${Math.random()}`}
                      initial={{ opacity: 0.6, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.05 }}
                      className={`text-[96px] font-black leading-none select-none ${
                        spinRarity
                          ? RARITY_TEXT_CLASSES[spinRarity]
                          : "text-border"
                      }`}
                      data-ocid="game.panel"
                    >
                      {displayNumber}
                    </motion.div>
                  ) : result ? (
                    <motion.div
                      key={result.key}
                      initial={{ opacity: 0, scale: 0.5, y: -20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 18,
                      }}
                      className={`text-[96px] font-black leading-none select-none ${
                        RARITY_TEXT_CLASSES[result.rarity]
                      } ${isLegendary ? "animate-legendary-glow" : ""}`}
                      data-ocid="game.panel"
                    >
                      {result.number}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-[96px] font-black leading-none text-border select-none"
                      data-ocid="game.panel"
                    >
                      --
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Rarity badge */}
              <div className="h-8 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {result && !isSpinning && (
                    <motion.span
                      key={`badge-${result.key}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: 0.15 }}
                      className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
                        RARITY_BG_CLASSES[result.rarity]
                      } ${isLegendary ? "ring-2 ring-yellow-400" : ""}`}
                    >
                      {isLegendary && "\u2728 "}
                      {RARITY_LABELS[result.rarity]}
                      {isLegendary && " \u2728"}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {/* Roll button */}
              <button
                type="button"
                onClick={handleRoll}
                disabled={isSpinning}
                className="w-full max-w-xs py-4 px-8 rounded-full text-lg font-bold text-white bg-gradient-to-r from-blue-400 to-blue-600 shadow-btn hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-150 select-none disabled:opacity-70 disabled:cursor-not-allowed disabled:scale-100"
                data-ocid="game.primary_button"
              >
                {isSpinning ? "Rolling..." : "Roll Now!"}
              </button>

              {rollCount > 0 && !isSpinning && (
                <p className="text-xs text-muted-foreground">
                  Total rolls:{" "}
                  <span className="font-semibold text-foreground">
                    {rollCount}
                  </span>
                </p>
              )}
            </motion.div>
          </div>
        </section>

        {/* Info sections */}
        <section className="py-12 px-6">
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
            {/* How to Play */}
            <motion.div
              id="how-to-play"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-2xl shadow-card p-8"
              data-ocid="howtoplay.card"
            >
              <h2 className="text-xl font-black mb-6 text-foreground">
                How to Play
              </h2>
              <div className="flex flex-col gap-5">
                {[
                  {
                    step: "1",
                    title: 'Click "Roll Now!"',
                    desc: "Hit the big button to roll your number.",
                  },
                  {
                    step: "2",
                    title: "Watch the spin",
                    desc: "Numbers cycle rapidly before landing on your result.",
                  },
                  {
                    step: "3",
                    title: "Higher = Rarer",
                    desc: "Each number has its own unique probability. Getting 25 is extremely rare!",
                  },
                ].map(({ step, title, desc }) => (
                  <div key={step} className="flex items-start gap-4">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                      {step}
                    </div>
                    <div>
                      <p className="font-bold text-foreground">{title}</p>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Rarity Odds - individual per number */}
            <motion.div
              id="rarity"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white rounded-2xl shadow-card p-8"
              data-ocid="rarity.card"
            >
              <h2 className="text-xl font-black mb-4 text-foreground">
                Rarity Odds
              </h2>
              <div className="overflow-y-auto max-h-72 pr-1">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border">
                      <th className="text-left pb-2">#</th>
                      <th className="text-left pb-2">Rarity</th>
                      <th className="text-right pb-2">Chance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {NUMBER_ODDS.map(({ n, rarity, pct }) => (
                      <tr
                        key={n}
                        className="border-b border-border/50 last:border-0"
                      >
                        <td className="py-1.5">
                          <span
                            className={`font-black ${RARITY_TEXT_CLASSES[rarity]}`}
                          >
                            {n}
                          </span>
                        </td>
                        <td className="py-1.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                            <span
                              className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${RARITY_SWATCH_CLASSES[rarity]}`}
                            />
                            {RARITY_LABELS[rarity]}
                          </span>
                        </td>
                        <td
                          className={`py-1.5 text-right font-bold ${RARITY_TEXT_CLASSES[rarity]}`}
                        >
                          {pct}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-xs text-muted-foreground border-t border-border pt-4">
                Probabilities follow an exponential decay curve: weight(n) =
                e⁻⁰·¹⁸ⁿ.
              </p>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-white/70 py-10 px-6 mt-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-lg font-black tracking-tight">
            <span className="text-white">LUCKY</span>
            <span className="text-blue-400">ROLL</span>
          </span>
          <p className="text-sm text-center">
            \u00a9 {new Date().getFullYear()}. Built with \u2764\ufe0f using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              className="text-blue-400 hover:text-blue-300 underline transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

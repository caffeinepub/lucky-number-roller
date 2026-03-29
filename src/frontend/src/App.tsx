import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";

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

function rollNumber(): number {
  const rand = Math.random() * 325;
  let cumulative = 0;
  for (let n = 1; n <= 25; n++) {
    cumulative += 26 - n;
    if (rand < cumulative) return n;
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

const RARITY_ODDS = [
  {
    rarity: "common" as Rarity,
    label: "Common",
    range: "1 \u2013 10",
    pct: "76.9%",
  },
  {
    rarity: "rare" as Rarity,
    label: "Rare",
    range: "11 \u2013 18",
    pct: "19.7%",
  },
  {
    rarity: "ultra" as Rarity,
    label: "Ultra-Rare",
    range: "19 \u2013 24",
    pct: "3.1%",
  },
  {
    rarity: "legendary" as Rarity,
    label: "Legendary",
    range: "25",
    pct: "0.3%",
  },
];

export default function App() {
  const [result, setResult] = useState<RollResult | null>(null);
  const [rollCount, setRollCount] = useState(0);

  const handleRoll = useCallback(() => {
    const n = rollNumber();
    setResult({ number: n, rarity: getRarity(n), key: Date.now() });
    setRollCount((c) => c + 1);
  }, []);

  const isLegendary = result?.rarity === "legendary";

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
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold text-white bg-gradient-to-r from-blue-400 to-blue-600 shadow-btn hover:shadow-lg hover:scale-105 transition-all"
            data-ocid="nav.primary_button"
          >
            Start Rolling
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
                  {result ? (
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
                  {result && (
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
                className="w-full max-w-xs py-4 px-8 rounded-full text-lg font-bold text-white bg-gradient-to-r from-blue-400 to-blue-600 shadow-btn hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-150 select-none"
                data-ocid="game.primary_button"
              >
                Roll Now!
              </button>

              {rollCount > 0 && (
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
                    title: "Get a number 1\u201325",
                    desc: "A random number is generated using weighted probability.",
                  },
                  {
                    step: "3",
                    title: "Higher = Rarer",
                    desc: "Low numbers are common. Getting 25 is extremely rare!",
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

            {/* Rarity Odds */}
            <motion.div
              id="rarity"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white rounded-2xl shadow-card p-8"
              data-ocid="rarity.card"
            >
              <h2 className="text-xl font-black mb-6 text-foreground">
                Rarity Odds
              </h2>
              <div className="flex flex-col gap-4">
                {RARITY_ODDS.map(({ rarity, label, range, pct }) => (
                  <div key={rarity} className="flex items-center gap-4">
                    <div
                      className={`w-4 h-4 rounded-full flex-shrink-0 ${RARITY_SWATCH_CLASSES[rarity]}`}
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline">
                        <span className="font-bold text-foreground">
                          {label}
                        </span>
                        <span
                          className={`text-sm font-bold ${RARITY_TEXT_CLASSES[rarity]}`}
                        >
                          {pct}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Numbers {range}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-xs text-muted-foreground border-t border-border pt-4">
                Probabilities based on inverse weighting: weight(N) = 26 \u2212
                N, total weight = 325.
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

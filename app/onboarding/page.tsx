"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { useProfile } from "@/store/profile";

const steps = ["name", "dob", "time"] as const;
type Step = (typeof steps)[number];

const stepMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.25, ease: "easeOut" as const },
};

export default function OnboardingPage() {
  const router = useRouter();
  const setProfile = useProfile((s) => s.setProfile);
  const [step, setStep] = useState<Step>("name");
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);

  const finish = async () => {
    setBusy(true);
    // Loaded on demand: the chart engines (incl. the large lunar-calendar
    // library) and Supabase client are only needed once the user submits.
    const [{ computeChart }, { getSupabase }] = await Promise.all([
      import("@/lib/chart"),
      import("@/lib/supabaseBrowser"),
    ]);
    const chart = computeChart(name.trim(), dob, time || null);

    // Anonymous auth gives a stable user id; fall back to a local random id
    // when Supabase isn't configured yet.
    let userId = crypto.randomUUID();
    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data } = await supabase.auth.signInAnonymously();
        if (data.user) {
          userId = data.user.id;
          await supabase.from("profiles").upsert({
            id: userId,
            name: chart.name,
            dob: chart.dob,
            birth_time: chart.birthTime,
            chart,
          });
        }
      } catch {
        // stay local-only; server features simply won't personalize
      }
    }

    setProfile(chart, userId);
    router.replace("/");
  };

  const stepIndex = steps.indexOf(step);

  return (
    <main className="flex min-h-[80dvh] flex-col justify-center">
      <p className="mb-2 text-xs uppercase tracking-[0.3em] text-gold-muted">Aurum</p>
      <div className="mb-10 flex gap-1.5">
        {steps.map((s, i) => (
          <div
            key={s}
            className={`h-0.5 flex-1 rounded-full transition-colors duration-300 ${
              i <= stepIndex ? "bg-gold" : "bg-hairline"
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === "name" && (
          <motion.div key="name" {...stepMotion}>
            <h1 className="font-display text-4xl tracking-display">
              What should the <span className="italic text-gold-hi">stars</span> call you?
            </h1>
            <p className="mt-3 text-sm text-ink-2">
              Your full name shapes your expression, soul urge and personality numbers.
            </p>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="mt-8 w-full border-b border-hairline bg-transparent pb-3 font-display text-2xl tracking-display outline-none placeholder:text-ink-2/40 focus:border-gold-muted"
            />
            <NextButton disabled={name.trim().length < 2} onClick={() => setStep("dob")} />
          </motion.div>
        )}

        {step === "dob" && (
          <motion.div key="dob" {...stepMotion}>
            <h1 className="font-display text-4xl tracking-display">
              When did your <span className="italic text-gold-hi">story</span> begin?
            </h1>
            <p className="mt-3 text-sm text-ink-2">
              Your date of birth sets your life path, both zodiacs and your birth cards.
            </p>
            <input
              type="date"
              value={dob}
              max={new Date().toISOString().slice(0, 10)}
              min="1900-01-01"
              onChange={(e) => setDob(e.target.value)}
              className="mt-8 w-full border-b border-hairline bg-transparent pb-3 font-display text-2xl tracking-display outline-none focus:border-gold-muted"
            />
            <NextButton disabled={!/^\d{4}-\d{2}-\d{2}$/.test(dob)} onClick={() => setStep("time")} />
          </motion.div>
        )}

        {step === "time" && (
          <motion.div key="time" {...stepMotion}>
            <h1 className="font-display text-4xl tracking-display">
              Do you know the <span className="italic text-gold-hi">hour</span>?
            </h1>
            <p className="mt-3 flex items-center gap-2 text-sm text-ink-2">
              <Clock size={14} strokeWidth={1.5} className="text-gold-muted" />
              Optional — birth time refines future readings.
            </p>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-8 w-full border-b border-hairline bg-transparent pb-3 font-display text-2xl tracking-display outline-none focus:border-gold-muted"
            />
            <button
              disabled={busy}
              onClick={finish}
              className="mt-10 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-gold font-medium text-base text-black transition-opacity disabled:opacity-50"
            >
              {busy ? "Casting your chart…" : "Reveal my chart"}
              {!busy && <ArrowRight size={16} strokeWidth={2} />}
            </button>
            <button onClick={finish} disabled={busy} className="mt-4 w-full text-center text-xs text-ink-2 underline-offset-4 hover:underline">
              Skip — I don&apos;t know it
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function NextButton({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className="mt-10 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-gold-muted text-gold transition-all hover:bg-gold/5 disabled:opacity-30"
    >
      Continue <ArrowRight size={16} strokeWidth={1.5} />
    </button>
  );
}

"use client";

import Link from "next/link";
import { ASK_MIXED_HOLDINGS } from "@/lib/site";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Choice from "@/components/Choice";
import LetterStudio from "@/components/LetterStudio";
import { letterTitle, parseLetter } from "@/lib/letterContent";
import type { Jurisdiction } from "@/lib/jurisdictions";
import { recommendPath, type PathId } from "@/lib/pathLogic";
import { answerCurrentStep, answersAreComplete } from "@/lib/plannerSession";
import { buildSteps, minutesLeft, PLANNER_STEP_COUNT, type PlannerStep } from "@/lib/plannerSteps";
import {
  clearChoices,
  getChoicesSnapshot,
  getServerChoicesSnapshot,
  saveChoices,
  subscribeChoices,
} from "@/lib/plannerStorage";
import { track } from "@/lib/track";
import { substituteWallet } from "@/lib/wallets";
import { primaryButtonClass, primaryLinkClass, secondaryButtonClass, textLinkClass } from "@/lib/ui";

function subscribeHydration() {
  return () => {};
}

function getHydratedSnapshot() {
  return true;
}

function getServerHydratedSnapshot() {
  return false;
}

const NOT_FIT: Record<string, string> = {
  someoneToRecover:
    "This letter is written for a specific person. Decide who should be able to recover the Bitcoin, then start again.",
  writtenInstructions:
    "The letter only helps if you are willing to leave written instructions. You can start again when you are ready.",
};

export default function PlannerFlow({
  templates,
  checklist,
}: {
  templates: Record<Jurisdiction, Record<PathId, string>>;
  checklist: string;
}) {
  const stored = useSyncExternalStore(subscribeChoices, getChoicesSnapshot, getServerChoicesSnapshot);
  const hydrated = useSyncExternalStore(subscribeHydration, getHydratedSnapshot, getServerHydratedSnapshot);
  const stepIndex = stored.step;
  const answers = stored.answers;
  const finished = stored.finished && answersAreComplete(answers);
  const [notFit, setNotFit] = useState(false);
  const [openPanel, setOpenPanel] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    track("planner_started");
  }, []);

  useEffect(() => {
    if (!hydrated || finished) return;
    track("planner_step_viewed", { step: stepIndex + 1 });
  }, [hydrated, finished, stepIndex]);

  const jurisdiction = (answers.country as Jurisdiction | undefined) ?? null;
  const steps = buildSteps(jurisdiction, answers);
  const step = steps[stepIndex];
  const answered = steps.filter((item) => answers[item.id]);

  function clearTimer() {
    if (timer.current) window.clearTimeout(timer.current);
  }

  function choose(value: string) {
    const current = { step: stepIndex, answers, finished: false };
    saveChoices(stepIndex, { ...answers, [step.id]: value }, false);
    clearTimer();
    timer.current = window.setTimeout(() => {
      const result = answerCurrentStep(current, value);
      if (result.blocked) {
        track("eligibility_failed", { reason: result.blocked });
        setNotFit(true);
        return;
      }
      if (step.id === "writtenInstructions" && value === "Yes") track("eligibility_passed");
      saveChoices(result.session.step, result.session.answers, result.session.finished);
      if (result.session.finished) {
        track("planner_completed", { recommendation: recommendPath(result.session.answers) });
      }
      setNotFit(false);
    }, 250);
  }

  function startAgain() {
    clearTimer();
    clearChoices();
    setNotFit(false);
    setOpenPanel(false);
  }

  if (finished && jurisdiction) {
    const path = recommendPath(answers);
    const template = templates[jurisdiction][path];
    const titled = letterTitle(parseLetter(substituteWallet(template, answers.hardwareWallet)));
    return (
      <LetterStudio
        template={template}
        checklist={checklist}
        jurisdiction={jurisdiction}
        walletLabel={answers.hardwareWallet}
        answers={answers}
        title={titled}
        onBack={() => {
          saveChoices(PLANNER_STEP_COUNT - 1, answers, false);
        }}
        onStartAgain={startAgain}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-medium text-[#f7931a]" aria-live="polite">
          Step {stepIndex + 1} of {PLANNER_STEP_COUNT}. {minutesLeft(stepIndex)}
        </p>
        <button type="button" onClick={startAgain} className={`text-sm ${textLinkClass}`}>
          Start again
        </button>
      </div>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-800"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={PLANNER_STEP_COUNT}
        aria-valuenow={stepIndex + 1}
        aria-label={`Step ${stepIndex + 1} of ${PLANNER_STEP_COUNT}`}
      >
        <div
          className="h-full rounded-full bg-[#f7931a] motion-safe:transition-all"
          style={{ width: `${((stepIndex + 1) / PLANNER_STEP_COUNT) * 100}%` }}
        />
      </div>

      {notFit ? (
        <NotFit
          answers={answers}
          onBack={() => setNotFit(false)}
          onStart={startAgain}
          onHoldSome={() => {
            saveChoices(1, { ...answers, selfCustody: "Yes" });
            setNotFit(false);
          }}
        />
      ) : (
        <QuestionStep
          step={step}
          value={answers[step.id] ?? ""}
          onChoose={choose}
          onBack={() => {
            clearTimer();
            saveChoices(Math.max(0, stepIndex - 1), answers);
          }}
          canGoBack={stepIndex > 0}
        />
      )}

      {answered.length > 0 ? (
      <div className="mt-8">
        <button
          type="button"
          className={secondaryButtonClass}
          aria-expanded={openPanel}
          onClick={() => setOpenPanel((open) => !open)}
        >
          {answered.length} {answered.length === 1 ? "answer" : "answers"} · Edit
        </button>
        {openPanel ? (
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {answered.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 rounded-lg border border-zinc-700 px-3 py-2">
                <span>
                  <span className="block text-zinc-400">{item.prompt}</span>
                  <span>{answers[item.id]}</span>
                </span>
                <button
                  type="button"
                  className={textLinkClass}
                  onClick={() => {
                    const index = steps.findIndex((candidate) => candidate.id === item.id);
                    clearTimer();
                    setNotFit(false);
                    saveChoices(index, answers, false);
                    setOpenPanel(false);
                  }}
                >
                  Edit
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      ) : null}
    </div>
  );
}

function QuestionStep({
  step,
  value,
  onChoose,
  onBack,
  canGoBack,
}: {
  step: PlannerStep;
  value: string;
  onChoose: (value: string) => void;
  onBack: () => void;
  canGoBack: boolean;
}) {
  return (
    <fieldset
      className="mt-8"
      onKeyDown={(event) => {
        if (event.key === "Enter" && value) {
          event.preventDefault();
          onChoose(value);
        }
      }}
    >
      <legend className="text-lg font-medium leading-7 text-zinc-100">{step.prompt}</legend>
      {step.help ? <p className="mt-3 text-sm leading-6 text-zinc-400">{step.help}</p> : null}
      {step.id === "setupPreference" ? (
        <p className="mt-3 text-sm">
          <Link href="/approaches" target="_blank" rel="noopener noreferrer" className={textLinkClass}>
            Not sure what these mean? Read a simple explanation of the options.
          </Link>
        </p>
      ) : null}
      <div className="mt-4 flex flex-col gap-2">
        {step.options.map((option) => (
          <Choice
            key={option.value}
            name={step.id}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChoose(option.value)}
          >
            {option.label}
          </Choice>
        ))}
      </div>
      <button type="button" onClick={onBack} disabled={!canGoBack} className={`mt-6 ${secondaryButtonClass}`}>
        Back
      </button>
    </fieldset>
  );
}

function NotFit({
  answers,
  onBack,
  onStart,
  onHoldSome,
}: {
  answers: Record<string, string>;
  onBack: () => void;
  onStart: () => void;
  onHoldSome: () => void;
}) {
  const exchange = answers.selfCustody === "No";
  const messages = Object.entries(NOT_FIT).filter(([id]) => answers[id] === "No");
  return (
    <div className="mt-8">
      {exchange ? (
        <>
          <h2 className="text-xl font-semibold text-zinc-50">This letter is for Bitcoin you hold yourself</h2>
          <p className="mt-4 leading-7 text-zinc-300">
            If your Bitcoin is on an exchange or app, your executor will usually deal with the exchange directly. There is still something important you can do: make sure your family knows the account exists.
          </p>
          <Link href="/exchange?from=eligibility" className={`mt-6 ${primaryLinkClass}`}>
            See what to do for exchange accounts
          </Link>
          {ASK_MIXED_HOLDINGS ? (
            <fieldset className="mt-8">
              <legend className="text-lg font-medium leading-7">Do you hold any Bitcoin yourself, on a hardware wallet or with a seed phrase?</legend>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button type="button" className={primaryButtonClass} onClick={onHoldSome}>Yes</button>
                <Link href="/exchange?from=eligibility" className={secondaryButtonClass}>No</Link>
              </div>
            </fieldset>
          ) : null}
        </>
      ) : (
        <h2 className="text-xl font-semibold text-zinc-50">This letter is not the right fit</h2>
      )}
      {messages.length > 0 ? (
        <div className="mt-4 flex flex-col gap-3 text-sm leading-6 text-zinc-300">
          {messages.map(([id, message]) => (
            <p key={id}>{message}</p>
          ))}
        </div>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={onBack} className={secondaryButtonClass}>Back</button>
        <button type="button" onClick={onStart} className={textLinkClass}>Back to start</button>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { CHECKLIST_SECTIONS } from "@/lib/exam/checklist";
import {
  PASSAGES,
  QUESTIONS,
  passagePlainText,
  questionsForPassage,
  type Passage,
  type Question,
} from "@/lib/exam/content";
import { looksCopiedFromPassage } from "@/lib/exam/copy-check";
import { unansweredIds } from "@/lib/exam/scoring";

type AnswerState = {
  questionId: string;
  selectedOption: string | null;
  answerText: string | null;
  starred: boolean;
  timeSpentSeconds: number;
};

type Attempt = {
  id: string;
  timerEnabled: boolean;
  remainingSeconds: number;
  elapsedSeconds: number;
  checklist: Record<string, boolean>;
  answers: AnswerState[];
};

type Feedback = {
  questionId: string;
  message: string;
  tone: "good" | "almost" | "try";
};

const emptyAnswer = (questionId: string): AnswerState => ({
  questionId,
  selectedOption: null,
  answerText: null,
  starred: false,
  timeSpentSeconds: 0,
});

export function PracticeApp() {
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [passageIndex, setPassageIndex] = useState(0);
  const [previewOnly, setPreviewOnly] = useState(true);
  const [starFilter, setStarFilter] = useState(false);
  const [review, setReview] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(true);
  const [contextWord, setContextWord] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback[] | null>(null);
  const [status, setStatus] = useState("מוכנים להתחיל?");

  const passage = PASSAGES[passageIndex];
  const answers = useMemo(() => attempt?.answers ?? [], [attempt?.answers]);

  const visibleQuestions = useMemo(() => {
    const list = questionsForPassage(passage.id);
    if (!starFilter) return list;
    return list.filter((question) => answers.find((item) => item.questionId === question.id)?.starred);
  }, [answers, passage.id, starFilter]);

  useEffect(() => {
    if (!attempt?.timerEnabled || feedback) return;
    const timer = window.setInterval(() => {
      setAttempt((current) => {
        if (!current) return current;
        return {
          ...current,
          remainingSeconds: Math.max(0, current.remainingSeconds - 1),
          elapsedSeconds: current.elapsedSeconds + 1,
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [attempt?.timerEnabled, feedback]);

  const persistKey = attempt
    ? JSON.stringify({
        id: attempt.id,
        checklist: attempt.checklist,
        answers: attempt.answers,
      })
    : "";

  useEffect(() => {
    if (!attempt || feedback) return;
    const handle = window.setTimeout(() => {
      void persist(attempt);
    }, 800);
    return () => window.clearTimeout(handle);
    // Persist answers and checklist, not every timer tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persistKey, feedback]);

  useEffect(() => {
    if (!attempt || feedback || !attempt.timerEnabled) return;
    const handle = window.setInterval(() => {
      void persist(attempt);
    }, 15000);
    return () => window.clearInterval(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt?.id, attempt?.timerEnabled, feedback]);

  async function persist(current: Attempt, submit = false) {
    const response = await fetch(`/api/practice/${current.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...current, submit }),
    });
    return response.json();
  }

  async function start() {
    setStatus("פותחים תרגול...");
    const response = await fetch("/api/practice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timerEnabled }),
    });
    const data = await response.json();
    const created = data.attempt as Attempt;
    setAttempt({
      ...created,
      answers: QUESTIONS.map((question) => emptyAnswer(question.id)),
      checklist: created.checklist ?? {},
    });
    setStatus("אפשר להתחיל מהכותרת ומהאיור.");
  }

  function updateAnswer(questionId: string, patch: Partial<AnswerState>) {
    setAttempt((current) => {
      if (!current) return current;
      return {
        ...current,
        answers: current.answers.map((answer) =>
          answer.questionId === questionId ? { ...answer, ...patch } : answer,
        ),
      };
    });
  }

  function toggleChecklist(id: string) {
    setAttempt((current) => {
      if (!current) return current;
      return {
        ...current,
        checklist: { ...current.checklist, [id]: !current.checklist[id] },
      };
    });
  }

  async function submit() {
    if (!attempt) return;
    const result = await persist(attempt, true);
    setFeedback(result.feedback ?? []);
    setReview(false);
    setStatus("סיימת את התרגול. אפשר לקרוא את המשוב ברוגע.");
  }

  if (!attempt) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 pb-12">
        <section className="card p-6">
          <h1 className="mb-3 text-3xl font-black">תרגול לפני מבחן תנופה</h1>
          <p className="mb-4 leading-8">
            שלושה קטעים קצרים, שאלות הבנה ולשון, ורשימת אסטרטגיות. השעון של 90 דקות
            הוא רשות — אפשר לכבות אותו אם עדיף לתרגל בלי לחץ.
          </p>
          <label className="mb-5 flex items-center gap-2">
            <input
              type="checkbox"
              checked={timerEnabled}
              onChange={(event) => setTimerEnabled(event.target.checked)}
            />
            להפעיל שעון של 90 דקות
          </label>
          <button className="btn btn-primary" type="button" onClick={() => void start()}>
            להתחיל
          </button>
        </section>
      </main>
    );
  }

  if (feedback) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 pb-12">
        <section className="card p-6">
          <h1 className="mb-3 text-3xl font-black">סיימת את התרגול</h1>
          <p className="mb-4 leading-8">
            זה משוב לתרגול, לא ציון של המבחן האמיתי. כל שאלה היא הזדמנות לחזור
            לאסטרטגיה.
          </p>
          <ul className="flex flex-col gap-3">
            {feedback.map((item) => (
              <li key={item.questionId} className="rounded-2xl bg-[var(--accent-soft)] p-4">
                <strong>{item.questionId}</strong>
                <p>{item.message}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    );
  }

  if (review) {
    const unanswered = unansweredIds(answers);
    const starred = answers.filter((answer) => answer.starred);
    const multipart = QUESTIONS.filter((question) => question.kind !== "mc" && question.multipart);
    return (
      <main className="mx-auto w-full max-w-3xl px-4 pb-12">
        <section className="card p-6">
          <h1 className="mb-3 text-3xl font-black">לפני שמגישים</h1>
          <p className="mb-4">עברו על הרשימה ברוגע. אפשר לחזור ולתקן.</p>
          <ReviewBlock title="שאלות שעדיין בלי תשובה" items={unanswered} empty="כל השאלות קיבלו תשובה." />
          <ReviewBlock
            title="שאלות מסומנות בכוכבית"
            items={starred.map((item) => item.questionId)}
            empty="אין כרגע שאלות עם כוכבית."
          />
          <div className="mb-4">
            <h2 className="mb-2 font-bold">שאלות מרובות חלקים</h2>
            {multipart.map((question) => (
              <label key={question.id} className="mb-2 flex items-start gap-2">
                <input type="checkbox" />
                ביקשו שתיים? בדקתי את {question.id}
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-secondary" type="button" onClick={() => setReview(false)}>
              לחזור לשאלות
            </button>
            <button className="btn btn-primary" type="button" onClick={() => void submit()}>
              להגיש את התרגול
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-4 px-4 pb-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <section className="card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="muted">{status}</p>
            <h1 className="text-2xl font-black">{passage.title}</h1>
            <p className="muted">{passage.subtitle}</p>
          </div>
          {attempt.timerEnabled ? (
            <div className="rounded-full bg-[var(--accent-soft)] px-4 py-2 font-bold">
              {formatTime(attempt.remainingSeconds)}
            </div>
          ) : (
            <div className="muted">בלי שעון</div>
          )}
        </div>
        <PassageView
          passage={passage}
          previewOnly={previewOnly}
          contextWord={contextWord}
        />
        {previewOnly ? (
          <button className="btn btn-primary mt-4" type="button" onClick={() => setPreviewOnly(false)}>
            קראתי את הכותרת והאיור — לפתוח את הקטע
          </button>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            <input
              className="field max-w-xs"
              placeholder="מילה לא מוכרת"
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  setContextWord((event.target as HTMLInputElement).value.trim());
                }
              }}
            />
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => {
                const input = document.querySelector<HTMLInputElement>("input[placeholder='מילה לא מוכרת']");
                setContextWord(input?.value.trim() || null);
              }}
            >
              רמז מההקשר
            </button>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <ChecklistCard
          open={checklistOpen}
          checklist={attempt.checklist}
          onToggleOpen={() => setChecklistOpen((value) => !value)}
          onToggleItem={toggleChecklist}
        />
        {!previewOnly ? (
          <div className="card p-5">
            <div className="mb-3 flex flex-wrap gap-2">
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => setStarFilter((value) => !value)}
              >
                {starFilter ? "להציג את כל השאלות" : "שאלות מסומנות בכוכבית"}
              </button>
            </div>
            {visibleQuestions.map((question) => (
              <QuestionCard
                key={question.id}
                question={question}
                answer={answers.find((item) => item.questionId === question.id) ?? emptyAnswer(question.id)}
                passageText={passagePlainText(passage)}
                onChange={updateAnswer}
              />
            ))}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                className="btn btn-secondary"
                type="button"
                disabled={passageIndex === 0}
                onClick={() => {
                  setPassageIndex((value) => value - 1);
                  setPreviewOnly(true);
                  setContextWord(null);
                }}
              >
                לקטע הקודם
              </button>
              {passageIndex < PASSAGES.length - 1 ? (
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => {
                    setPassageIndex((value) => value + 1);
                    setPreviewOnly(true);
                    setContextWord(null);
                  }}
                >
                  לקטע הבא
                </button>
              ) : (
                <button className="btn btn-primary" type="button" onClick={() => setReview(true)}>
                  למסך הבדיקה לפני הגשה
                </button>
              )}
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}

function PassageView({
  passage,
  previewOnly,
  contextWord,
}: {
  passage: Passage;
  previewOnly: boolean;
  contextWord: string | null;
}) {
  if (previewOnly) {
    return (
      <div className="rounded-3xl bg-[var(--accent-soft)] p-8 text-center">
        <div className="mb-3 text-5xl">{passage.illustration}</div>
        <h2 className="text-2xl font-black">{passage.title}</h2>
        <p className="muted mt-2">{passage.source}</p>
        <p className="mt-4">קודם מביטים בכותרת ובאיור, ורק אחר כך קוראים את השאלות.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 leading-8">
      <div className="text-4xl">{passage.illustration}</div>
      {passage.blocks.map((block, index) => {
        if (block.type === "paragraph") {
          return (
            <p key={index} className={highlightClass(block.text, contextWord)}>
              {block.text}
            </p>
          );
        }
        if (block.type === "callout") {
          return (
            <aside key={index} className={`rounded-2xl border border-[var(--line)] p-4 ${highlightClass(block.text, contextWord)}`}>
              <strong>{block.title}</strong>
              <p>{block.text}</p>
            </aside>
          );
        }
        return (
          <div key={index} className="overflow-x-auto">
            <p className="mb-2 font-bold">{block.caption}</p>
            <table className="w-full border-collapse text-right">
              <thead>
                <tr>
                  {block.headers.map((header) => (
                    <th key={header} className="border border-[var(--line)] p-2">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row) => (
                  <tr key={row.join("-")}>
                    {row.map((cell) => (
                      <td key={cell} className="border border-[var(--line)] p-2">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
      {contextWord ? <ContextHint passage={passage} word={contextWord} /> : null}
    </div>
  );
}

function ContextHint({ passage, word }: { passage: Passage; word: string }) {
  const paragraphs = passage.blocks.flatMap((block) =>
    block.type === "paragraph" || block.type === "callout" ? [block.text] : [],
  );
  const index = paragraphs.findIndex((text) => text.includes(word));
  if (index === -1) {
    return <p className="muted">לא מצאנו את המילה בקטע. אפשר לבחור מילה אחרת.</p>;
  }
  return (
    <div className="rounded-2xl bg-[#fff4d8] p-4">
      <strong>רמז מההקשר עבור {word}</strong>
      {paragraphs[index - 1] ? <p>לפני: {paragraphs[index - 1]}</p> : null}
      <p>המשפט: {paragraphs[index]}</p>
      {paragraphs[index + 1] ? <p>אחרי: {paragraphs[index + 1]}</p> : null}
    </div>
  );
}

function QuestionCard({
  question,
  answer,
  passageText,
  onChange,
}: {
  question: Question;
  answer: AnswerState;
  passageText: string;
  onChange: (questionId: string, patch: Partial<AnswerState>) => void;
}) {
  const copied =
    question.kind !== "mc" &&
    looksCopiedFromPassage(answer.answerText ?? "", passageText);

  return (
    <article className="mb-4 rounded-2xl border border-[var(--line)] p-4">
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="font-bold">
          {question.id}. {question.prompt}
        </h3>
        <button
          className="text-2xl"
          type="button"
          aria-label="סימון כוכבית"
          onClick={() => onChange(question.id, { starred: !answer.starred })}
        >
          {answer.starred ? "★" : "☆"}
        </button>
      </div>
      <p className="muted mb-3 text-sm">{question.instruction}</p>
      {question.kind === "mc" ? (
        <div className="flex flex-col gap-2">
          {question.options.map((option) => (
            <label key={option.id} className="flex items-start gap-2 rounded-xl bg-white p-2">
              <input
                type="radio"
                name={question.id}
                checked={answer.selectedOption === option.id}
                onChange={() => onChange(question.id, { selectedOption: option.id })}
              />
              {option.text}
            </label>
          ))}
        </div>
      ) : (
        <>
          <textarea
            className="field min-h-28"
            value={answer.answerText ?? ""}
            onChange={(event) => onChange(question.id, { answerText: event.target.value })}
            placeholder={question.kind === "explain" ? "כתבו כי... והוסיפו פרט מהטקסט" : "כתבו במילים שלכם"}
          />
          {copied ? (
            <p className="mt-2 text-sm text-[#8a4b2f]">
              נראה שהתשובה קרובה מדי לנוסח של הקטע. נסי לכתוב במילים שלך — שגיאות כתיב לא מורידות.
            </p>
          ) : null}
        </>
      )}
    </article>
  );
}

function ChecklistCard({
  open,
  checklist,
  onToggleOpen,
  onToggleItem,
}: {
  open: boolean;
  checklist: Record<string, boolean>;
  onToggleOpen: () => void;
  onToggleItem: (id: string) => void;
}) {
  return (
    <div className="card p-5">
      <button className="mb-3 flex w-full items-center justify-between font-bold" type="button" onClick={onToggleOpen}>
        רשימת האסטרטגיות לפני המבחן
        <span>{open ? "להסתיר" : "להציג"}</span>
      </button>
      {open
        ? CHECKLIST_SECTIONS.map((section) => (
            <div key={section.id} className="mb-3">
              <h2 className="mb-2 font-bold">{section.title}</h2>
              {section.items.map((item) => (
                <label key={item.id} className="mb-2 flex items-start gap-2 text-sm leading-6">
                  <input
                    type="checkbox"
                    checked={Boolean(checklist[item.id])}
                    onChange={() => onToggleItem(item.id)}
                  />
                  {item.text}
                </label>
              ))}
            </div>
          ))
        : null}
    </div>
  );
}

function ReviewBlock({
  title,
  items,
  empty,
}: {
  title: string;
  items: string[];
  empty: string;
}) {
  return (
    <div className="mb-4">
      <h2 className="mb-2 font-bold">{title}</h2>
      {items.length === 0 ? <p className="muted">{empty}</p> : <p>{items.join(" · ")}</p>}
    </div>
  );
}

function highlightClass(text: string, word: string | null) {
  return word && text.includes(word) ? "rounded-xl bg-[#fff4d8] p-2" : "";
}

function formatTime(total: number) {
  const minutes = Math.floor(total / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(total % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

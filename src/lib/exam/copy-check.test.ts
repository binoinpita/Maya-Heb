import { describe, expect, it } from "vitest";
import { hasBecauseWord, looksCopiedFromPassage } from "@/lib/exam/copy-check";
import { scoreAttempt } from "@/lib/exam/scoring";
import { QUESTIONS } from "@/lib/exam/content";

describe("copy check", () => {
  it("warns when an answer copies a long run from the passage", () => {
    const passage =
      "התלמידים חילקו תורנויות בכל יום שתי כיתות השקו בדקו עלים יבשים ורשמו מה השתנה אחרי חודשיים";
    const copied =
      "התלמידים חילקו תורנויות בכל יום שתי כיתות השקו בדקו עלים יבשים ורשמו מה השתנה";
    expect(looksCopiedFromPassage(copied, passage)).toBe(true);
  });

  it("does not punish a short original answer with spelling mistakes", () => {
    const passage = "הגינה לימדה אותנו לחכות לשתף פעולה ולשים לב לדברים קטנים";
    expect(looksCopiedFromPassage("הגינה לימדה לחכות ולעבוד ביחד", passage)).toBe(false);
  });

  it("detects כי as a reason word", () => {
    expect(hasBecauseWord("הגינה הצליחה כי התלמידים חילקו תורנויות.")).toBe(true);
  });
});

describe("scoring", () => {
  it("gives a calm partial result instead of a harsh fail", () => {
    const first = QUESTIONS[0];
    const result = scoreAttempt([
      { questionId: first.id, selectedOption: "a" },
    ]);
    expect(result.maxScore).toBe(QUESTIONS.length);
    expect(result.feedback[0]?.tone).toBe("almost");
    expect(result.feedback[0]?.message).not.toMatch(/נכשל/);
  });
});

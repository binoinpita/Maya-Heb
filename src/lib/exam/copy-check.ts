const HEBREW_WORD = /[\u0590-\u05FF0-9A-Za-z״"']+/g;

export function tokenizeHebrew(text: string): string[] {
  return (text.match(HEBREW_WORD) ?? []).map((word) => word.replace(/["״']/g, ""));
}

export function longestCopiedRun(answer: string, passage: string): number {
  const answerWords = tokenizeHebrew(answer);
  const passageWords = tokenizeHebrew(passage);
  if (answerWords.length === 0 || passageWords.length === 0) {
    return 0;
  }

  let longest = 0;
  for (let i = 0; i < answerWords.length; i += 1) {
    for (let j = 0; j < passageWords.length; j += 1) {
      let run = 0;
      while (
        i + run < answerWords.length &&
        j + run < passageWords.length &&
        answerWords[i + run] === passageWords[j + run]
      ) {
        run += 1;
      }
      if (run > longest) {
        longest = run;
      }
    }
  }
  return longest;
}

export function looksCopiedFromPassage(answer: string, passage: string): boolean {
  const words = tokenizeHebrew(answer);
  if (words.length < 10) {
    return false;
  }
  const run = longestCopiedRun(answer, passage);
  return run >= 10 || run / words.length >= 0.75;
}

export function hasBecauseWord(answer: string): boolean {
  return /(^|[\s,.;:!?])כי([\s,.;:!?]|$)/.test(answer) || answer.includes("משום ש") || answer.includes("מפני ש");
}

export function mentionsSupportingDetail(answer: string, keywords: string[]): boolean {
  const normalized = answer.replace(/\s+/g, " ");
  return keywords.some((keyword) => normalized.includes(keyword));
}

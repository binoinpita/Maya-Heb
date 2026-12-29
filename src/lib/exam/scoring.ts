import {
  getPassage,
  getQuestion,
  MAX_SCORE,
  passagePlainText,
  QUESTIONS,
  type Question,
} from "@/lib/exam/content";
import {
  hasBecauseWord,
  looksCopiedFromPassage,
  mentionsSupportingDetail,
} from "@/lib/exam/copy-check";

export type AnswerInput = {
  questionId: string;
  selectedOption?: string | null;
  answerText?: string | null;
};

export type QuestionFeedback = {
  questionId: string;
  earned: number;
  max: number;
  tone: "good" | "almost" | "try";
  message: string;
  copiedWarning: boolean;
};

export function scoreQuestion(question: Question, answer: AnswerInput): QuestionFeedback {
  if (question.kind === "mc") {
    const correct = answer.selectedOption === question.correctOptionId;
    return {
      questionId: question.id,
      earned: correct ? 1 : 0,
      max: 1,
      tone: correct ? "good" : "almost",
      message: correct
        ? "יפה, בחרת תשובה שמתאימה לקטע."
        : "כדאי לחזור לקטע ולקרוא שוב את כל האפשרויות. זו הזדמנות לתרגל, לא ציון סופי.",
      copiedWarning: false,
    };
  }

  const text = (answer.answerText ?? "").trim();
  const passage = getPassage(question.passageId);
  const copied = passage ? looksCopiedFromPassage(text, passagePlainText(passage)) : false;

  if (!text) {
    return {
      questionId: question.id,
      earned: 0,
      max: 1,
      tone: "try",
      message: "עדיין אין תשובה. אפשר לחזור לשאלה ברוגע ולנסות שוב.",
      copiedWarning: false,
    };
  }

  const becauseOk = !question.requireBecause || hasBecauseWord(text);
  const detailOk = mentionsSupportingDetail(text, question.keywords);
  const longEnough = text.length >= 18;
  const earned = becauseOk && detailOk && longEnough && !copied ? 1 : becauseOk && detailOk ? 0.5 : 0;

  let message = "יש כאן התחלה טובה. אפשר לחזק את התשובה עם פרט מהטקסט.";
  if (copied) {
    message = "נראה שהתשובה קרובה מדי לנוסח של הקטע. נסי לכתוב במילים שלך — שגיאות כתיב לא מורידות.";
  } else if (question.requireBecause && !becauseOk) {
    message = "בשאלת הסבירו כדאי להוסיף כי... ואז פרט תומך מהטקסט.";
  } else if (!detailOk) {
    message = "כדאי להוסיף פרט מהקטע שמראה איך ידעת.";
  } else if (earned === 1) {
    message = "תשובה ברורה, עם הסבר ופרט מהטקסט. כל הכבוד.";
  }

  return {
    questionId: question.id,
    earned,
    max: 1,
    tone: earned === 1 ? "good" : earned > 0 ? "almost" : "try",
    message,
    copiedWarning: copied,
  };
}

export function scoreAttempt(answers: AnswerInput[]) {
  const byId = new Map(answers.map((answer) => [answer.questionId, answer]));
  const feedback = QUESTIONS.map((question) =>
    scoreQuestion(question, byId.get(question.id) ?? { questionId: question.id }),
  );
  const score = feedback.reduce((sum, item) => sum + item.earned, 0);
  return { score, maxScore: MAX_SCORE, feedback };
}

export function unansweredIds(answers: AnswerInput[]): string[] {
  const byId = new Map(answers.map((answer) => [answer.questionId, answer]));
  return QUESTIONS.filter((question) => {
    const answer = byId.get(question.id);
    if (!answer) return true;
    if (question.kind === "mc") return !answer.selectedOption;
    return !(answer.answerText ?? "").trim();
  }).map((question) => question.id);
}

export function getQuestionOrThrow(id: string): Question {
  const question = getQuestion(id);
  if (!question) {
    throw new Error(`Unknown question ${id}`);
  }
  return question;
}

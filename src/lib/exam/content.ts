export type PassageBlock =
  | { type: "paragraph"; text: string }
  | { type: "callout"; title: string; text: string }
  | { type: "table"; caption: string; headers: string[]; rows: string[][] };

export type Passage = {
  id: string;
  title: string;
  subtitle: string;
  illustration: string;
  source: string;
  blocks: PassageBlock[];
};

export type McQuestion = {
  id: string;
  passageId: string;
  kind: "mc";
  prompt: string;
  instruction: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  evidenceHint?: string;
  language?: boolean;
};

export type OpenQuestion = {
  id: string;
  passageId: string;
  kind: "explain" | "own-words" | "evidence";
  prompt: string;
  instruction: string;
  keywords: string[];
  requireBecause: boolean;
  multipart?: boolean;
  language?: boolean;
};

export type Question = McQuestion | OpenQuestion;

export const EXAM_MINUTES = 90;

export const PASSAGES: Passage[] = [
  {
    id: "garden",
    title: "הגינה שעל גג בית הספר",
    subtitle: "כתבת מידע על מיזם קהילתי",
    illustration: "🌱🏫💧",
    source: "מתוך עלון בית הספר · מדור סביבה",
    blocks: [
      {
        type: "paragraph",
        text: "בשנה שעברה החליטו תלמידי כיתה ח' להפוך את גג בית הספר לפינה ירוקה. בהתחלה הגג היה ריק, חם ומאובק, ורבים חשבו שהרעיון לא יצליח. המורה לטבע, דנה, הציעה להתחיל בעציצים קטנים ולא בגינה גדולה, כדי שהטיפול יהיה אפשרי גם בשבוע עמוס.",
      },
      {
        type: "paragraph",
        text: "התלמידים חילקו תורנויות: בכל יום שתי כיתות השקו, בדקו עלים יבשים ורשמו מה השתנה. אחרי חודשיים כבר אפשר היה לקטוף נענע ותה צמחים לטקס בוקר קצר. ילדים שקודם נשארו בצד התחילו להגיע לגג גם בהפסקה, רק כדי לראות אם הנבטים גדלו.",
      },
      {
        type: "callout",
        title: "מלבן מידע",
        text: "צמח זקוק לאור, למים ולאדמה מאווררת. בגג חשוף השמש חזקה במיוחד, ולכן חשוב להשקות בשעות הבוקר ולא בצהריים.",
      },
      {
        type: "table",
        caption: "מה גדל בגינה בחודש הרביעי",
        headers: ["צמח", "מספר עציצים", "מי טיפל בעיקר"],
        rows: [
          ["נענע", "12", "כיתה ח'1"],
          ["עגבניות שרי", "8", "כיתה ח'2"],
          ["לוונדר", "6", "מועצת התלמידים"],
        ],
      },
      {
        type: "paragraph",
        text: "בסוף השנה כתבה דנה ביומן הגינה: \"הגינה לא נועדה רק לירקות. היא לימדה אותנו לחכות, לשתף פעולה ולשים לב לדברים קטנים.\" חלק מההורים ביקשו להרחיב את המיזם גם לחצר, אבל התלמידים העדיפו קודם לשמור על מה שכבר הצליח.",
      },
    ],
  },
  {
    id: "library",
    title: "הספר שחיכה על המדף",
    subtitle: "סיפור קצר על יום בספרייה",
    illustration: "📚🪟✨",
    source: "סיפורת לבני הנעורים",
    blocks: [
      {
        type: "paragraph",
        text: "מאיה נכנסה לספרייה כי בחוץ ירד גשם חזק, והאוטובוס איחר. היא לא תכננה לשאול ספר. על המדף ליד החלון עמד ספר עם כריכה כחולה, בלי שם מחבר בולט. הספרנית, רונית, חייכה ואמרה: \"הוא מחכה כבר שבועיים למישהו שיפתח אותו.\"",
      },
      {
        type: "paragraph",
        text: "מאיה התיישבה ליד החלון וקראה עמוד אחד, ואחר כך עוד אחד. בסיפור הופיעה ילדה שפחדה לדבר מול הכיתה, עד שגילתה שאפשר להתחיל במשפט קצר ובקול שקט. מאיה סגרה את הספר לאט. היא נזכרה במבחן של מחר ובהרגשה שהבטן שלה מתכווצת בכל פעם שחושבים על שעון.",
      },
      {
        type: "callout",
        title: "פתק על השולחן",
        text: "\"אם נתקעתם בשאלה — סמנו אותה, המשיכו הלאה, וחזרו בסוף. אין חובה לענות לפי הסדר.\"",
      },
      {
        type: "paragraph",
        text: "לפני שיצאה, מאיה שאלה את רונית אם מותר להשאיל את הספר ליומיים. רונית החתימה את הכרטיס ואמרה: \"קחי גם סימנייה. כשמשהו חשוב, כדאי לדעת לאן לחזור.\" בדרך הביתה הגשם נחלש, ומאיה החזיקה את הספר קרוב, כאילו הוא הבטחה קטנה לערב רגוע יותר.",
      },
    ],
  },
  {
    id: "sleep",
    title: "למה קשה לקום בבוקר?",
    subtitle: "מאמר קצר על שעון הגוף",
    illustration: "🌙⏰🧠",
    source: "מדור מדע לצעירים",
    blocks: [
      {
        type: "paragraph",
        text: "רבים חושבים שבני נוער עייפים בבוקר כי הם נשארים ערים מול המסך. יש בזה חלק מהאמת, אבל לא כל האמת. בגוף פועל שעון פנימי שמושפע בעיקר מאור. כשמחשיך, המוח מפריש הורמון בשם מלטונין, והגוף מתחיל להתכונן לשינה.",
      },
      {
        type: "paragraph",
        text: "בגיל ההתבגרות השעון הזה זז מעט קדימה. המלטונין מופרש מאוחר יותר, ולכן קשה להירדם מוקדם גם כשנכנסים למיטה. אין זו עצלות, אלא שינוי טבעי. הבעיה מתחילה כששעת הלימודים נשארת מוקדמת, והגוף עדיין לא סיים את הלילה שלו.",
      },
      {
        type: "table",
        caption: "שעות שינה ממוצעות בלילה שלפני יום לימודים",
        headers: ["שכבה", "שעות שינה", "שעת כיבוי אורות נפוצה"],
        rows: [
          ["כיתה ז'", "8.1", "22:30"],
          ["כיתה ח'", "7.6", "23:00"],
          ["כיתה ט'", "7.2", "23:20"],
        ],
      },
      {
        type: "callout",
        title: "המלצת מומחים",
        text: "בני נוער זקוקים בערך לשמונה עד עשר שעות שינה. אור חזק בבוקר עוזר לשעון הפנימי להתעורר, ומסך קרוב לפני השינה עלול לדחות אותה.",
      },
      {
        type: "paragraph",
        text: "הכותבת אינה מבקשת לבטל את בית הספר בבוקר. היא מציעה צעדים קטנים: להחשיך את החדר מוקדם יותר, להניח את הטלפון מחוץ למיטה, ולצאת לאור יום מיד אחרי הקימה. \"שינוי קטן ועקבי,\" היא כותבת, \"עדיף על הבטחה גדולה שלא מחזיקה מעמד.\"",
      },
    ],
  },
];

export const QUESTIONS: Question[] = [
  {
    id: "g1",
    passageId: "garden",
    kind: "mc",
    prompt: "מדוע הציעה דנה להתחיל בעציצים קטנים?",
    instruction: "קראו את כל ארבע האפשרויות ובחרו תשובה אחת.",
    options: [
      { id: "a", text: "כי לא היה מקום לגינה גדולה בחצר." },
      { id: "b", text: "כדי שהטיפול יהיה אפשרי גם בשבוע עמוס." },
      { id: "c", text: "כי התלמידים לא אהבו ירקות." },
      { id: "d", text: "כי ההורים ביקשו גינה קטנה." },
    ],
    correctOptionId: "b",
  },
  {
    id: "g2",
    passageId: "garden",
    kind: "mc",
    prompt: "לפי הטבלה, כמה עציצי נענע היו בגינה בחודש הרביעי?",
    instruction: "היעזרו בטבלה. קראו את כל האפשרויות ובחרו אחת.",
    options: [
      { id: "a", text: "6" },
      { id: "b", text: "8" },
      { id: "c", text: "12" },
      { id: "d", text: "26" },
    ],
    correctOptionId: "c",
    evidenceHint: "הביטו בשורה של הנענע בטבלה.",
  },
  {
    id: "g3",
    passageId: "garden",
    kind: "evidence",
    prompt: "לפי מלבן המידע, מתי כדאי להשקות את הצמחים על הגג? העתיקו או סמנו את הפרט מהטקסט.",
    instruction: "חזרו למלבן המידע. כתבו תשובה קצרה עם פרט מהקטע.",
    keywords: ["בוקר", "צהריים"],
    requireBecause: false,
  },
  {
    id: "g4",
    passageId: "garden",
    kind: "explain",
    prompt: "הסבירו מדוע אפשר לומר שהגינה שינתה גם את ההתנהגות של התלמידים, לא רק את הגג.",
    instruction: "כתבו תשובה מלאה: פתחו ברעיון, הוסיפו כי..., והביאו פרט תומך מהטקסט.",
    keywords: ["הפסקה", "נבטים", "צד", "תורנויות", "גינה"],
    requireBecause: true,
  },
  {
    id: "g5",
    passageId: "garden",
    kind: "own-words",
    prompt: "כתבו במילים שלכם מה דנה רצתה שהתלמידים ילמדו מהגינה, לפי המשפט האחרון שלה.",
    instruction: "אל תעתיקו את כל המשפט. נסחו במילים שלכם, בלי לחשוש משגיאות כתיב.",
    keywords: ["לחכות", "לשתף", "קטנים", "סבלנות", "שיתוף"],
    requireBecause: false,
  },
  {
    id: "g6",
    passageId: "garden",
    kind: "mc",
    language: true,
    prompt: "מה תפקיד המילה \"בהתחלה\" בפסקה הראשונה?",
    instruction: "קראו את כל ארבע האפשרויות ובחרו תשובה אחת.",
    options: [
      { id: "a", text: "לציין זמן ולפתוח את סיפור השינוי." },
      { id: "b", text: "להביע ניגוד בין שני רעיונות." },
      { id: "c", text: "להציג סיבה ותוצאה." },
      { id: "d", text: "לסכם את המאמר." },
    ],
    correctOptionId: "a",
  },
  {
    id: "l1",
    passageId: "library",
    kind: "mc",
    prompt: "מדוע נכנסה מאיה לספרייה?",
    instruction: "קראו את כל ארבע האפשרויות ובחרו תשובה אחת.",
    options: [
      { id: "a", text: "כי רצתה להחזיר ספר." },
      { id: "b", text: "כי ירד גשם והאוטובוס איחר." },
      { id: "c", text: "כי רונית הזמינה אותה." },
      { id: "d", text: "כי חיפשה מקום שקט למבחן." },
    ],
    correctOptionId: "b",
  },
  {
    id: "l2",
    passageId: "library",
    kind: "evidence",
    prompt: "מצאו בפתק שעל השולחן עצה אחת שקשורה לשאלות קשות. כתבו אותה והסבירו בקצרה.",
    instruction: "חזרו למלבן המידע. אם ביקשו עצה אחת — ודאו שכתבתם אחת ברורה.",
    keywords: ["סמנו", "המשיכו", "חזרו", "סדר"],
    requireBecause: false,
  },
  {
    id: "l3",
    passageId: "library",
    kind: "explain",
    prompt: "הסבירו מה אפשר ללמוד מהסימנייה שרונית נתנה למאיה.",
    instruction: "כתבו כי... והוסיפו פרט מהסוף של הסיפור.",
    keywords: ["סימנייה", "לחזור", "חשוב", "כרטיס"],
    requireBecause: true,
  },
  {
    id: "l4",
    passageId: "library",
    kind: "own-words",
    prompt: "כתבו במילים שלכם מה השתנה אצל מאיה אחרי שקראה כמה עמודים.",
    instruction: "נסחו במילים שלכם. אין צורך להעתיק מהסיפור.",
    keywords: ["מבחן", "בטן", "שעון", "רגוע", "פחד"],
    requireBecause: false,
  },
  {
    id: "l5",
    passageId: "library",
    kind: "mc",
    language: true,
    prompt: "למי מתייחסת המילה \"הוא\" במשפט: \"הוא מחכה כבר שבועיים למישהו שיפתח אותו\"?",
    instruction: "קראו את כל ארבע האפשרויות ובחרו תשובה אחת.",
    options: [
      { id: "a", text: "לגשם" },
      { id: "b", text: "לאוטובוס" },
      { id: "c", text: "לספר" },
      { id: "d", text: "לחלון" },
    ],
    correctOptionId: "c",
  },
  {
    id: "s1",
    passageId: "sleep",
    kind: "mc",
    prompt: "מה משפיע בעיקר על השעון הפנימי, לפי הפסקה הראשונה?",
    instruction: "קראו את כל ארבע האפשרויות ובחרו תשובה אחת.",
    options: [
      { id: "a", text: "המסכים בלבד" },
      { id: "b", text: "האור" },
      { id: "c", text: "שיעורי הבית" },
      { id: "d", text: "ארוחת הערב" },
    ],
    correctOptionId: "b",
  },
  {
    id: "s2",
    passageId: "sleep",
    kind: "mc",
    prompt: "לפי הטבלה, איזו שכבה ישנה בממוצע הכי מעט בלילה שלפני יום לימודים?",
    instruction: "השוו בין המספרים בטבלה. קראו את כל האפשרויות.",
    options: [
      { id: "a", text: "כיתה ז'" },
      { id: "b", text: "כיתה ח'" },
      { id: "c", text: "כיתה ט'" },
      { id: "d", text: "כל השכבות אותו דבר" },
    ],
    correctOptionId: "c",
  },
  {
    id: "s3",
    passageId: "sleep",
    kind: "explain",
    prompt: "הסבירו מדוע הכותבת אומרת שעייפות בבוקר אינה עצלות. הביאו שתי סיבות מהטקסט.",
    instruction: "ביקשו שתיים? כתבו שתי סיבות, כל אחת עם כי... או פרט מהטקסט.",
    keywords: ["מלטונין", "שעון", "התבגרות", "מאוחר", "טבעי"],
    requireBecause: true,
    multipart: true,
  },
  {
    id: "s4",
    passageId: "sleep",
    kind: "own-words",
    prompt: "כתבו במילים שלכם מהי ההמלצה המרכזית בסוף המאמר.",
    instruction: "אל תעתיקו את הציטוט האחרון במלואו. נסחו רעיון במילים שלכם.",
    keywords: ["קטן", "עקבי", "מסך", "אור", "שינוי"],
    requireBecause: false,
  },
  {
    id: "s5",
    passageId: "sleep",
    kind: "mc",
    language: true,
    prompt: "מה היחס הלוגי שמביעה המילה \"אבל\" במשפט: \"יש בזה חלק מהאמת, אבל לא כל האמת\"?",
    instruction: "קראו את כל ארבע האפשרויות ובחרו תשובה אחת.",
    options: [
      { id: "a", text: "הוספה" },
      { id: "b", text: "זמן" },
      { id: "c", text: "ניגוד" },
      { id: "d", text: "תנאי" },
    ],
    correctOptionId: "c",
  },
];

export function passagePlainText(passage: Passage): string {
  return passage.blocks
    .map((block) => {
      if (block.type === "paragraph") return block.text;
      if (block.type === "callout") return `${block.title} ${block.text}`;
      return [block.caption, ...block.headers, ...block.rows.flat()].join(" ");
    })
    .join(" ");
}

export function getPassage(id: string): Passage | undefined {
  return PASSAGES.find((passage) => passage.id === id);
}

export function questionsForPassage(passageId: string): Question[] {
  return QUESTIONS.filter((question) => question.passageId === passageId);
}

export function getQuestion(id: string): Question | undefined {
  return QUESTIONS.find((question) => question.id === id);
}

export const MAX_SCORE = QUESTIONS.length;

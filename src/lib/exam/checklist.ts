export type ChecklistSection = {
  id: string;
  title: string;
  items: { id: string; text: string }[];
};

export const CHECKLIST_SECTIONS: ChecklistSection[] = [
  {
    id: "before-start",
    title: "לפני שמתחילים",
    items: [
      { id: "preview-titles", text: "לרפרף על הכותרות, כותרות המשנה, האיורים, הטבלאות ומלבני המידע." },
      { id: "read-instructions", text: "לקרוא את ההוראות ולסמן את מילות ההוראה (ציינו, הסבירו, השוו)." },
      { id: "split-time", text: "לחלק את הזמן: כ־90 דקות לכל התרגול, בלי להיתקע על שאלה אחת." },
      { id: "ready-star", text: "לזכור שאפשר לסמן שאלה בכוכבית, להמשיך הלאה, ולחזור אליה אחר כך." },
    ],
  },
  {
    id: "while-reading",
    title: "כשקוראים",
    items: [
      { id: "preview-first", text: "קודם להביט בכותרת ובאיור, ורק אחר כך לפתוח את השאלות." },
      { id: "read-twice", text: "לקרוא כל קטע פעמיים בקריאה מעמיקה." },
      { id: "paragraph-topic", text: "לכתוב ליד כל פסקה את הנושא המרכזי שלה — מה הבנתי?" },
      { id: "context-clue", text: "אם מילה לא ברורה: לחפש רמז במשפט שלפניה ובמשפט שאחריה." },
    ],
  },
  {
    id: "while-answering",
    title: "כשעונים",
    items: [
      { id: "mark-instruction", text: "לסמן את מילת ההוראה ולחזור לפסקה, לטבלה או לאיור." },
      { id: "read-all-options", text: "בשאלה אמריקאית: לקרוא את כל ארבע האפשרויות ורק אז לבחור אחת." },
      { id: "explain-because", text: "בשאלת הסבירו: לכתוב כי... ולהוסיף פרט תומך מהטקסט." },
      { id: "own-words", text: "לכתוב במילים שלי, בלי להעתיק פסקה שלמה מהקטע." },
    ],
  },
  {
    id: "before-submit",
    title: "לפני שמגישים",
    items: [
      { id: "no-empty", text: "לבדוק שלא נשארו שאלות בלי תשובה." },
      { id: "return-stars", text: "לחזור לשאלות שסימנתי בכוכבית." },
      { id: "two-parts", text: "בשאלות מרובות חלקים לשאול: ביקשו שתיים?" },
      { id: "reread-period", text: "לקרוא שוב את התשובות, לתקן ניסוח, ולהוסיף נקודה בסוף משפט." },
    ],
  },
];

export const ALL_CHECKLIST_IDS = CHECKLIST_SECTIONS.flatMap((section) =>
  section.items.map((item) => item.id),
);

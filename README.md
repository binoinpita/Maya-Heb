# Maya-Heb

תרגול אינטראקטיבי בעברית לקראת **מבחן תנופה**: הבנת הנקרא, שאלות לשון ואסטרטגיות מהדף "טיפים לפני מבחן תנופה".

האפליקציה בנויה ב־Next.js, מחוברת ל־Neon Auth ול־Postgres, ומיועדת לפריסה ב־Vercel.

## מה יש בתרגול

- רשימת אסטרטגיות בארבעה חלקים: לפני שמתחילים, כשקוראים, כשעונים, לפני שמגישים
- שעון אופציונלי של 90 דקות
- שלושה קטעים קצרים עם טבלאות ומלבני מידע
- תצוגת כותרת ואיור לפני השאלות
- כפתור רמז מההקשר למילים לא מוכרות
- שאלות אמריקאיות עם הנחיה לקרוא את כל 4 האפשרויות
- שאלות הסבירו עם `כי...` ופרט מהטקסט
- בדיקת "כתבו במילים שלכם" בלי להעניש על שגיאות כתיב
- סימון כוכבית ומסך בדיקה לפני הגשה

## התקנה מקומית

1. העתיקו את `.env.example` אל `.env.local` ומלאו ערכים, או משכו מ־Vercel:

```powershell
vercel env pull .env.local --yes
```

2. ודאו שקיימים:

- `DATABASE_URL`
- `NEON_AUTH_BASE_URL`
- `NEON_AUTH_COOKIE_SECRET` (לפחות 32 תווים)

3. דחפו סכמה והריצו:

```powershell
npm install
npm run db:push
npm run dev
```

אם משתני Neon Auth חסרים בסביבה מקומית, תופיע באנר הדגמה. בפרודקשן Neon Auth חובה.

## בדיקה, שמירה ופריסה

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\verify.ps1
git add .
git commit -m "Build Maya-Heb practice app"
git push -u origin main
vercel --prod
```

או:

```powershell
npm run deploy
```

## Neon Auth אחרי הפריסה

הוסיפו את כתובת הפרודקשן של Vercel לרשימת המקורות המהימנים של Neon Auth, אחרת הכניסה תיכשל עם Invalid origin:

```powershell
npx neon@latest neon-auth domain add https://maya-heb.vercel.app --project-id $env:NEON_PROJECT_ID
```

Localhost כבר מאושר לפיתוח.

## API

- `GET /api/health` — בדיקת חיים, בלי סודות
- `POST /api/practice` — התחלת תרגול (דורש התחברות)
- `PATCH /api/practice/[id]` — שמירת תשובות, כוכביות, שעון ורשימת אסטרטגיות
- `GET /api/history` — היסטוריה של המשתמש המחובר

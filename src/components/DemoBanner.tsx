import { isDemoMode } from "@/lib/env";

export function DemoBanner() {
  if (!isDemoMode()) {
    return null;
  }

  return (
    <div className="bg-[#fff4d8] text-[#6a4b16] px-4 py-3 text-center text-sm">
      מצב הדגמה מקומי: חסרים משתני Neon Auth. אפשר לתרגל בלי חשבון, אבל בפרודקשן
      ההתחברות האמיתית חובה.
    </div>
  );
}

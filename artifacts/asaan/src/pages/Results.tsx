import { useTranslation } from "react-i18next";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { SchemeCard } from "@/components/SchemeCard";
import { useStore } from "@/lib/store";
import { matchSchemes } from "@/lib/scheme-match";
import { SCHEMES } from "@/data/schemes";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function Results() {
  const { t } = useTranslation();
  const profile = useStore((state) => state.profile);
  const aiRecommendedSchemeIds = useStore((state) => state.aiRecommendedSchemeIds);

  // If AI has given recommendations, show those. Otherwise fall back to static matching.
  const aiSchemes =
    aiRecommendedSchemeIds.length > 0
      ? SCHEMES.filter((s) => aiRecommendedSchemeIds.includes(s.id)).sort(
          (a, b) => b.amount - a.amount
        )
      : null;

  const staticSchemes = matchSchemes(profile);
  const matchedSchemes = aiSchemes ?? staticSchemes;
  const isAiFiltered = aiSchemes !== null && aiSchemes.length > 0;

  const totalAmount = matchedSchemes.reduce((acc, curr) => acc + curr.amount, 0);

  const [displayAmount, setDisplayAmount] = useState(0);

  useEffect(() => {
    // Count up animation
    let start = 0;
    const duration = 1000;
    const increment = totalAmount / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= totalAmount) {
        setDisplayAmount(totalAmount);
        clearInterval(timer);
      } else {
        setDisplayAmount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [totalAmount]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />
      
      <main className="pt-14 px-4 max-w-md mx-auto">
        {/* Banner */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-[#FF9933] text-white rounded-b-2xl -mx-4 px-4 pt-6 pb-8 mb-6 shadow-md text-center"
        >
          <h2 className="text-sm font-medium uppercase tracking-wide opacity-90 mb-1">
            {t("results.total_benefits", { defaultValue: "Total Benefits You're Eligible For" })}
          </h2>
          <div className="text-4xl font-extrabold mb-2">
            ₹{displayAmount.toLocaleString('en-IN')}
          </div>
          <div className="inline-block bg-white/20 px-3 py-1 rounded-full text-xs font-bold">
            {t("results.missing_banner", { defaultValue: "You're missing out — let's fix that! 💰" })}
          </div>
        </motion.div>

        {isAiFiltered && (
          <>
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 mb-2 flex items-start gap-2">
              <span style={{ fontSize: 16 }}>✨</span>
              <p className="text-xs text-blue-700 leading-snug">
                {t("results.ai_filtered", {
                  defaultValue: "Showing schemes based on your latest chat preferences",
                })}
              </p>
            </div>
            <button
              onClick={() => useStore.getState().setAiRecommendations([], "")}
              className="text-xs text-gray-400 underline mb-3 block mx-auto"
            >
              {t("results.reset_filter", { defaultValue: "Show all eligible schemes instead" })}
            </button>
          </>
        )}

        {matchedSchemes.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-xl shadow-sm border border-gray-100">
            <span className="text-4xl mb-4 block">😢</span>
            <h3 className="font-bold text-gray-800">{t("results.none_title", { defaultValue: "No matches found" })}</h3>
            <p className="text-sm text-gray-500 mt-2 px-4">{t("results.none_desc", { defaultValue: "We couldn't find any schemes based on your current profile." })}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {matchedSchemes.map((scheme) => (
              <SchemeCard key={scheme.id} scheme={scheme} />
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

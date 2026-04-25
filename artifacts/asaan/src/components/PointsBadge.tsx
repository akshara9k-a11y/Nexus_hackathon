import { useStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTranslation } from "react-i18next";

export function PointsBadge() {
  const points = useStore((state) => state.points);
  const earnedActions = useStore((state) => state.earnedActions);
  const { t } = useTranslation();

  if (points === 0) return null;

  return (
    <div className="fixed bottom-20 right-4 z-50">
      <Popover>
        <PopoverTrigger asChild>
          <motion.button
            key={points}
            initial={{ scale: 0.8, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white text-[#FF9933] font-bold px-4 py-2 rounded-full shadow-lg border border-[#FF9933]/20 flex items-center gap-2"
          >
            <span className="text-xl">🏆</span>
            <span>{points} {t("rewards.pts", { defaultValue: "pts" })}</span>
          </motion.button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-4 rounded-xl" sideOffset={10}>
          <h3 className="font-bold text-[#1A237E] mb-2">{t("rewards.history", { defaultValue: "Rewards History" })}</h3>
          <ul className="space-y-2 text-sm">
            {earnedActions.length === 0 ? (
              <li className="text-gray-500">{t("rewards.empty", { defaultValue: "Complete actions to earn points!" })}</li>
            ) : (
              earnedActions.map((action, i) => (
                <li key={i} className="flex justify-between items-center">
                  <span className="text-gray-600 truncate">{action}</span>
                  <span className="text-[#138808] font-bold whitespace-nowrap ml-2">+100</span>
                </li>
              ))
            )}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  );
}

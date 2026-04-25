import { useTranslation } from "react-i18next";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { useStore } from "@/lib/store";
import { Trophy, Star, Target, BellRing, Edit3 } from "lucide-react";

export default function Profile() {
  const { t } = useTranslation();
  const { profile, points } = useStore();

  const milestones = [
    { threshold: 100, label: t("profile.milestone.100", { defaultValue: "Scheme Starter 🌱" }) },
    { threshold: 200, label: t("profile.milestone.200", { defaultValue: "Benefit Seeker 💰" }) },
    { threshold: 300, label: t("profile.milestone.300", { defaultValue: "Smart Citizen 🧠" }) },
    { threshold: 400, label: t("profile.milestone.400", { defaultValue: "Asaan Champion 🏆" }) },
  ];

  let currentMilestone = null;
  let nextMilestone = milestones[0];
  
  for (let i = 0; i < milestones.length; i++) {
    if (points >= milestones[i].threshold) {
      currentMilestone = milestones[i];
      nextMilestone = milestones[i+1] || null;
    }
  }

  const progress = nextMilestone ? ((points - (currentMilestone?.threshold || 0)) / (nextMilestone.threshold - (currentMilestone?.threshold || 0))) * 100 : 100;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />
      
      <main className="pt-16 px-4 max-w-md mx-auto">
        
        {/* Profile Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6 relative">
          <button className="absolute top-4 right-4 p-2 text-gray-400 hover:text-[#FF9933]">
            <Edit3 className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-[#1A237E]/10 rounded-full flex items-center justify-center text-2xl">👤</div>
            <div>
              <h2 className="font-bold text-xl text-[#1A237E]">{t("profile.title", { defaultValue: "My Profile" })}</h2>
              <p className="text-sm text-gray-500">{profile.state || "Not set"}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
            <div className="bg-gray-50 p-2 rounded-lg">
              <span className="text-gray-500 text-xs block">Income</span>
              <span className="font-semibold text-gray-800">₹{profile.income?.toLocaleString('en-IN') || "0"}</span>
            </div>
            <div className="bg-gray-50 p-2 rounded-lg">
              <span className="text-gray-500 text-xs block">Occupation</span>
              <span className="font-semibold text-gray-800 capitalize">{profile.occupation || "N/A"}</span>
            </div>
            <div className="bg-gray-50 p-2 rounded-lg">
              <span className="text-gray-500 text-xs block">Age</span>
              <span className="font-semibold text-gray-800">{profile.age || "N/A"} yrs</span>
            </div>
            <div className="bg-gray-50 p-2 rounded-lg">
              <span className="text-gray-500 text-xs block">Family Size</span>
              <span className="font-semibold text-gray-800">{profile.familySize || "1"} members</span>
            </div>
          </div>
        </div>

        {/* Rewards Section */}
        <div className="bg-[#1A237E] rounded-2xl p-5 text-white shadow-lg mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          
          <h3 className="font-bold flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-[#FF9933]" />
            {t("profile.rewards", { defaultValue: "Rewards & Points" })}
          </h3>
          
          <div className="flex items-end justify-between mb-2">
            <div>
              <div className="text-4xl font-extrabold text-[#FF9933]">{points}</div>
              <div className="text-xs opacity-80 uppercase tracking-wide">Total Points</div>
            </div>
            {currentMilestone && (
              <div className="text-right">
                <div className="bg-[#138808] px-3 py-1 rounded-full text-xs font-bold inline-block mb-1 shadow-sm">
                  {currentMilestone.label}
                </div>
                <div className="text-[10px] opacity-70">Current Badge</div>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {nextMilestone && (
            <div className="mt-6">
              <div className="flex justify-between text-xs mb-1 font-medium opacity-90">
                <span>{currentMilestone ? currentMilestone.threshold : 0} pts</span>
                <span>{nextMilestone.threshold} pts</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                <div className="bg-[#FF9933] h-2 rounded-full" style={{ width: `${progress}%` }}></div>
              </div>
              <div className="text-xs text-center mt-2 opacity-80 flex items-center justify-center gap-1">
                <Target className="w-3 h-3" />
                {nextMilestone.threshold - points} pts to {nextMilestone.label}
              </div>
            </div>
          )}
        </div>

        {/* Smart Alerts */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-start gap-4">
          <div className="w-10 h-10 bg-[#FF9933]/10 rounded-full flex items-center justify-center shrink-0 text-[#FF9933]">
            <BellRing className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-gray-800 text-sm">Smart Alerts Active</h4>
            <p className="text-xs text-gray-500 mt-1">We'll notify you on WhatsApp when a new scheme matches your profile or application deadlines approach.</p>
          </div>
        </div>

      </main>
      <BottomNav />
    </div>
  );
}

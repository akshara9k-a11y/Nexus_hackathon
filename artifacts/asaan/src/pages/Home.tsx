import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion, useAnimation } from "framer-motion";
import { Mic, ArrowRight, FileCheck, Users, Bot } from "lucide-react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />
      
      <main className="pt-14 px-4 max-w-md mx-auto">
        {/* Hero Section */}
        <div className="text-center py-10">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-24 h-24 bg-white rounded-full mx-auto shadow-md flex items-center justify-center mb-6"
          >
            <span className="text-5xl">🇮🇳</span>
          </motion.div>
          <h2 className="text-3xl font-extrabold text-[#1A237E] mb-2">{t("home.title", { defaultValue: "Asaan" })}</h2>
          <p className="text-gray-600 font-medium">{t("home.tagline", { defaultValue: "Your rightful schemes, in simple language" })}</p>
        </div>

        {/* Stat Banner */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-[#FF9933]/10 to-[#138808]/10 rounded-2xl p-4 mb-8 border border-white/50 shadow-sm text-center"
        >
          <div className="text-2xl font-bold text-[#1A237E]">700+</div>
          <div className="text-sm text-gray-700">{t("home.stat_banner", { defaultValue: "schemes available • 60% of citizens miss out on benefits" })}</div>
        </motion.div>

        {/* Main CTA */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-10"
        >
          <Link href="/chat" className="block w-full bg-[#138808] hover:bg-[#138808]/90 text-white text-center py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2">
            <span>{t("home.cta", { defaultValue: "Find Your Schemes" })}</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>

        {/* Features */}
        <div className="mb-8">
          <h3 className="text-lg font-bold text-[#1A237E] mb-4">{t("home.features_title", { defaultValue: "Features of Asaan" })}</h3>
          <div className="grid grid-cols-2 gap-3">
            <FeatureCard icon={<Mic className="w-6 h-6 text-[#FF9933]" />} title={t("home.feature1.title", { defaultValue: "Voice Input" })} emoji="🎙️" />
            <FeatureCard icon={<Bot className="w-6 h-6 text-[#138808]" />} title={t("home.feature2.title", { defaultValue: "AI Matching" })} emoji="🤖" />
            <FeatureCard icon={<FileCheck className="w-6 h-6 text-[#1A237E]" />} title={t("home.feature3.title", { defaultValue: "Step-by-step Guide" })} emoji="📋" />
            <FeatureCard icon={<Users className="w-6 h-6 text-[#FF9933]" />} title={t("home.feature4.title", { defaultValue: "Family Mode" })} emoji="👨‍👩‍👧" />
          </div>
        </div>

      </main>
      <BottomNav />
    </div>
  );
}

function FeatureCard({ icon, title, emoji }: { icon: React.ReactNode, title: string, emoji: string }) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center text-center gap-2">
      <div className="text-2xl">{emoji}</div>
      <div className="font-semibold text-sm text-gray-800">{title}</div>
    </div>
  );
}

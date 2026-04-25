import { motion } from "framer-motion";
import { Volume2 } from "lucide-react";
import { speak } from "@/lib/voice";
import { useTranslation } from "react-i18next";

interface ChatBubbleProps {
  role: "user" | "assistant";
  content: string;
}

export function ChatBubble({ role, content }: ChatBubbleProps) {
  const isUser = role === "user";
  const { i18n } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full ${isUser ? "justify-end" : "justify-start"} mb-4`}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2 relative ${
          isUser
            ? "bg-[#FF9933]/10 text-[#1A237E] rounded-tr-sm"
            : "bg-white text-gray-800 rounded-tl-sm shadow-sm border border-gray-100"
        }`}
      >
        <div className="text-[15px] whitespace-pre-wrap">{content}</div>
        
        {!isUser && (
          <button
            onClick={() => speak(content, i18n.language, false)}
            className="absolute -right-8 bottom-0 p-1.5 text-gray-400 hover:text-[#138808] rounded-full"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

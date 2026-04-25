import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { Mic, Send, VolumeX, Volume2 } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { ChatBubble } from "@/components/ChatBubble";
import { TypingDots } from "@/components/TypingDots";
import { QuickReplies } from "@/components/QuickReplies";
import { useStore } from "@/lib/store";
import { speak, getSpeechLang } from "@/lib/voice";
import { useAsaanChat } from "@workspace/api-client-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { SCHEMES } from "@/data/schemes";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const CHAT_SESSION_KEY = "asaan-chat-session";

// Maps recognizable keywords (in English and major Indian languages) to the
// scheme IDs declared in `SCHEMES`. Whenever the AI's reply mentions any of
// the keywords for a scheme, that scheme is treated as "recommended".
const SCHEME_KEYWORDS: { id: number; keywords: string[] }[] = [
  { id: 1, keywords: ["pmay", "pradhan mantri awas", "awas yojana", "housing", "आवास", "घर", "ಮನೆ", "வீடு", "വീട്"] },
  { id: 2, keywords: ["pm kisan", "pm-kisan", "kisan samman", "samman nidhi", "किसान सम्मान", "ರೈತ ಸಮ್ಮಾನ", "விவசாயி சம்மான்"] },
  { id: 3, keywords: ["ayushman", "pmjay", "jan arogya", "health insurance", "आयुष्मान", "ಆರೋಗ್ಯ ವಿಮೆ", "ஆரோக்கிய காப்பீடு"] },
  { id: 4, keywords: ["ujjwala", "lpg", "gas connection", "cylinder", "उज्ज्वला", "ಗ್ಯಾಸ್", "கேஸ்"] },
  { id: 5, keywords: ["mudra", "business loan", "micro finance", "मुद्रा", "ಮುದ್ರಾ", "முத்ரா"] },
  { id: 6, keywords: ["mgnrega", "nrega", "job guarantee", "job card", "मनरेगा", "ನರೇಗಾ", "எம்ஜிஎன்ஆர்இஜிஏ"] },
  { id: 7, keywords: ["sukanya", "samriddhi", "girl child", "daughter", "सुकन्या", "ಸುಕನ್ಯಾ", "சுகன்யா"] },
  { id: 8, keywords: ["matru vandana", "pmmvy", "pregnancy", "maternity", "मातृ वंदना", "ಮಾತೃ ವಂದನಾ", "தாய்மை"] },
  { id: 9, keywords: ["kisan credit", "kcc", "credit card", "किसान क्रेडिट", "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್", "கிசான் கிரெடிட்"] },
  { id: 10, keywords: ["svanidhi", "street vendor", "pm svanidhi", "स्वनिधि", "ಸ್ವನಿಧಿ", "ஸ்வநிதி"] },
  { id: 11, keywords: ["nsp", "scholarship portal", "minority scholarship", "छात्रवृत्ति", "ವಿದ್ಯಾರ್ಥಿವೇತನ", "உதவித்தொகை"] },
  { id: 12, keywords: ["pm scholarship", "pmss", "ksb", "armed forces scholarship"] },
];

function extractSchemeIdsFromReply(reply: string): number[] {
  const replyLower = reply.toLowerCase();
  const matched: number[] = [];
  for (const { id, keywords } of SCHEME_KEYWORDS) {
    if (keywords.some((kw) => replyLower.includes(kw.toLowerCase()))) {
      if (SCHEMES.find((s) => s.id === id)) {
        matched.push(id);
      }
    }
  }
  return matched;
}

interface ChatSession {
  messages: Message[];
  step: number;
}

const loadChatSession = (): ChatSession | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CHAT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ChatSession;
    if (!Array.isArray(parsed.messages) || typeof parsed.step !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
};

export default function Chat() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const store = useStore();
  const initialSession = loadChatSession();
  const [messages, setMessages] = useState<Message[]>(initialSession?.messages ?? []);
  const [inputValue, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [muted, setMuted] = useState(false);
  const [step, setStep] = useState(initialSession?.step ?? 0); // 0=state, 1=income, 2=age, 3=occ, 4=family, 5=summary, 6=followup
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const LANGUAGE_NAMES: Record<string, string> = {
    en: "English",
    hi: "Hindi",
    mr: "Marathi",
    ta: "Tamil",
    te: "Telugu",
    kn: "Kannada",
    ml: "Malayalam",
  };
  const currentLanguageName = LANGUAGE_NAMES[i18n.language] || i18n.language;

  const chatMutation = useAsaanChat();
  const srRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + " " + transcript);
        setIsListening(false);
      };
      
      recognition.onerror = () => {
        setIsListening(false);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      srRef.current = recognition;
    }
  }, []);

  const toggleMic = () => {
    if (!srRef.current) {
      toast.error(t("chat.mic_not_supported", { defaultValue: "Microphone not supported on this browser" }));
      return;
    }
    
    if (isListening) {
      srRef.current.stop();
      setIsListening(false);
    } else {
      srRef.current.lang = getSpeechLang(i18n.language);
      srRef.current.start();
      setIsListening(true);
    }
  };

  useEffect(() => {
    // Scroll to bottom
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  useEffect(() => {
    // Initial welcome — only when there are no saved messages for this session
    if (messages.length === 0) {
      addAssistantMsg(t("chat.q1", { defaultValue: "Namaste! To find your schemes, which state do you live in?" }));
    }
  }, [i18n.language]);

  // Persist chat to sessionStorage so it survives page navigation but clears
  // when the app/tab is closed.
  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        CHAT_SESSION_KEY,
        JSON.stringify({ messages, step })
      );
    } catch {
      // ignore quota or serialization errors
    }
  }, [messages, step]);

  const addAssistantMsg = (content: string) => {
    setMessages(prev => [...prev, { role: "assistant", content }]);
    speak(content, i18n.language, muted);
  };

  const handleSend = async () => {
    if (!inputValue.trim()) return;
    const text = inputValue;
    setInput("");
    await processUserMessage(text, text);
  };

  const processUserMessage = async (val: string, label: string) => {
    setMessages(prev => [...prev, { role: "user", content: label }]);
    setIsTyping(true);

    // Save locally
    if (step === 0) store.setProfile({ state: val });
    else if (step === 1) store.setProfile({ income: parseInt(val.replace(/[^0-9]/g, '') || "100000") });
    else if (step === 2) store.setProfile({ age: parseInt(val) || 30 });
    else if (step === 3) store.setProfile({ occupation: val });
    else if (step === 4) store.setProfile({ familySize: parseInt(val) || 1 });

    const nextStep = step + 1;
    setStep(nextStep);

    setTimeout(async () => {
      if (nextStep === 1) addAssistantMsg(t("chat.q2", { defaultValue: "What is your family's annual income?" }));
      else if (nextStep === 2) addAssistantMsg(t("chat.q3", { defaultValue: "What is your age?" }));
      else if (nextStep === 3) addAssistantMsg(t("chat.q4", { defaultValue: "What do you do for work?" }));
      else if (nextStep === 4) addAssistantMsg(t("chat.q5", { defaultValue: "How many people are in your family?" }));
      else if (nextStep === 5) {
        // Summary Call
        const p = store.profile;
        const ctx = `Phase: SUMMARY. Profile: state=${p.state} income=${p.income} age=${p.age} occupation=${p.occupation} family=${p.familySize}. Generate a personalized scheme summary mentioning specific schemes they likely qualify for and total benefit amount in rupees. Be warm and encouraging. Reply ONLY in ${currentLanguageName}.`;
        
        try {
          const res = await chatMutation.mutateAsync({
            data: {
              languageCode: i18n.language,
              languageName: currentLanguageName,
              systemContext: ctx,
              messages: [{ role: "user", content: "Summarize my schemes" }]
            }
          });
          setIsTyping(false);
          addAssistantMsg(res.reply);

          const extractedIds = extractSchemeIdsFromReply(res.reply);
          if (extractedIds.length > 0) {
            store.setAiRecommendations(extractedIds, res.reply);
          }

          if (store.addPoints("chat_profile", 100)) {
            toast.success(t("rewards.100pts", { defaultValue: "+100 pts! 🎉" }));
          }
          
        } catch (e) {
          setIsTyping(false);
          addAssistantMsg(t("chat.error", { defaultValue: "Sorry, I had trouble thinking. Let's look at your results." }));
        }
      } else {
        // Follow up — send the FULL conversation history (including the scheme summary)
        // plus the new user message so the AI has full context.
        const fullHistory = [...messages, { role: "user" as const, content: val }];
        try {
          const res = await chatMutation.mutateAsync({
            data: {
              languageCode: i18n.language,
              languageName: currentLanguageName,
              systemContext: `Phase: FOLLOW-UP OPEN CHAT. The user has already provided their profile (state, income, age, occupation, family size) and received their personalized scheme suggestions. Now they can ask ANY question freely — such as which scheme suits them best, how to shortlist schemes, eligibility details, documents needed, application steps, or comparisons between schemes. Answer helpfully and warmly in ${currentLanguageName}. After every answer, always invite them to ask another question.`,
              messages: fullHistory
            }
          });
          setIsTyping(false);
          addAssistantMsg(res.reply);

          const extractedIds = extractSchemeIdsFromReply(res.reply);
          if (extractedIds.length > 0) {
            store.setAiRecommendations(extractedIds, res.reply);
          }
        } catch (e) {
          setIsTyping(false);
          addAssistantMsg(t("chat.error", { defaultValue: "Sorry, I couldn't connect." }));
        }
      }
      if (nextStep < 5) setIsTyping(false);
    }, 1000);
  };

  const quickOptions = () => {
    if (step === 0) return [
      { value: "Maharashtra", label: t("state.mh", { defaultValue: "Maharashtra" }) },
      { value: "Uttar Pradesh", label: t("state.up", { defaultValue: "Uttar Pradesh" }) },
      { value: "Tamil Nadu", label: t("state.tn", { defaultValue: "Tamil Nadu" }) },
      { value: "Karnataka", label: t("state.ka", { defaultValue: "Karnataka" }) },
    ];
    if (step === 1) return [
      { value: "50000", label: t("inc.u1", { defaultValue: "Below ₹1L" }) },
      { value: "150000", label: t("inc.1_2", { defaultValue: "₹1L - ₹2L" }) },
      { value: "250000", label: t("inc.2_3", { defaultValue: "₹2L - ₹3L" }) },
      { value: "400000", label: t("inc.3_5", { defaultValue: "₹3L - ₹5L" }) },
      { value: "600000", label: t("inc.a5", { defaultValue: "Above ₹5L" }) },
    ];
    if (step === 2) return [
      { value: "17", label: t("age.u18", { defaultValue: "Below 18" }) },
      { value: "22", label: t("age.18_25", { defaultValue: "18-25" }) },
      { value: "30", label: t("age.26_35", { defaultValue: "26-35" }) },
      { value: "40", label: t("age.36_50", { defaultValue: "36-50" }) },
      { value: "55", label: t("age.51_60", { defaultValue: "51-60" }) },
      { value: "65", label: t("age.a60", { defaultValue: "Above 60" }) },
    ];
    if (step === 3) return [
      { value: "farmer", label: t("occ.farmer", { defaultValue: "Farmer" }) },
      { value: "labor", label: t("occ.labor", { defaultValue: "Labor" }) },
      { value: "student", label: t("occ.student", { defaultValue: "Student" }) },
      { value: "business", label: t("occ.business", { defaultValue: "Business" }) },
      { value: "vendor", label: t("occ.vendor", { defaultValue: "Vendor" }) },
      { value: "homemaker", label: t("occ.homemaker", { defaultValue: "Homemaker" }) },
    ];
    if (step === 4) return [
      { value: "1", label: "1" }, { value: "2", label: "2" },
      { value: "3", label: "3" }, { value: "4", label: "4" },
      { value: "5", label: "5" }, { value: "6", label: "6+" },
    ];
    return [];
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-[#ECE5DD]">
      {/* WhatsApp Header */}
      <header className="flex items-center justify-between px-4 h-16 bg-[#128C7E] text-white shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-xl">🇮🇳</div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Asaan AI</h1>
            <p className="text-xs text-white/80">Online</p>
          </div>
        </div>
        <button onClick={() => {
          setMuted(!muted);
          if (!muted) window.speechSynthesis.cancel();
        }} className="p-2">
          {muted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4" ref={scrollRef}>
        {messages.map((msg, i) => (
          <ChatBubble key={i} role={msg.role} content={msg.content} />
        ))}
        {isTyping && (
          <div className="flex w-full justify-start mb-4">
            <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100">
              <TypingDots />
            </div>
          </div>
        )}
        
        {!isTyping && step < 5 && (
          <QuickReplies options={quickOptions()} onSelect={processUserMessage} />
        )}
        
        {step >= 5 && !isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center my-6">
            <Link href="/results" className="bg-[#1A237E] text-white px-6 py-3 rounded-full font-bold shadow-md flex items-center gap-2">
              📋 {t("chat.view_results", { defaultValue: "View Results" })}
            </Link>
          </motion.div>
        )}
        {step >= 5 && !isTyping && (
          <p className="text-center text-xs text-gray-500 mb-2">{t("chat.followup", { defaultValue: "You can ask me anything about these schemes 💬" })}</p>
        )}
      </div>

      {/* Input Area */}
      <div className="p-2 bg-transparent pb-[80px]">
        <div className="flex items-end gap-2 max-w-md mx-auto relative z-10">
          <div className="flex-1 bg-white rounded-3xl flex items-center px-2 py-1 shadow-sm min-h-[50px]">
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={
                step >= 5
                  ? t("chat.followup_placeholder", { defaultValue: "Ask anything about your schemes..." })
                  : t("chat.placeholder", { defaultValue: "Message" })
              }
              className="flex-1 bg-transparent px-3 py-2 outline-none text-base"
              disabled={isTyping}
            />
            <button 
              onClick={toggleMic}
              className={`p-2 rounded-full text-gray-500 transition-colors ${isListening ? 'text-red-500 bg-red-50' : 'hover:bg-gray-100'}`}
            >
              {isListening ? (
                <div className="relative">
                  <Mic className="w-6 h-6 relative z-10" />
                  <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-30"></div>
                </div>
              ) : (
                <Mic className="w-6 h-6" />
              )}
            </button>
          </div>
          {inputValue.trim() && (
            <button onClick={handleSend} className="w-[50px] h-[50px] bg-[#128C7E] rounded-full flex items-center justify-center text-white shrink-0 shadow-sm">
              <Send className="w-5 h-5 ml-1" />
            </button>
          )}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}

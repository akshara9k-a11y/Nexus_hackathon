import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Check, Camera, CheckCircle2, XCircle, Loader2, ExternalLink, ChevronDown } from "lucide-react";
import { Scheme } from "@/data/schemes";
import { useAsaanVerifyDocument } from "@workspace/api-client-react";
import { useStore } from "@/lib/store";
import { toast } from "sonner";

interface SchemeCardProps {
  scheme: Scheme;
}

export function SchemeCard({ scheme }: SchemeCardProps) {
  const { t, i18n } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [verifyingDoc, setVerifyingDoc] = useState<string | null>(null);
  const [verifyResults, setVerifyResults] = useState<Record<string, {isCorrect: boolean, message: string}>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeDocForUpload, setActiveDocForUpload] = useState<string | null>(null);
  
  const verifyMutation = useAsaanVerifyDocument();
  const store = useStore();

  const totalDocs = scheme.documentKeys.length;
  const checkedCount = Object.values(checkedDocs).filter(Boolean).length;
  const progress = totalDocs === 0 ? 100 : (checkedCount / totalDocs) * 100;

  const handleCheck = (docKey: string, val: boolean) => {
    const newChecked = { ...checkedDocs, [docKey]: val };
    setCheckedDocs(newChecked);
    
    if (Object.values(newChecked).filter(Boolean).length === totalDocs && totalDocs > 0) {
      if (store.addPoints(`docs_${scheme.id}`, 100)) {
        toast.success(t("rewards.100pts", { defaultValue: "+100 pts! 🎉" }));
      }
    }
  };

  const triggerCamera = (docKey: string) => {
    setActiveDocForUpload(docKey);
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeDocForUpload) return;
    
    setVerifyingDoc(activeDocForUpload);
    const docKey = activeDocForUpload;
    setActiveDocForUpload(null);

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const result = ev.target?.result as string;
      // result is a data URL like "data:image/jpeg;base64,/9j/4AAQ..."
      const [prefix, base64] = result.split(',');
      const mediaType = prefix.split(':')[1].split(';')[0] as any; // "image/jpeg"
      
      const docNameStr = t(docKey, { defaultValue: docKey.replace('docs.', '') });
      const schemeNameStr = t(scheme.nameKey, { defaultValue: scheme.nameKey });

      try {
        const res = await verifyMutation.mutateAsync({
          data: {
            documentName: docNameStr,
            schemeName: schemeNameStr,
            languageCode: i18n.language,
            languageName: i18n.language,
            imageBase64: base64,
            mediaType: mediaType
          }
        });

        setVerifyResults(prev => ({
          ...prev,
          [docKey]: { isCorrect: res.isCorrect, message: res.message }
        }));

        if (res.isCorrect) {
          handleCheck(docKey, true);
        }
      } catch (err) {
        setVerifyResults(prev => ({
          ...prev,
          [docKey]: { isCorrect: false, message: t("results.verify_error", { defaultValue: "Verification failed. Try again." }) }
        }));
      } finally {
        setVerifyingDoc(null);
      }
    };
    reader.readAsDataURL(file);
    
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleApply = () => {
    window.open(scheme.link, '_blank');
    if (store.addPoints(`apply_${scheme.id}`, 100)) {
      toast.success(t("rewards.100pts", { defaultValue: "+100 pts! 🎉" }));
    }
  };

  const isHighConfidence = scheme.confidence >= 80;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-4">
      {/* Hidden file input for camera */}
      <input 
        type="file" 
        accept="image/*" 
        capture="environment" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handleFileUpload}
      />

      <div 
        className="p-4 cursor-pointer flex flex-col"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 pr-2">
            <h3 className="font-bold text-lg text-[#1A237E] leading-tight">{t(scheme.nameKey, { defaultValue: scheme.nameKey })}</h3>
            <p className="text-xs text-gray-500 uppercase tracking-wide mt-1">{t(scheme.ministryKey, { defaultValue: scheme.ministryKey })}</p>
          </div>
          <div className={`px-2 py-1 rounded-md text-xs font-bold whitespace-nowrap ${isHighConfidence ? 'bg-[#138808]/10 text-[#138808]' : 'bg-yellow-100 text-yellow-800'}`}>
            {scheme.confidence}% Match
          </div>
        </div>
        
        <div className="flex justify-between items-end mt-2">
          <div>
            <div className="text-2xl font-extrabold text-[#138808]">₹{scheme.amount.toLocaleString('en-IN')}</div>
            <div className="text-sm text-gray-600">{t(scheme.benefitKey, { defaultValue: scheme.benefitKey })}</div>
          </div>
          <div className={`w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center transition-transform ${expanded ? 'rotate-180' : ''}`}>
            <ChevronDown className="w-5 h-5 text-gray-500" />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-gray-100"
          >
            <div className="p-4 bg-gray-50/50">
              
              {/* Documents Checklist */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-gray-800 text-sm flex items-center gap-1">
                    <Check className="w-4 h-4 text-[#FF9933]" />
                    {t("results.documents", { defaultValue: "Documents Needed" })}
                  </h4>
                  <span className="text-xs font-medium text-gray-500">{checkedCount}/{totalDocs}</span>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-1.5 mb-4 overflow-hidden">
                  <motion.div 
                    className="bg-[#138808] h-1.5 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>

                <div className="space-y-3">
                  {scheme.documentKeys.map((docKey) => {
                    const isVerifying = verifyingDoc === docKey;
                    const vResult = verifyResults[docKey];
                    const isChecked = checkedDocs[docKey] || false;
                    
                    return (
                      <div key={docKey} className="flex flex-col gap-1">
                        <div className="flex items-start justify-between gap-2 p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
                          <label className="flex items-start gap-3 flex-1 cursor-pointer">
                            <div className="mt-0.5">
                              <input 
                                type="checkbox" 
                                className="w-5 h-5 rounded border-gray-300 text-[#138808] focus:ring-[#138808]"
                                checked={isChecked}
                                onChange={(e) => handleCheck(docKey, e.target.checked)}
                              />
                            </div>
                            <span className={`text-sm ${isChecked ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                              {t(docKey, { defaultValue: docKey.replace('docs.', '') })}
                            </span>
                          </label>
                          <button 
                            onClick={() => triggerCamera(docKey)}
                            disabled={isVerifying}
                            className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors shrink-0"
                          >
                            {isVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                          </button>
                        </div>
                        {/* Verification Result Inline */}
                        {vResult && !isVerifying && (
                          <motion.div 
                            initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                            className={`flex items-start gap-1.5 px-2 py-1 text-xs rounded ${vResult.isCorrect ? 'text-[#138808] bg-[#138808]/10' : 'text-red-600 bg-red-50'}`}
                          >
                            {vResult.isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                            <span>{vResult.message}</span>
                          </motion.div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Steps */}
              <div className="mb-6">
                <h4 className="font-bold text-gray-800 text-sm mb-3">{t("results.steps", { defaultValue: "How to Apply" })}</h4>
                <div className="space-y-3">
                  {scheme.stepKeys.map((stepKey, idx) => (
                    <div key={idx} className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#FF9933]/10 text-[#FF9933] flex items-center justify-center font-bold text-xs shrink-0">
                        {idx + 1}
                      </div>
                      <div className="text-sm text-gray-700 pt-0.5">
                        {t(stepKey, { defaultValue: stepKey })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Apply Button */}
              <button 
                onClick={handleApply}
                className="w-full bg-[#1A237E] hover:bg-[#1A237E]/90 text-white font-bold py-3 rounded-xl shadow-md flex items-center justify-center gap-2 transition-transform active:scale-95"
              >
                <span>{t("results.apply_now", { defaultValue: "Apply Now" })}</span>
                <ExternalLink className="w-4 h-4" />
              </button>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

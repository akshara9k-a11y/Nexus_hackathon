import { motion } from "framer-motion";

interface QuickRepliesProps {
  options: { value: string; label: string }[];
  onSelect: (value: string, label: string) => void;
}

export function QuickReplies({ options, onSelect }: QuickRepliesProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-wrap gap-2 mb-4"
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onSelect(opt.value, opt.label)}
          className="bg-white border border-[#FF9933]/30 text-[#FF9933] px-4 py-2 rounded-full text-sm font-medium hover:bg-[#FF9933] hover:text-white transition-colors shadow-sm"
        >
          {opt.label}
        </button>
      ))}
    </motion.div>
  );
}

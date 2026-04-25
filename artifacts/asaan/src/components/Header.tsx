import { LanguagePicker } from "./LanguagePicker";

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-[#138808] z-50 flex items-center justify-between px-4 shadow-sm text-white">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold tracking-tight">Asaan 🇮🇳</h1>
      </div>
      <LanguagePicker />
    </header>
  );
}

import { Link, useLocation } from "wouter";
import { Home, MessageCircle, ClipboardList, Users, User } from "lucide-react";
import { useTranslation } from "react-i18next";

export function BottomNav() {
  const [location] = useLocation();
  const { t } = useTranslation();

  const tabs = [
    { href: "/", icon: Home, label: t("nav.home") },
    { href: "/chat", icon: MessageCircle, label: t("nav.chat") },
    { href: "/results", icon: ClipboardList, label: t("nav.results") },
    { href: "/family", icon: Users, label: t("nav.family") },
    { href: "/profile", icon: User, label: t("nav.profile") },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe z-50">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto">
        {tabs.map((tab) => {
          const isActive = location === tab.href;
          const Icon = tab.icon;
          return (
            <Link key={tab.href} href={tab.href} className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-[#FF9933]' : 'text-gray-500'}`}>
              <Icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

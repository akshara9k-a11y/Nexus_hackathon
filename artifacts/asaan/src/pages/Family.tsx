import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { useStore } from "@/lib/store";
import { toast } from "sonner";
import { Users, Plus, ShieldCheck } from "lucide-react";
import { matchSchemes } from "@/lib/scheme-match";

export default function Family() {
  const { t } = useTranslation();
  const store = useStore();
  const members = store.familyMembers;
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', age: '', gender: 'female', occupation: 'student' });

  // Calculate total family benefits
  let totalFamilyBenefits = 0;
  members.forEach(m => {
    // mock profile for member to run match
    const p = { age: m.age, occupation: m.occupation, gender: m.gender, income: store.profile.income }; // use family income
    const schemes = matchSchemes(p as any);
    totalFamilyBenefits += schemes.reduce((a, b) => a + b.amount, 0);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.age) return;

    store.addFamilyMember({
      name: formData.name,
      age: parseInt(formData.age),
      gender: formData.gender,
      occupation: formData.occupation
    });
    
    setShowForm(false);
    setFormData({ name: '', age: '', gender: 'female', occupation: 'student' });

    if (store.addPoints("add_family", 100)) {
      toast.success(t("rewards.100pts", { defaultValue: "+100 pts! 🎉" }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />
      
      <main className="pt-16 px-4 max-w-md mx-auto">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-[#FF9933]/10 rounded-full flex items-center justify-center mx-auto mb-3 text-[#FF9933]">
            <Users className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-[#1A237E]">{t("family.title", { defaultValue: "Family Mode" })}</h2>
          <p className="text-sm text-gray-600 mt-1">{t("family.desc", { defaultValue: "Find schemes for your entire family" })}</p>
        </div>

        {/* Total Banner */}
        <div className="bg-[#138808] text-white rounded-xl p-4 mb-6 shadow-md flex items-center justify-between">
          <div>
            <div className="text-sm opacity-90">{t("family.total_benefits", { defaultValue: "Total Family Benefits" })}</div>
            <div className="text-2xl font-bold">₹{totalFamilyBenefits.toLocaleString('en-IN')}</div>
          </div>
          <ShieldCheck className="w-8 h-8 opacity-80" />
        </div>

        {/* Member List */}
        {members.length > 0 && (
          <div className="space-y-3 mb-6">
            {members.map(m => {
              const mSchemes = matchSchemes({ age: m.age, occupation: m.occupation, gender: m.gender, income: store.profile.income } as any);
              const mTotal = mSchemes.reduce((a, b) => a + b.amount, 0);
              
              return (
                <div key={m.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
                  <div>
                    <div className="font-bold text-gray-800">{m.name}</div>
                    <div className="text-xs text-gray-500 capitalize">{m.age} yrs • {t(`occ.${m.occupation}`, { defaultValue: m.occupation })}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-[#138808]">₹{mTotal.toLocaleString('en-IN')}</div>
                    <div className="text-xs text-[#FF9933]">{mSchemes.length} schemes</div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Add Form / Button */}
        {showForm ? (
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <h3 className="font-bold mb-4">{t("family.add_member", { defaultValue: "Add Family Member" })}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">{t("family.name", { defaultValue: "Name" })}</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border rounded-lg p-2 text-sm" required />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">{t("family.age", { defaultValue: "Age" })}</label>
                <input type="number" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} className="w-full border rounded-lg p-2 text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{t("family.gender", { defaultValue: "Gender" })}</label>
                  <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} className="w-full border rounded-lg p-2 text-sm">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{t("family.occupation", { defaultValue: "Occupation" })}</label>
                  <select value={formData.occupation} onChange={e => setFormData({...formData, occupation: e.target.value})} className="w-full border rounded-lg p-2 text-sm">
                    <option value="student">Student</option>
                    <option value="farmer">Farmer</option>
                    <option value="homemaker">Homemaker</option>
                    <option value="labor">Labor</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-lg border text-gray-600 font-medium">Cancel</button>
                <button type="submit" className="flex-1 py-2 rounded-lg bg-[#FF9933] text-white font-bold">{t("family.submit", { defaultValue: "Save" })}</button>
              </div>
            </form>
          </div>
        ) : (
          members.length < 6 && (
            <button onClick={() => setShowForm(true)} className="w-full py-4 rounded-xl border-2 border-dashed border-[#FF9933]/50 text-[#FF9933] font-bold flex items-center justify-center gap-2 hover:bg-[#FF9933]/5">
              <Plus className="w-5 h-5" />
              {t("family.add_member", { defaultValue: "Add Family Member" })}
            </button>
          )
        )}
      </main>

      <BottomNav />
    </div>
  );
}

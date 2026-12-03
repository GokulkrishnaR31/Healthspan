import React, { useState, useEffect } from 'react';
import { Users, Phone, MessageCircle, Heart, ShieldCheck, CheckCircle2, UserPlus, PhoneCall, UserX, Loader2 } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function ElderCareTeam() {
  const { user } = useAuth();
  const [careTeam, setCareTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTeam() {
      try {
        const res = await api.get('/api/elder/care-team');
        if (res?.data?.care_team && Array.isArray(res.data.care_team)) {
          setCareTeam(res.data.care_team);
        } else {
          const saved = JSON.parse(localStorage.getItem('attached_caregivers') || '[]');
          if (Array.isArray(saved)) setCareTeam(saved);
        }
      } catch (e) {
        const saved = JSON.parse(localStorage.getItem('attached_caregivers') || '[]');
        if (Array.isArray(saved)) setCareTeam(saved);
      } finally {
        setLoading(false);
      }
    }
    loadTeam();
  }, [user]);

  return (
    <div className="space-y-6 font-['Outfit'] max-w-4xl mx-auto p-4">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-xs font-semibold uppercase text-indigo-600 tracking-wider">Elder Support Network</span>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Your Care Team</h1>
        <p className="text-[15px] text-slate-500 dark:text-slate-400 font-medium">Family members and healthcare professionals linked to your profile.</p>
      </div>

      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
          <p className="text-xs font-medium">Loading connected caregivers...</p>
        </div>
      ) : careTeam.length > 0 ? (
        <div className="space-y-4">
          {careTeam.map((member, idx) => (
            <div key={member.id || idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold text-xl shadow-sm shrink-0">
                  {member.name ? member.name.split(' ').map(p => p[0]).join('').slice(0, 2) : 'CG'}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{member.name}</h3>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                      {member.status || 'Active Online'}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{member.role || member.relationship}</p>
                  {member.phone && <p className="text-xs font-medium text-slate-400">{member.phone}</p>}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {member.phone && (
                  <a
                    href={`tel:${member.phone.replace(/[^0-9+]/g, '')}`}
                    className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm flex items-center gap-2 transition-all"
                  >
                    <Phone className="w-4 h-4" /> Call
                  </a>
                )}
                {member.phone && (
                  <a
                    href={`https://wa.me/${member.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#128C7E] text-white font-semibold text-sm flex items-center gap-2 shadow-sm active:scale-95 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" /> Message
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-10 px-4 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl space-y-2 bg-slate-50/50 dark:bg-slate-900/50">
          <UserX className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Caregiver Linked Yet</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Once a family member or doctor links with your Senior Care Code, their contact card will appear here automatically.
          </p>
        </div>
      )}

      {careTeam.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-slate-800 dark:text-slate-200">Caregiver Oversight Active</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Emergency alerts and daily wellness updates are shared with your linked caregivers.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

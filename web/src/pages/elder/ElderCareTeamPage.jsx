import React, { useState, useEffect } from 'react';
import MobileLayout from '../../components/MobileLayout';
import VoiceMealModal from '../../components/VoiceMealModal';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, PhoneCall, UserCheck, AlertTriangle, Copy, Check, QrCode, 
  Plus, MessageCircle, UserX, Loader2, ShieldCheck, HeartHandshake, X 
} from 'lucide-react';

export default function ElderCareTeamPage() {
  const { user } = useAuth();
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [careTeam, setCareTeam] = useState([]);
  const [elderCareCode, setElderCareCode] = useState(() => {
    return localStorage.getItem('elder_care_code') || 'ELDER-8131';
  });

  // Add Caregiver Modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newCgName, setNewCgName] = useState('');
  const [newCgPhone, setNewCgPhone] = useState('');
  const [newCgRel, setNewCgRel] = useState('Daughter');
  const [savingCg, setSavingCg] = useState(false);

  const fetchCareTeam = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/elder/care-team');
      if (res?.data) {
        if (res.data.care_code) {
          setElderCareCode(res.data.care_code);
          localStorage.setItem('elder_care_code', res.data.care_code);
        }
        if (Array.isArray(res.data.care_team)) {
          setCareTeam(res.data.care_team);
          localStorage.setItem('attached_caregivers', JSON.stringify(res.data.care_team));
        }
      }
    } catch (e) {
      console.warn('Care team fetch notice:', e);
      // Fallback: check local storage for real attached caregivers
      try {
        const saved = JSON.parse(localStorage.getItem('attached_caregivers') || '[]');
        if (Array.isArray(saved)) setCareTeam(saved);
      } catch (err) {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCareTeam();
  }, [user]);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(elderCareCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddCaregiver = async (e) => {
    e.preventDefault();
    if (!newCgName.trim() || !newCgPhone.trim()) return;

    setSavingCg(true);
    try {
      const elderName = user?.name || user?.first_name || 'Senior';
      const payload = {
        name: newCgName.trim(),
        phone: newCgPhone.trim(),
        relationship: newCgRel,
        elder_code: elderCareCode,
        elder_name: elderName
      };

      const res = await api.post('/api/elder/care-team', payload);
      if (res?.data?.member) {
        const updated = [res.data.member, ...careTeam];
        setCareTeam(updated);
        localStorage.setItem('attached_caregivers', JSON.stringify(updated));
        localStorage.setItem('caregiver_phone', newCgPhone.trim());
      }
      setNewCgName('');
      setNewCgPhone('');
      setAddModalOpen(false);
    } catch (err) {
      console.warn('Add caregiver notice:', err);
      // Optimistic local add
      const fallbackMember = {
        id: 'local_' + Date.now(),
        name: newCgName.trim(),
        phone: newCgPhone.trim(),
        role: `${newCgRel} (Primary Caregiver)`,
        relationship: newCgRel,
        status: 'Active Online',
        is_primary: true
      };
      const updated = [fallbackMember, ...careTeam];
      setCareTeam(updated);
      localStorage.setItem('attached_caregivers', JSON.stringify(updated));
      localStorage.setItem('caregiver_phone', newCgPhone.trim());
      setNewCgName('');
      setNewCgPhone('');
      setAddModalOpen(false);
    } finally {
      setSavingCg(false);
    }
  };

  return (
    <MobileLayout onOpenVoiceLog={() => setIsVoiceModalOpen(true)}>
      <div className="space-y-6 font-['Outfit']">
        {/* Banner */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">My Care Team</h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold mt-0.5">
              Family caregivers & healthcare specialists linked to your health account
            </p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-2xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* ── MY UNIQUE SENIOR CARE LINK CODE CARD ── */}
        <div className="p-6 rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/5 via-white dark:via-slate-900 to-emerald-500/10 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Senior Care Linking Code</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">
                  Share this code with your children or caregiver to link accounts
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Unique Senior ID</p>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-wider">{elderCareCode}</p>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copy Code
                </>
              )}
            </button>
          </div>
        </div>

        {/* ── ATTACHED CAREGIVERS LIST ── */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>Connected Caregivers ({careTeam.length})</span>
            </h2>

            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Attach Caregiver</span>
            </button>
          </div>

          {loading ? (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
              <p className="text-xs font-medium">Checking connected caregivers...</p>
            </div>
          ) : careTeam.length > 0 ? (
            <div className="space-y-3">
              {careTeam.map((member, idx) => (
                <div 
                  key={member.id || idx} 
                  className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-3 flex-wrap"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base font-extrabold text-slate-900 dark:text-white">{member.name}</span>
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                        {member.status || 'Active Online'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">{member.role || member.relationship}</p>
                    {member.phone && (
                      <p className="text-[11px] text-slate-400 font-medium">{member.phone}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {member.phone && (
                      <a
                        href={`tel:${member.phone.replace(/[^0-9+]/g, '')}`}
                        className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all"
                      >
                        <PhoneCall className="w-4 h-4" /> Call
                      </a>
                    )}
                    {member.phone && (
                      <a
                        href={`https://wa.me/${member.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3 bg-[#25D366] hover:bg-[#128C7E] text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                        title="WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 px-4 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <UserX className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">No Caregiver Linked Yet</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  Share your Senior Code <span className="font-bold text-emerald-600 dark:text-emerald-400">{elderCareCode}</span> with your child or doctor, or click "Attach Caregiver" above to enter their contact details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="mt-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Attach Primary Caregiver
              </button>
            </div>
          )}
        </div>

        {/* Emergency SOS Drawer Info */}
        <div className="p-5 rounded-3xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 space-y-2">
          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 text-sm font-extrabold">
            <AlertTriangle className="w-5 h-5" /> Emergency Support 24/7
          </div>
          <p className="text-xs text-rose-800 dark:text-rose-300 font-medium">
            In case of emergency, tap the red SOS button in the top navigation bar or dial 108 immediately.
          </p>
        </div>
      </div>

      {/* ── ATTACH CAREGIVER MODAL ── */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-emerald-500" />
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Attach Family Caregiver</h3>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCaregiver} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-1">
                  Caregiver Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Kumar"
                  value={newCgName}
                  onChange={(e) => setNewCgName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-medium outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-1">
                  Relationship
                </label>
                <select
                  value={newCgRel}
                  onChange={(e) => setNewCgRel(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-medium outline-none focus:border-emerald-500"
                >
                  <option value="Daughter">Daughter</option>
                  <option value="Son">Son</option>
                  <option value="Spouse">Spouse</option>
                  <option value="Family Member">Family Member</option>
                  <option value="Geriatric Specialist">Geriatric Specialist</option>
                  <option value="Personal Nurse">Personal Nurse</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +91 98765 43210"
                  value={newCgPhone}
                  onChange={(e) => setNewCgPhone(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-medium outline-none focus:border-emerald-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCg}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  {savingCg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>Save & Link</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <VoiceMealModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
      />
    </MobileLayout>
  );
}

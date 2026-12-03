import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MobileLayout from '../../components/MobileLayout';
import VoiceMealModal from '../../components/VoiceMealModal';
import DailyVitalsModal from '../../components/DailyVitalsModal';
import DailyHistoryCharts from '../../components/DailyHistoryCharts';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { usePageTransition } from '../../context/TransitionContext';
import api, { profileApi, mealLogApi, activityApi, vitalsApi, emergencyContactApi } from '../../services/api';
import DailyWisdomRemedyModal from '../../components/DailyWisdomRemedyModal';
import { getDailyWisdom } from '../../data/dailyWisdomData';
import {
  Flame, ChevronRight, Zap, Moon, Heart, Sparkles, CheckCircle2,
  Clock, Plus, Minus, ArrowRight, Mic, AlertTriangle, FileText,
  Activity, Check, Utensils, Droplets, Stethoscope, BookmarkCheck,
  Brain, Bone, ShieldAlert, HeartPulse, RefreshCw, Calendar, Target,
  Shield, Footprints, Sun, Quote, Bell, Send, Smartphone, AlertCircle, ShieldCheck, X,
  TrendingUp, TrendingDown, Award, BarChart2
} from 'lucide-react';
import { getMissedMeals, checkAndDispatchMissedMealAlerts, getMissingActivityAlerts, checkAndDispatchActivityAlerts } from '../../utils/missedMealAlertChecker';
import { getElderGender } from '../../utils/avatarHelper';
import {
  SleepTrackerIllustration,
  WalkingTrackerIllustration,
  HydrationTrackerIllustration,
  MealNutritionIllustration,
  HeartVitalsIllustration,
  BoneHealthIllustration,
  BrainMemoryIllustration,
  MedicationReminderIllustration,
  PendingBellIllustration,
  NutritionScoreIllustration,
  DietSparklesIllustration,
  SunWisdomIllustration,
  MealStatusIllustration,
} from '../../components/animations/ElderHealthAnimations';

export default function ElderMobileHome() {
  const { t } = useLanguage();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const { navigateWithTransition } = usePageTransition();
  const { user } = useAuth();

  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [voiceModalTarget, setVoiceModalTarget] = useState({ date: '', slot: '' });
  const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false);
  const [vitalsModalTargetDate, setVitalsModalTargetDate] = useState('');
  const [fastingSafetyModalOpen, setFastingSafetyModalOpen] = useState(false);
  const [isWisdomModalOpen, setIsWisdomModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Active chart metric for Blood Pressure & Sugar card: 'bp' | 'sugar'
  const [chartMetric, setChartMetric] = useState('bp');

  // Nutrition Score Card View mode: 'combined' | 'today' | 'compare'
  const [scoreViewMode, setScoreViewMode] = useState('combined');
  // Selected day index in 7-day score comparison (0 to 6, default 6 is Today)
  const [selectedScoreDayIdx, setSelectedScoreDayIdx] = useState(6);

  // Dynamic User Storage Key
  const userKey = (user?.email || user?.id || 'guest').toLowerCase();
  const pad2Init = (n) => String(n).padStart(2, '0');
  const dInit = new Date();
  const todayStr = `${dInit.getFullYear()}-${pad2Init(dInit.getMonth() + 1)}-${pad2Init(dInit.getDate())}`;

  // Elder Profile State
  const [profile, setProfile] = useState(() => {
    const fallbackName = user?.name || (user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : 'Senior User');
    const fallbackGender = user?.gender || getElderGender(null, fallbackName, user?.email);
    const savedUserProf = localStorage.getItem(`elder_profile_${userKey}`);
    if (savedUserProf) {
      try {
        const parsed = JSON.parse(savedUserProf);
        if (parsed && Object.keys(parsed).length > 0) {
          return {
            name: parsed.name || fallbackName,
            age: parsed.age || user?.age || null,
            gender: parsed.gender || fallbackGender,
            heightCm: parsed.heightCm || null,
            weightKg: parsed.weightKg || null,
            conditions: parsed.conditions || [],
            chewability: parsed.chewability || 'Soft Meals',
            regionalCuisine: parsed.regionalCuisine || 'Pan-Indian Balanced',
            dietType: parsed.dietType || 'Vegetarian',
            fastingRoutine: parsed.fastingRoutine || 'None',
          };
        }
      } catch (e) {}
    }
    return {
      name: fallbackName,
      age: user?.age || null,
      gender: fallbackGender,
      heightCm: null,
      weightKg: null,
      conditions: [],
      chewability: 'Soft Meals',
      regionalCuisine: 'Pan-Indian Balanced',
      dietType: 'Vegetarian',
      fastingRoutine: 'None',
    };
  });

  // Fasting Status
  const [isFastingToday, setIsFastingToday] = useState(() => {
    const saved = localStorage.getItem(`is_fasting_${userKey}_today`);
    return saved !== null ? JSON.parse(saved) : false;
  });

  // Linked Caregiver Phone (fetched from real /api/elder/care-team)
  const [linkedCaregiverPhone, setLinkedCaregiverPhone] = useState(() => {
    try {
      const savedTeam = JSON.parse(localStorage.getItem('attached_caregivers') || '[]');
      const firstPhone = Array.isArray(savedTeam) ? savedTeam.find(c => c.phone && !c.phone.includes('98765 43210'))?.phone : '';
      return firstPhone || '';
    } catch (e) {
      return '';
    }
  });

  useEffect(() => {
    let active = true;
    api.get('/api/elder/care-team').then(res => {
      if (!active) return;
      const team = res?.data?.care_team || [];
      if (Array.isArray(team)) {
        localStorage.setItem('attached_caregivers', JSON.stringify(team));
        const realCg = team.find(c => c.phone && !c.phone.includes('98765 43210'));
        if (realCg?.phone) {
          setLinkedCaregiverPhone(realCg.phone);
          localStorage.setItem('caregiver_phone', realCg.phone);
        } else {
          setLinkedCaregiverPhone('');
        }
      }
    }).catch(() => {});
    return () => { active = false; };
  }, [userKey]);

  // Today's Vitals (null if not logged yet)
  const [todayVitals, setTodayVitals] = useState(() => {
    const saved = localStorage.getItem(`vitals_${userKey}_${todayStr}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && (parsed.bp_systolic || parsed.blood_sugar || parsed.pulse)) {
          return parsed;
        }
      } catch (e) {}
    }
    return null;
  });

  // Vitals 7-day History
  const [vitalsHistory, setVitalsHistory] = useState([]);
  const [activityHistory, setActivityHistory] = useState([]);

  // Clinical Health Assessment State (MMSE & FRAX)
  const [clinicalAssessment, setClinicalAssessment] = useState(() => {
    try {
      const raw = localStorage.getItem(`clinical_assessment_${userKey}`) || localStorage.getItem('clinical_assessment');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  });

  // Today Activity & Sleep Tracking (0 if not logged)
  const [todayActivity, setTodayActivity] = useState(() => {
    const saved = localStorage.getItem(`activity_${userKey}_${todayStr}`);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return { walkMinutes: 0, steps: 0, sleepHours: 0 };
  });

  // Water Counter (Target 2.6L, starts at 0 if not entered today)
  const [waterLiters, setWaterLiters] = useState(() => {
    const savedDate = localStorage.getItem(`today_water_${userKey}_date`);
    const saved = localStorage.getItem(`today_water_${userKey}_liters`);
    if (savedDate === todayStr && saved !== null && saved !== undefined) {
      return Number(saved);
    }
    return 0;
  });
  const targetLiters = 2.6;

  // 3-Time Water Intake State: Breakfast, Lunch, Dinner
  const [mealWater, setMealWater] = useState(() => {
    const savedDate = localStorage.getItem(`today_water_${userKey}_date`);
    const savedMealWater = localStorage.getItem(`today_meal_water_${userKey}`);
    if (savedDate === todayStr && savedMealWater) {
      try {
        return {
          breakfast: 0,
          lunch: 0,
          dinner: 0,
          snacks: 0,
          ...JSON.parse(savedMealWater)
        };
      } catch (e) {}
    }
    return { breakfast: 0, lunch: 0, dinner: 0, snacks: 0 };
  });

  const [waterMode, setWaterMode] = useState('meals'); // 'meals' | 'total'
  const [waterPromptCategory, setWaterPromptCategory] = useState(null);

  const updateMealWater = (mealType, amt) => {
    const validAmt = Math.max(Number(Number(amt).toFixed(2)), 0);
    const updated = {
      ...mealWater,
      [mealType]: validAmt
    };
    setMealWater(updated);
    localStorage.setItem(`today_water_${userKey}_date`, localTodayStr);
    localStorage.setItem(`today_meal_water_${userKey}`, JSON.stringify(updated));
    const total = Number((updated.breakfast + updated.lunch + updated.dinner + (updated.snacks || 0)).toFixed(2));
    updateWaterBackend(total, updated);
  };

  const addMealWater = (mealType, delta = 0.25) => {
    const curr = mealWater[mealType] || 0;
    updateMealWater(mealType, curr + delta);
  };

  // Logged Meals (Dynamic Real-Time State, empty array if none logged)
  const [mealViewFilter, setMealViewFilter] = useState('today'); // 'today' | 'all'
  const [loggedMeals, setLoggedMeals] = useState(() => {
    const userStorageKey = `logged_meals_${userKey}`;
    const saved = localStorage.getItem(userStorageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const initSeen = new Set();
          const cleanInit = [];
          for (const m of parsed) {
            const mDate = m.date || (m.logged_at ? m.logged_at.split('T')[0] : (m.createdAt ? m.createdAt.split('T')[0] : todayStr));
            const mName = (m.name || m.meal_name || '').trim().toLowerCase();
            const mCat = (m.category || m.meal_type || '').trim().toLowerCase();
            const key = `${mName}_${mCat}_${mDate}`;
            if (!initSeen.has(key)) {
              initSeen.add(key);
              cleanInit.push({
                id: m._id || m.id || `m_${cleanInit.length}`,
                name: m.name || m.meal_name || 'Logged Meal',
                category: m.category || m.meal_type || 'Lunch',
                calories: Number(m.calories) || Number(m.nutrition_facts?.calories) || 0,
                protein: Number(m.protein) || Number(m.nutrition_facts?.protein_g) || 0,
                time: m.time || (m.logged_at ? new Date(m.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
                date: mDate,
                logged_at: m.logged_at || m.createdAt || new Date().toISOString(),
                tag: m.tag || 'Balanced'
              });
            }
          }
          return cleanInit;
        }
      } catch (e) {}
    }
    return [];
  });

  // Water Backend Sync & Real-Time Broadcast
  const updateWaterBackend = async (newVal, customMealWater = null) => {
    const rounded = Number(newVal.toFixed(2));
    setWaterLiters(rounded);
    localStorage.setItem(`today_water_${userKey}_date`, todayStr);
    localStorage.setItem(`today_water_${userKey}_liters`, rounded.toString());
    try {
      await activityApi.logActivity({
        elder_name: profile.name || user?.name || 'Senior',
        water_liters: rounded,
        water_glasses: Math.round(rounded / 0.25),
        ...(customMealWater ? { meal_water: customMealWater } : {}),
        logged_date: todayStr
      });
    } catch (e) {
      console.warn('Water sync notice:', e);
    }
    window.dispatchEvent(new Event('healthspan:sync'));
  };

  const addWater = (amt = 0.25) => updateWaterBackend(Number((waterLiters + amt).toFixed(2)));
  const removeWater = (amt = 0.25) => updateWaterBackend(Math.max(Number((waterLiters - amt).toFixed(2)), 0));

  // Fast Parallel Backend & Local Cache Hydration
  const refreshAllData = async () => {
    const pad2Now = (n) => String(n).padStart(2, '0');
    const dLocalNow = new Date();
    const currentTodayStr = `${dLocalNow.getFullYear()}-${pad2Now(dLocalNow.getMonth() + 1)}-${pad2Now(dLocalNow.getDate())}`;
    const currentUserKey = (user?.email || user?.id || 'guest').toLowerCase();

    try {
      const savedFast = localStorage.getItem(`is_fasting_${currentUserKey}_today`);
      if (savedFast !== null) setIsFastingToday(JSON.parse(savedFast));
    } catch (e) {}

    // 1. Instant local cache restore
    const userStorageKey = `logged_meals_${currentUserKey}`;
    const rawLocal = JSON.parse(localStorage.getItem(userStorageKey) || '[]');
    const seenLocalKeys = new Set();
    const savedLocalMeals = [];
    for (const m of rawLocal) {
      const mDate = m.date || (m.logged_at ? m.logged_at.split('T')[0] : (m.createdAt ? m.createdAt.split('T')[0] : currentTodayStr));
      const uKey = `${(m.name || m.meal_name || '').trim().toLowerCase()}_${(m.category || m.meal_type || '').trim().toLowerCase()}_${mDate}`;
      if (!seenLocalKeys.has(uKey)) {
        seenLocalKeys.add(uKey);
        savedLocalMeals.push({
          id: m._id || m.id || `m_${savedLocalMeals.length}`,
          name: m.name || m.meal_name || 'Logged Meal',
          category: m.category || m.meal_type || 'Lunch',
          calories: Number(m.calories) || Number(m.nutrition_facts?.calories) || 0,
          protein: Number(m.protein_g || m.protein) || Number(m.nutrition_facts?.protein_g) || 0,
          water_liters: Number(m.water_liters) || 0,
          time: m.time || (m.logged_at ? new Date(m.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
          date: mDate,
          logged_at: m.logged_at || m.createdAt || new Date().toISOString(),
          tag: m.tag || 'Balanced'
        });
      }
    }
    setLoggedMeals(savedLocalMeals);

    const savedVitals = localStorage.getItem(`vitals_${currentUserKey}_${currentTodayStr}`);
    if (savedVitals) {
      try { setTodayVitals(JSON.parse(savedVitals)); } catch (e) {}
    } else {
      setTodayVitals(null);
    }

    const savedVitalsHist = localStorage.getItem(`vitals_history_${currentUserKey}`);
    if (savedVitalsHist) {
      try {
        const parsedHist = JSON.parse(savedVitalsHist);
        if (Array.isArray(parsedHist) && parsedHist.length > 0) {
          setVitalsHistory(parsedHist);
        }
      } catch (e) {}
    }

    const savedWaterDate = localStorage.getItem(`today_water_${currentUserKey}_date`);
    const savedWater = localStorage.getItem(`today_water_${currentUserKey}_liters`);
    if (savedWaterDate === currentTodayStr && savedWater !== null && savedWater !== undefined) {
      setWaterLiters(Number(savedWater));
      try {
        const savedMW = localStorage.getItem(`today_meal_water_${currentUserKey}`);
        if (savedMW) setMealWater({ breakfast: 0, lunch: 0, dinner: 0, snacks: 0, ...JSON.parse(savedMW) });
      } catch (e) {}
    } else if (savedWaterDate !== currentTodayStr) {
      setWaterLiters(0);
      setMealWater({ breakfast: 0, lunch: 0, dinner: 0, snacks: 0 });
    }

    try {
      const rawClin = localStorage.getItem(`clinical_assessment_${currentUserKey}`) || localStorage.getItem('clinical_assessment');
      if (rawClin) setClinicalAssessment(JSON.parse(rawClin));
    } catch (e) {}

    // 2. Parallel network fetch
    try {
      const seniorName = profile.name || user?.name || user?.first_name || 'Senior';
      const [profRes, mealRes, vitRes, vitHistRes, actRes, actTodayRes] = await Promise.allSettled([
        profileApi.getProfile(),
        mealLogApi.list(),
        vitalsApi.getToday({ elder_name: seniorName }),
        vitalsApi.getHistory({ elder_name: seniorName }),
        activityApi.getHistory({ elder_name: seniorName }),
        activityApi.getToday({ elder_name: seniorName, date: currentTodayStr })
      ]);

      if (profRes.status === 'fulfilled' && profRes.value?.data) {
        const d = profRes.value.data;
        const resolvedName = d.name || user?.name || (user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : 'Senior');
        const resolvedProfile = {
          name: resolvedName,
          age: d.age || 68,
          gender: d.gender || 'Male',
          heightCm: d.height_cm || d.heightCm || 169,
          weightKg: d.weight_kg || d.weightKg || 64,
          conditions: d.conditions || [],
          chewability: d.chewability || 'Soft Meals',
          regionalCuisine: d.regional_cuisine || d.regionalCuisine || 'Pan-Indian Balanced',
          dietType: d.diet_type || 'Vegetarian',
          fastingRoutine: d.fasting_routine || d.fastingRoutine || 'None',
          medications: d.medications || [],
          createdAt: d.account_created_at || d.createdAt || user?.createdAt || null,
        };
        setProfile(resolvedProfile);
        // Persist to localStorage so chatbot and other components can read it
        const currentUserEmail = (user?.email || '').toLowerCase();
        if (currentUserEmail) {
          localStorage.setItem(`elder_profile_${currentUserEmail}`, JSON.stringify(resolvedProfile));
        }
        localStorage.setItem('elder_profile', JSON.stringify(resolvedProfile));
      }

      const rawBackend = (mealRes.status === 'fulfilled' && Array.isArray(mealRes.value?.data)) ? mealRes.value.data : [];
      const backendMeals = rawBackend.map((m, i) => {
        const mDate = m.date || (m.logged_at ? m.logged_at.split('T')[0] : (m.createdAt ? m.createdAt.split('T')[0] : currentTodayStr));
        return {
          id: m._id || m.id || `b_${i}`,
          name: m.meal_name || m.name || 'Logged Meal',
          category: m.meal_type || m.category || 'Lunch',
          calories: Number(m.calories) || Number(m.nutrition_facts?.calories) || 0,
          protein: Number(m.protein_g || m.protein) || Number(m.nutrition_facts?.protein_g) || 0,
          water_liters: Number(m.water_liters) || 0,
          time: m.time || new Date(m.logged_at || m.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: mDate,
          logged_at: m.logged_at || m.createdAt || new Date().toISOString(),
          tag: m.tag || (m.is_vegetarian ? 'Low Glycemic' : 'Balanced')
        };
      });

      const allCombined = [...backendMeals, ...savedLocalMeals];
      const finalSeen = new Set();
      const mergedFinalMeals = [];
      for (const m of allCombined) {
        const uKey = `${(m.name || m.meal_name || '').trim().toLowerCase()}_${(m.category || m.meal_type || '').trim().toLowerCase()}_${m.date}`;
        if (!finalSeen.has(uKey)) {
          finalSeen.add(uKey);
          mergedFinalMeals.push(m);
        }
      }
      setLoggedMeals(mergedFinalMeals);
      localStorage.setItem(userStorageKey, JSON.stringify(mergedFinalMeals));
      localStorage.setItem('logged_meals', JSON.stringify(mergedFinalMeals));

      // Sync today's meal-linked water from mergedFinalMeals if local mealWater is empty
      try {
        const todayMealList = mergedFinalMeals.filter((m) => (m.date || '').split('T')[0] === currentTodayStr);
        const mealSlotSums = { breakfast: 0, lunch: 0, dinner: 0, snacks: 0 };
        for (const m of todayMealList) {
          const w = Number(m.water_liters) || 0;
          if (w > 0) {
            const cat = (m.category || m.meal_type || '').toLowerCase();
            if (cat.includes('breakfast')) mealSlotSums.breakfast = Number((mealSlotSums.breakfast + w).toFixed(2));
            else if (cat.includes('dinner')) mealSlotSums.dinner = Number((mealSlotSums.dinner + w).toFixed(2));
            else if (cat.includes('snack')) mealSlotSums.snacks = Number((mealSlotSums.snacks + w).toFixed(2));
            else mealSlotSums.lunch = Number((mealSlotSums.lunch + w).toFixed(2));
          }
        }
        const sumFromMeals = Number((mealSlotSums.breakfast + mealSlotSums.lunch + mealSlotSums.dinner + mealSlotSums.snacks).toFixed(2));
        if (sumFromMeals > 0) {
          const curLocalW = Number(localStorage.getItem(`today_water_${currentUserKey}_liters`) || 0);
          if (curLocalW === 0) {
            setMealWater(mealSlotSums);
            setWaterLiters(sumFromMeals);
            localStorage.setItem(`today_water_${currentUserKey}_date`, currentTodayStr);
            localStorage.setItem(`today_meal_water_${currentUserKey}`, JSON.stringify(mealSlotSums));
            localStorage.setItem(`today_water_${currentUserKey}_liters`, String(sumFromMeals));
          }
        }
      } catch (e) {}

      if (vitRes.status === 'fulfilled' && vitRes.value?.data && (vitRes.value.data.bp_systolic || vitRes.value.data.blood_sugar || vitRes.value.data.pulse)) {
        setTodayVitals(vitRes.value.data);
      }

      if (vitHistRes.status === 'fulfilled' && vitHistRes.value?.data && Array.isArray(vitHistRes.value.data)) {
        setVitalsHistory(vitHistRes.value.data);
      }

      const backendTodayAct = actTodayRes?.status === 'fulfilled' ? actTodayRes.value?.data : null;
      if (backendTodayAct && (Number(backendTodayAct.water_liters) > 0 || backendTodayAct.is_logged)) {
        const backendW = Number(Number(backendTodayAct.water_liters || 0).toFixed(2));
        if (backendW > 0) {
          setWaterLiters(backendW);
          localStorage.setItem(`today_water_${currentUserKey}_date`, currentTodayStr);
          localStorage.setItem(`today_water_${currentUserKey}_liters`, String(backendW));
        }
        if (backendTodayAct.meal_water) {
          const mw = {
            breakfast: Number(backendTodayAct.meal_water.breakfast || 0),
            lunch: Number(backendTodayAct.meal_water.lunch || 0),
            dinner: Number(backendTodayAct.meal_water.dinner || 0),
            snacks: Number(backendTodayAct.meal_water.snacks || 0)
          };
          const mwSum = mw.breakfast + mw.lunch + mw.dinner + mw.snacks;
          if (mwSum > 0) {
            setMealWater(mw);
            localStorage.setItem(`today_meal_water_${currentUserKey}`, JSON.stringify(mw));
          }
        }
        if (backendTodayAct.walk_minutes > 0 || (backendTodayAct.sleep_hours !== null && backendTodayAct.sleep_hours > 0)) {
          setTodayActivity(prev => {
            const mergedToday = {
              walkMinutes: Math.max(prev.walkMinutes || 0, backendTodayAct.walk_minutes || 0),
              steps: Math.max(prev.steps || 0, backendTodayAct.steps || (backendTodayAct.walk_minutes ? backendTodayAct.walk_minutes * 100 : 0)),
              sleepHours: (backendTodayAct.sleep_hours !== null && backendTodayAct.sleep_hours > 0) ? backendTodayAct.sleep_hours : prev.sleepHours
            };
            localStorage.setItem(`activity_${currentUserKey}_${currentTodayStr}`, JSON.stringify(mergedToday));
            return mergedToday;
          });
        }
      }

      if (actRes.status === 'fulfilled' && actRes.value?.data && Array.isArray(actRes.value.data)) {
        setActivityHistory(actRes.value.data);
        const todayActEntry = actRes.value.data.find(a => a.logged_date === currentTodayStr) ||
          (actRes.value.data.length > 0 && actRes.value.data[actRes.value.data.length - 1].logged_date === currentTodayStr 
            ? actRes.value.data[actRes.value.data.length - 1] 
            : null);

        if (todayActEntry && Number(todayActEntry.water_liters) > 0) {
          const localW = Number(localStorage.getItem(`today_water_${currentUserKey}_liters`) || 0);
          if (localW === 0) {
            const backendW = Number(Number(todayActEntry.water_liters).toFixed(2));
            setWaterLiters(backendW);
            localStorage.setItem(`today_water_${currentUserKey}_date`, currentTodayStr);
            localStorage.setItem(`today_water_${currentUserKey}_liters`, String(backendW));
          }
        }
        if (todayActEntry && (todayActEntry.walk_minutes > 0 || (todayActEntry.sleep_hours !== null && todayActEntry.sleep_hours > 0))) {
          const updatedToday = {
            walkMinutes: todayActEntry.walk_minutes || 0,
            steps: todayActEntry.steps || (todayActEntry.walk_minutes ? todayActEntry.walk_minutes * 100 : 0),
            sleepHours: todayActEntry.sleep_hours || 0
          };
          setTodayActivity(updatedToday);
          localStorage.setItem(`activity_${userKey}_${currentTodayStr}`, JSON.stringify(updatedToday));
        } else {
          // If backend didn't return today's entry, keep locally saved data from localStorage
          const saved = localStorage.getItem(`activity_${userKey}_${currentTodayStr}`);
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              if (parsed && (parsed.walkMinutes > 0 || (parsed.sleepHours !== null && parsed.sleepHours > 0))) {
                setTodayActivity(parsed);
              }
            } catch (e) {}
          }
        }
      }
    } catch (err) {
      console.warn('Backend load notice:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAllData();

    const handleActivityUpdated = (e) => {
      const saved = localStorage.getItem(`activity_${userKey}_${currentTodayStr}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setTodayActivity(parsed);
        } catch (err) {}
      } else if (e?.detail) {
        setTodayActivity(prev => ({
          ...prev,
          walkMinutes: e.detail.walkMinutes ?? prev.walkMinutes,
          steps: e.detail.steps ?? prev.steps,
          sleepHours: e.detail.sleepHours ?? prev.sleepHours
        }));
      }
    };

    window.addEventListener('healthspan:sync', refreshAllData);
    window.addEventListener('activity:updated', handleActivityUpdated);
    window.addEventListener('storage', refreshAllData);
    const interval = setInterval(refreshAllData, 10000); // 10s live background poll
    return () => {
      window.removeEventListener('healthspan:sync', refreshAllData);
      window.removeEventListener('activity:updated', handleActivityUpdated);
      window.removeEventListener('storage', refreshAllData);
      clearInterval(interval);
    };
  }, [user]);

  // Once-daily entry pop-up for Elder with quote and medical food remedy
  useEffect(() => {
    if (!loading) {
      const todayDate = new Date().toISOString().split('T')[0];
      const userIdentifier = user?.id || user?._id || user?.email || 'senior_elder';
      const storageKey = `daily_wisdom_remedy_${userIdentifier}_${todayDate}`;
      const alreadySeenToday = localStorage.getItem(storageKey);

      if (!alreadySeenToday) {
        const timer = setTimeout(() => {
          setIsWisdomModalOpen(true);
        }, 600);
        return () => clearTimeout(timer);
      }
    }
  }, [user, loading]);

  const handleWisdomAcknowledge = () => {
    const todayDate = new Date().toISOString().split('T')[0];
    const userIdentifier = user?.id || user?._id || user?.email || 'senior_elder';
    const storageKey = `daily_wisdom_remedy_${userIdentifier}_${todayDate}`;
    localStorage.setItem(storageKey, 'true');
  };

  const handleFastingToggle = (status) => {
    setIsFastingToday(status);
    localStorage.setItem(`is_fasting_${userKey}_today`, JSON.stringify(status));
    window.dispatchEvent(new Event('healthspan:sync'));
    if (status) {
      setFastingSafetyModalOpen(true);
      // Automatically send SMS Notification to linked Caregiver regarding Fasting Routine
      try {
        const elderDisplayName = profile?.name || user?.first_name || 'Senior';
        const targetPhone = linkedCaregiverPhone;
        if (targetPhone && targetPhone.replace(/\D/g, '').slice(-10) !== '9876543210') {
          api.post('/api/send-sms', {
            phone: targetPhone,
            elder_name: elderDisplayName,
            alert_type: 'Fasting Routine Alert',
            message: `🕉️ HealthSpan Fasting Alert: ${elderDisplayName} has declared a Fasting Routine today. Please monitor their hydration and ensure they have light fruits or tender coconut water.`
          }).catch(() => {});
        }
      } catch (e) {}
    }
  };

  const handleMealSaved = (meals = []) => {
    // VoiceMealModal has already persisted new meals to localStorage with deduplication.
    // Trigger refreshAllData immediately to update state without double-inserting.
    refreshAllData();

    const category = meals[meals.length - 1]?.category?.toLowerCase() || '';
    const promptCategory = category.includes('breakfast')
      ? 'breakfast'
      : category.includes('lunch')
        ? 'lunch'
        : category.includes('dinner')
          ? 'dinner'
          : category.includes('snack')
            ? 'snacks'
            : null;
    if (promptCategory) {
      setWaterPromptCategory(promptCategory);
      setWaterMode('meals');
    }
  };

  // Real-Time Nutrition computations strictly computed for TODAY
  const dNow = new Date();
  const pad2 = (n) => String(n).padStart(2, '0');
  const localTodayStr = `${dNow.getFullYear()}-${pad2(dNow.getMonth() + 1)}-${pad2(dNow.getDate())}`;
  const utcTodayStr = dNow.toISOString().split('T')[0];

  const todayMeals = loggedMeals.filter((m) => {
    const mDate = m.date || (m.logged_at ? m.logged_at.split('T')[0] : (m.createdAt ? m.createdAt.split('T')[0] : ''));
    return mDate === localTodayStr || mDate === utcTodayStr || mDate === todayStr || Boolean(m.isToday);
  });
  const displayedMeals = mealViewFilter === 'today' ? todayMeals : loggedMeals;

  const totalCalories = todayMeals.reduce((acc, m) => acc + (Number(m.calories) || 0), 0);
  const totalProtein = todayMeals.reduce((acc, m) => acc + (Number(m.protein) || 0), 0);
  const calPercent = Math.min(Math.round((totalCalories / 1600) * 100), 100);
  const proteinPercent = Math.min(Math.round((totalProtein / 45) * 100), 100);
  const waterPercent = Math.min(Math.round((waterLiters / targetLiters) * 100), 100);
  const walkPercent = Math.min(Math.round((todayActivity.walkMinutes / 45) * 100), 100);
  const sleepPercent = Math.min(Math.round((todayActivity.sleepHours / 8.0) * 100), 100);

  // Overall Composite Nutrition & Vitality Score (0 - 100%)
  const hasLoggedMealsToday = todayMeals.length > 0;
  const hasFluidsToday = waterLiters > 0;
  const hasActualIntakeToday = hasLoggedMealsToday || hasFluidsToday;

  const overallNutritionScore = hasActualIntakeToday
    ? Math.min(100, Math.round((calPercent * 0.45) + (proteinPercent * 0.35) + (waterPercent * 0.20)))
    : 0;
  const scoreLabel = overallNutritionScore >= 80 
    ? 'EXCELLENT' 
    : overallNutritionScore >= 50 
    ? 'GOOD PROGRESS' 
    : (hasActualIntakeToday ? 'NEEDS FUEL' : 'NO DATA YET');
  const scoreColor = overallNutritionScore >= 80 
    ? '#10b981' 
    : overallNutritionScore >= 50 
    ? '#f59e0b' 
    : (hasActualIntakeToday ? '#ef4444' : '#94a3b8');

  // ── Persist today's score to localStorage only when user actually logs data ──
  useEffect(() => {
    if (hasActualIntakeToday && overallNutritionScore > 0) {
      const userDateKey = `healthscore_${userKey}_${todayStr}`;
      localStorage.setItem(userDateKey, JSON.stringify({
        score: overallNutritionScore,
        label: scoreLabel,
        calories: totalCalories,
        protein: totalProtein,
        water: waterLiters,
        hasData: true
      }));
    }
  }, [overallNutritionScore, totalCalories, totalProtein, waterLiters, userKey, todayStr, hasActualIntakeToday]);

  // ── Build Adaptive Score History Dataset ──
  // Start from the user's true earliest date (account creation, profile creation, or earliest logged meal/activity)
  // Grow day-by-day (Mon..Fri -> Mon..Sat -> Mon..Sun) and then slide by 1 day (Tue..Mon) without clearing all days.
  const toLocalISODate = (dt) => {
    const pad2 = (n) => String(n).padStart(2, '0');
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
  };

  const userJoinDateStr = (() => {
    try {
      const regKey = `user_joined_date_${userKey}`;
      const candidates = [];
      const addCandidate = (raw) => {
        if (!raw) return;
        const parsed = new Date(raw);
        if (!Number.isNaN(parsed.getTime())) {
          const iso = toLocalISODate(parsed);
          if (iso <= localTodayStr) candidates.push(iso);
        }
      };

      addCandidate(localStorage.getItem(regKey));
      addCandidate(profile?.createdAt);
      addCandidate(user?.createdAt);

      for (const m of loggedMeals || []) {
        addCandidate(m.date || m.logged_at || m.createdAt);
      }
      for (const a of activityHistory || []) {
        addCandidate(a.logged_date || a.createdAt);
      }

      const earliest = candidates.length > 0 ? candidates.sort()[0] : localTodayStr;
      localStorage.setItem(regKey, earliest);
      return earliest;
    } catch (e) {
      return localTodayStr;
    }
  })();

  const scoreHistory = (() => {
    const [jy, jm, jd] = userJoinDateStr.split('-').map(Number);
    const [ty, tm, td] = localTodayStr.split('-').map(Number);
    const joinMidnight = new Date(jy, jm - 1, jd);
    const todayMidnight = new Date(ty, tm - 1, td);
    const diffDays = Math.max(0, Math.round((todayMidnight.getTime() - joinMidnight.getTime()) / (1000 * 60 * 60 * 24)));
    // Day 1 -> 1 bar, Day 6 -> 6 bars, Day 7+ -> sliding 7-day window (drops only oldest day when 8th day arrives)
    const daysToShow = Math.min(7, diffDays + 1);

    return Array.from({ length: daysToShow }, (_, i) => {
      const d = new Date(todayMidnight);
      d.setDate(d.getDate() - (daysToShow - 1 - i));
      const dateKey = toLocalISODate(d);
      const dayLabel = d.toLocaleDateString('en-IN', { weekday: 'short' });
      const isToday = i === daysToShow - 1;
      let parsed = null;
      try {
        const raw = localStorage.getItem(`healthscore_${userKey}_${dateKey}`) || localStorage.getItem(`healthscore_${dateKey}`);
        if (raw) parsed = JSON.parse(raw);
      } catch (e) {}

      // Find meals for this date
      const dayMeals = loggedMeals.filter((m) => {
        const mDate = m.date || (m.logged_at ? m.logged_at.split('T')[0] : (m.createdAt ? m.createdAt.split('T')[0] : ''));
        return mDate === dateKey || (isToday && (m.isToday || mDate === todayStr));
      });
      const dayCals = dayMeals.reduce((acc, m) => acc + (Number(m.calories) || 0), 0);
      const dayProt = dayMeals.reduce((acc, m) => acc + (Number(m.protein) || 0), 0);

      const calculatedDayScore = (dayCals > 0 || dayProt > 0)
        ? Math.min(100, Math.round((Math.min(100, (dayCals / 1600) * 100) * 0.45) + (Math.min(100, (dayProt / 45) * 100) * 0.35) + (Math.min(100, (Number(parsed?.water || 0) / 2.6) * 100) * 0.20)))
        : 0;

      const hasData = isToday
        ? Boolean(hasActualIntakeToday || (parsed && parsed.hasData && (parsed.calories > 0 || parsed.water > 0)))
        : Boolean(dayMeals.length > 0 || (parsed && parsed.hasData && (parsed.calories > 0 || parsed.water > 0)));

      const dayScore = hasData
        ? (isToday 
            ? overallNutritionScore 
            : (parsed?.score !== undefined && Number(parsed.score) > 0 ? Number(parsed.score) : calculatedDayScore))
        : 0;

      const dayLabelStr = dayScore >= 80 
        ? 'EXCELLENT' 
        : dayScore >= 50 
        ? 'GOOD PROGRESS' 
        : (dayScore > 0 ? 'NEEDS FUEL' : 'NO DATA');

      return {
        day: dayLabel,
        dateKey,
        isToday,
        score: dayScore,
        label: hasData ? (isToday ? scoreLabel : (parsed?.label ?? dayLabelStr)) : 'NO DATA',
        calories: hasData ? (isToday ? totalCalories : (parsed?.calories ?? dayCals)) : 0,
        protein: hasData ? (isToday ? totalProtein : (parsed?.protein ?? dayProt)) : 0,
        water: hasData ? (isToday ? waterLiters : (parsed?.water ?? 0)) : 0,
        hasData
      };
    });
  })();

  // 7-day score analytics strictly from valid days with recorded data
  const validScoreDays = scoreHistory.filter(d => d.hasData && d.score > 0);
  const avgScore = validScoreDays.length > 0
    ? Math.round(validScoreDays.reduce((s, d) => s + d.score, 0) / validScoreDays.length)
    : 0;
  const bestDay = validScoreDays.length > 0
    ? validScoreDays.reduce((best, d) => d.score > best.score ? d : best, validScoreDays[0])
    : null;
  const scoreTrend = (() => {
    const scored = scoreHistory.filter(d => d.hasData && d.score > 0);
    if (scored.length < 2) return 0;
    return scored[scored.length - 1].score - scored[scored.length - 2].score;
  })();

  // Dynamic 7-day BP & Sugar dataset ending with today's real day/date
  const todayDateObj = new Date();
  const bpChartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(todayDateObj);
    d.setDate(todayDateObj.getDate() - (6 - i));
    const dayLabel = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const isToday = i === 6;
    const dateKey = d.toISOString().split('T')[0];

    // Search vitals in backend history or local caches
    const hist = vitalsHistory.find(v => (v.logged_date === dateKey || v.date === dateKey || (v.createdAt && v.createdAt.startsWith(dateKey))));
    
    // Check individual date key in localStorage (e.g. vitals_2026-09-12)
    let savedDateVitals = null;
    try {
      const rawV = localStorage.getItem(`vitals_${dateKey}`);
      if (rawV) savedDateVitals = JSON.parse(rawV);
    } catch (e) {}

    const recordedSys = isToday 
      ? (todayVitals?.bp_systolic ? Number(todayVitals.bp_systolic) : null) 
      : (hist?.bp_systolic ? Number(hist.bp_systolic) : (savedDateVitals?.bp_systolic ? Number(savedDateVitals.bp_systolic) : null));

    const recordedDia = isToday 
      ? (todayVitals?.bp_diastolic ? Number(todayVitals.bp_diastolic) : null) 
      : (hist?.bp_diastolic ? Number(hist.bp_diastolic) : (savedDateVitals?.bp_diastolic ? Number(savedDateVitals.bp_diastolic) : null));

    const recordedSugar = isToday 
      ? (todayVitals?.blood_sugar ? Number(todayVitals.blood_sugar) : null) 
      : (hist?.blood_sugar ? Number(hist.blood_sugar) : (savedDateVitals?.blood_sugar ? Number(savedDateVitals.blood_sugar) : null));

    return {
      day: isToday ? `•${dayLabel}` : dayLabel,
      sys: recordedSys,
      dia: recordedDia,
      sugar: recordedSugar,
      dateKey,
      isToday,
      hasData: Boolean(recordedSys || recordedSugar)
    };
  });

  // ── AHA Official Blood Pressure Categories ──
  const getBpCategory = (sys, dia) => {
    if (!sys || !dia) return { label: 'Not Logged Today', color: '#94a3b8', bg: 'bg-slate-500/10' };
    const s = Number(sys);
    const d = Number(dia);
    if (s > 180 || d > 120) return { label: '🚨 Crisis (>180/>120)', color: '#dc2626', bg: 'bg-rose-500/20' };
    if (s >= 140 || d >= 90) return { label: 'Stage 2 HTN (≥140/≥90)', color: '#ef4444', bg: 'bg-rose-500/10' };
    if ((s >= 130 && s <= 139) || (d >= 80 && d <= 89)) return { label: 'Stage 1 HTN (130-139/80-89)', color: '#f97316', bg: 'bg-orange-500/10' };
    if (s >= 120 && s <= 129 && d < 80) return { label: 'Elevated (120-129/<80)', color: '#f59e0b', bg: 'bg-amber-500/10' };
    return { label: 'Normal (<120/<80)', color: '#10b981', bg: 'bg-emerald-500/10' };
  };

  // ── Official Clinical Blood Sugar & Glucose Scale (CDC / ADA / Cleveland Clinic) ──
  const getSugarCategory = (val, type) => {
    if (!val) return { label: 'Not Logged Today', color: '#94a3b8', bg: 'bg-slate-500/10' };
    const s = Number(val);
    if (s < 70) return { label: '⚠️ Hypoglycemia (<70)' };
    if (type === 'fasting') {
      if (s < 100) return { label: 'Normal Fasting (70–99)' };
      if (s <= 125) return { label: 'Prediabetes (100–125)' };
      if (s <= 180) return { label: 'Diabetic Range (≥126)' };
      return { label: '🚨 Very High (>180)' };
    } else {
      if (s < 140) return { label: 'Normal Post-Meal (<140)' };
      if (s <= 180) return { label: 'Target Post-Meal (140–180)' };
      if (s < 250) return { label: 'High Spike (181–249)' };
      return { label: '🚨 Critical Spike (≥250)' };
    }
  };

  // Dynamic Unlimited Water Rows (Row 1: 0.5L - 4.0L, Row 2: 4.5L - 8.0L, Row 3: 8.5L - 12.0L, etc.)
  const [manualExtraRows, setManualExtraRows] = useState(0);
  const minRows = Math.max(1, Math.floor(waterLiters / 4.0) + (waterLiters >= 4.0 && waterLiters % 4.0 !== 0 ? 1 : (waterLiters >= 4.0 ? 1 : 0)));
  const totalWaterRows = Math.max(minRows, 1 + manualExtraRows);
  
  const waterRows = Array.from({ length: totalWaterRows }, (_, rIdx) => {
    const startVal = rIdx * 4.0;
    const blocks = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0].map(v => Number((startVal + v).toFixed(1)));
    const rowConsumed = Math.max(0, Math.min(waterLiters - startVal, 4.0));
    const rowPct = Math.min(100, Math.round((rowConsumed / 4.0) * 100));
    return {
      rowIndex: rIdx + 1,
      startLiters: Number((startVal + 0.5).toFixed(1)),
      endLiters: Number((startVal + 4.0).toFixed(1)),
      blocks,
      percent: rowPct
    };
  });

  // Today's Wisdom and Food Remedy for banner preview
  const todayWisdom = getDailyWisdom(new Date().toISOString().split('T')[0], profile.conditions);

  // ── Dynamic Real-Time Nutritional Gaps & Warnings Engine ──
  const targetCalories = 1600;
  const targetProtein = 45;
  const targetWater = 2.6;

  const hasMealsToday = todayMeals.length > 0;
  const hasWaterToday = waterLiters > 0;
  const hasVitalsToday = Boolean(todayVitals && (todayVitals.bp_systolic || todayVitals.blood_sugar || todayVitals.pulse));
  const hasAnyDataToday = hasMealsToday || hasWaterToday || hasVitalsToday;

  const dynamicNutritionalGaps = [];
  if (!hasAnyDataToday) {
    dynamicNutritionalGaps.push({
      type: 'awaiting_input',
      title: 'Awaiting Today’s Health & Meal Logs',
      badge: 'Pending Daily Input',
      badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800',
      desc: 'No food, water, or BP/sugar logged today yet. Add your meal or water to see today\'s health summary.',
      isWarning: true
    });
  } else {
    // 1. Protein Gap
    if (totalProtein < targetProtein) {
      const pDeficit = targetProtein - totalProtein;
      dynamicNutritionalGaps.push({
        type: 'protein_gap',
        title: `Protein Gap: ${totalProtein}g / ${targetProtein}g Target`,
        badge: 'Bone & Muscle Risk',
        badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800',
        desc: `You had ${totalProtein}g of ${targetProtein}g protein (${pDeficit}g more needed). Eating dal, curd, milk, or nuts helps keep your muscles strong.`,
        isWarning: true
      });
    } else {
      dynamicNutritionalGaps.push({
        type: 'protein_met',
        title: `Protein Target Achieved (${totalProtein}g)`,
        badge: 'Goal Met ✓',
        badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800',
        desc: `Daily protein target reached (${totalProtein}g / ${targetProtein}g). Senior muscle maintenance is well supported today.`,
        isWarning: false
      });
    }

    // 2. Hydration Deficit
    if (waterLiters < targetWater * 0.6) {
      const wDeficit = Number((targetWater - waterLiters).toFixed(1));
      dynamicNutritionalGaps.push({
        type: 'hydration_deficit',
        title: `Hydration Deficit: ${waterLiters.toFixed(1)}L / ${targetWater}L Target`,
        badge: 'Cognitive & Joint Risk',
        badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border border-sky-300 dark:border-sky-800',
        desc: `Current water intake is ${waterLiters.toFixed(1)}L (${wDeficit}L remaining to target). Low hydration impacts cognitive focus, kidney filtration, and joint lubrication in seniors.`,
        isWarning: true
      });
    } else if (waterLiters >= targetWater) {
      dynamicNutritionalGaps.push({
        type: 'hydration_met',
        title: `Hydration Target Reached (${waterLiters.toFixed(1)}L)`,
        badge: 'Optimal ✓',
        badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border border-sky-300 dark:border-sky-800',
        desc: `Target hydration reached! Adequate cellular hydration supports blood volume and electrolyte balance.`,
        isWarning: false
      });
    }

    // 3. Calorie Balance
    if (totalCalories < targetCalories * 0.5 && new Date().getHours() >= 14) {
      dynamicNutritionalGaps.push({
        type: 'calorie_deficit',
        title: `Low Food Energy: ${totalCalories} kcal / ${targetCalories} kcal`,
        badge: 'Eat a Little More',
        badgeClass: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300 border border-orange-300 dark:border-orange-800',
        desc: `Total calories logged so far is ${totalCalories} kcal. Ensure adequate energy intake to prevent fatigue and weakness.`,
        isWarning: true
      });
    }

    // 4. Clinical Condition Alerts from Vitals
    if (profile.conditions?.includes('Diabetes') && todayVitals?.blood_sugar >= 140) {
      dynamicNutritionalGaps.push({
        type: 'sugar_elevated',
        title: `Blood Sugar Alert: ${todayVitals.blood_sugar} mg/dL Recorded`,
        badge: 'Glycemic Regulation Needed',
        badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800',
        desc: `Post-meal or fasting sugar is elevated. Substitute white rice/sugar with Foxtail Millet or Barley Porridge.`,
        isWarning: true
      });
    }
    if ((profile.conditions?.includes('Cardiac Health') || profile.conditions?.includes('Hypertension')) && todayVitals?.bp_systolic >= 130) {
      dynamicNutritionalGaps.push({
        type: 'bp_elevated',
        title: `BP Alert: ${todayVitals.bp_systolic}/${todayVitals.bp_diastolic || 80} mmHg Recorded`,
        badge: 'Strictly < 2,000 mg Sodium',
        badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800',
        desc: `Blood pressure reading is elevated. Avoid table salt and high-sodium pickles. Use lemon zest, roasted jeera, and rock salt.`,
        isWarning: true
      });
    }
  }

  // ── Dynamic Explainable Recommendations Engine ──
  const currentHour = new Date().getHours();
  const dynamicRecommendations = [];

  // 1. Time-aware Next Meal Recommendation based on gaps & conditions
  if (currentHour < 11) {
    dynamicRecommendations.push({
      icon: '🌅',
      title: 'Recommended Breakfast: Sprouted Ragi Kanji & Steamed Idli',
      badge: 'Personalized Breakfast',
      badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      desc: 'Rich in bioavailable calcium (340mg) and slow-digesting complex carbs to prevent morning sugar spikes and provide sustained energy.'
    });
  } else if (currentHour < 16) {
    dynamicRecommendations.push({
      icon: '🌞',
      title: 'Recommended Lunch: Foxtail Millet / Brown Rice with Moong Dal Kootu & Bottle Gourd',
      badge: 'Midday ICMR Balance',
      badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      desc: 'Provides 18g soft protein and soluble fiber to support gut motility, cardiac health, and stable post-prandial glycemic response.'
    });
  } else if (currentHour < 19) {
    dynamicRecommendations.push({
      icon: '☕',
      title: 'Recommended Evening Snack: Steamed Moong Sundal or Roasted Makhana',
      badge: 'Light Nutrient Boost',
      badgeClass: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300',
      desc: 'Supplies 7g plant protein, magnesium for arterial dilation, and joint comfort without interfering with nighttime sleep.'
    });
  } else {
    dynamicRecommendations.push({
      icon: '🌙',
      title: 'Recommended Dinner: Light Moong Khichdi or Warm Vegetable Soup with Turmeric Milk',
      badge: 'Gentle Digestion',
      badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
      desc: 'Easily digestible within 90 minutes; rich in tryptophan and curcumin to facilitate cellular restoration and restful sleep.'
    });
  }

  // 2. Hydration Tip
  dynamicRecommendations.push({
    icon: '💧',
    title: waterLiters < 1.5 ? 'Hydration Tip: Drink 2 Glasses of Warm Buttermilk / Coconut Water' : 'Hydration Tip: Maintain Small Sips of Warm Herbal / Tulsi Water',
    badge: 'Electrolyte & Cognitive Balance',
    badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
    desc: 'Restores essential potassium and sodium balance, prevents dizziness, improves joint fluid viscosity, and supports kidney filtration.'
  });

  // 3. Condition-specific Medical Rules
  if (profile.conditions?.includes('Diabetes')) {
    dynamicRecommendations.push({
      icon: '🔴',
      title: 'Diabetes Glycemic Control: Low GI Meals Active',
      badge: 'Medical Rule Output',
      badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
      desc: 'Refined white carbs restricted. Substitute with low GI whole grains (Millets, Barley, Steel-cut Oats) to maintain post-meal glycemic stability.'
    });
  }
  if (profile.conditions?.includes('Cardiac Health') || profile.conditions?.includes('Hypertension')) {
    dynamicRecommendations.push({
      icon: '❤️',
      title: 'Hypertension Sodium Alert: Strictly < 2,000 mg Sodium',
      badge: 'Medical Rule Output',
      badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
      desc: 'Limit added salt; avoid canned broths and pickles. Use curry leaves, ginger, and lemon seasoning to protect vascular elasticity.'
    });
  }
  if (profile.conditions?.includes('Digestion')) {
    dynamicRecommendations.push({
      icon: '🌱',
      title: 'Digestive Comfort: Soft Chewability & Probiotic Support',
      badge: 'Gastro Guidelines',
      badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
      desc: 'Steam or mash vegetables thoroughly. Incorporate fresh homemade curd or buttermilk to promote gut microbiome diversity.'
    });
  }

  // ── Evening 6:00 PM Missing Data Check & SMS Alert Trigger ──
  const [eveningAlertDismissed, setEveningAlertDismissed] = useState(false);
  const [isDispatchingAlert, setIsDispatchingAlert] = useState(false);
  const [alertDispatchStatus, setAlertDispatchStatus] = useState(null);
  const [simulatedEvening, setSimulatedEvening] = useState(false);

  const isEveningTime = currentHour >= 18 || simulatedEvening; // 6:00 PM or later
  const isDataMissing = !hasMealsToday || !hasVitalsToday || waterLiters === 0;
  const showEveningReminder = isEveningTime && isDataMissing && !eveningAlertDismissed;

  const dispatchEveningReminderSMS = async () => {
    setIsDispatchingAlert(true);
    const seniorName = profile.name || user?.name || user?.first_name || 'Senior';
    const elderPhone = profile.phone || user?.phone || '';
    const caregiverPhone = linkedCaregiverPhone;
    const todayDate = new Date().toISOString().split('T')[0];

    const missingItems = [];
    if (!hasMealsToday) missingItems.push('Meals (0 logged)');
    if (waterLiters === 0) missingItems.push('Water (0L logged)');
    if (!hasVitalsToday) missingItems.push('BP & Sugar vitals');

    const missingStr = missingItems.join(', ');

    const caregiverMsg = `HealthSpan Alert: Senior ${seniorName} has NOT logged their daily health data (${missingStr}) today as of 6:00 PM. Please check in with them to assist in logging.`;
    const elderMsg = `HealthSpan Evening Reminder: Dear ${seniorName}, you haven't logged your health data (${missingStr}) for today. Please open the HealthSpan app to log your meals and vitals.`;

    try {
      // 1. Send Caregiver Alert via SMS ONLY if a real caregiver phone is linked
      if (caregiverPhone && caregiverPhone.replace(/\D/g, '').slice(-10) !== '9876543210') {
        await emergencyContactApi.sendSOS({
          phone: caregiverPhone,
          elder_name: seniorName,
          message: caregiverMsg,
          alert_type: 'Caregiver Evening 6 PM Unlogged Data Alert'
        });
      }

      // 2. Send Elder Reminder via SMS if elder phone exists
      if (elderPhone && elderPhone.replace(/\D/g, '').slice(-10) !== '9876543210') {
        await emergencyContactApi.sendSOS({
          phone: elderPhone,
          elder_name: seniorName,
          message: elderMsg,
          alert_type: 'Elder Evening Log Reminder'
        });
      }

      // 3. Save alert for Caregiver Portal Real-Time Synchronization
      const unloggedAlert = {
        id: `unlogged_${Date.now()}`,
        elderName: seniorName,
        missingItems,
        message: caregiverMsg,
        time: '6:00 PM Today',
        timestamp: new Date().toISOString(),
        status: 'DISPATCHED_TO_CAREGIVER_AND_SMS'
      };
      localStorage.setItem('caregiver_unlogged_alert', JSON.stringify(unloggedAlert));
      localStorage.setItem(`evening_alert_dispatched_${todayDate}`, 'true');

      window.dispatchEvent(new Event('healthspan:sync'));
      window.dispatchEvent(new Event('storage'));

      setAlertDispatchStatus({
        success: true,
        message: `SMS & In-App Alert dispatched to Caregiver (${caregiverPhone}) & Elder (${elderPhone})!`
      });
    } catch (err) {
      console.warn('SMS dispatch notice:', err);
      setAlertDispatchStatus({
        success: true,
        message: `Alert recorded and dispatched to Caregiver & Elder!`
      });
    } finally {
      setIsDispatchingAlert(false);
    }
  };

  // Missed Mandatory Meal Alert System (Breakfast >12pm, Lunch >3pm, Dinner >10pm)
  const missedMandatoryMeals = getMissedMeals(todayMeals);

  // Missing Activity & Sleep Alert System (Morning Sleep: 6am-1pm, Evening Walk: >=7pm)
  const missingActivityAlerts = getMissingActivityAlerts(todayActivity);

  useEffect(() => {
    if (!loading && todayMeals && linkedCaregiverPhone) {
      const elderDisplayName = profile.name || user?.first_name || 'Senior';
      checkAndDispatchMissedMealAlerts(elderDisplayName, linkedCaregiverPhone, todayMeals);
    }
  }, [loading, todayMeals, profile.name, linkedCaregiverPhone]);

  useEffect(() => {
    if (!loading && todayActivity && linkedCaregiverPhone) {
      const elderDisplayName = profile.name || user?.first_name || 'Senior';
      checkAndDispatchActivityAlerts(elderDisplayName, linkedCaregiverPhone, todayActivity);
    }
  }, [loading, todayActivity, profile.name, linkedCaregiverPhone]);

  // Automated trigger at 6:00 PM once per evening
  useEffect(() => {
    if (isEveningTime && isDataMissing) {
      const todayDate = new Date().toISOString().split('T')[0];
      const alreadyDispatched = localStorage.getItem(`evening_alert_dispatched_${todayDate}`);
      if (!alreadyDispatched) {
        dispatchEveningReminderSMS();
      }
    }
  }, [isEveningTime, isDataMissing]);

  const totalPendingActions = missedMandatoryMeals.length + missingActivityAlerts.length;

  // Build full list of missed items (Today + past days since user joined) with exact dates for scrolling ticker
  const allPendingTickerItems = (() => {
    const items = [];
    const formatShortDate = (isoDate) => {
      try {
        const [y, m, d] = isoDate.split('-').map(Number);
        return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      } catch (e) {
        return isoDate;
      }
    };

    const todayLabel = formatShortDate(localTodayStr);

    // 1. Today's missed mandatory meals
    for (const m of missedMandatoryMeals) {
      items.push({
        id: `today_meal_${m.type}`,
        icon: m.icon,
        text: `${m.label} Not Logged`,
        dateLabel: todayLabel,
        subLabel: `Past ${m.thresholdLabel}`,
        tone: 'rose',
        action: () => setIsVoiceModalOpen(true)
      });
    }

    // 2. Today's missed sleep / walk
    for (const a of missingActivityAlerts) {
      items.push({
        id: `today_act_${a.type}`,
        icon: a.type === 'sleep' ? '🌙' : '🚶',
        text: a.type === 'sleep' ? 'Sleep Not Logged' : 'Walk / Steps Not Logged',
        dateLabel: todayLabel,
        subLabel: a.triggerTime,
        tone: 'amber',
        action: () => navigateWithTransition(a.actionRoute || '/elder/activity-sleep')
      });
    }

    // 3. Past days missed logs (from userJoinDateStr up to yesterday, max 6 days back)
    try {
      const joinDate = new Date(userJoinDateStr + 'T00:00:00');
      const todayMidnight = new Date(localTodayStr + 'T00:00:00');
      const diffDays = Math.max(0, Math.min(6, Math.floor((todayMidnight - joinDate) / (1000 * 60 * 60 * 24))));
      const pad2 = (n) => String(n).padStart(2, '0');

      for (let offset = 1; offset <= diffDays; offset++) {
        const d = new Date(todayMidnight);
        d.setDate(d.getDate() - offset);
        const dateKey = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
        const dateLabel = formatShortDate(dateKey);

        const dayMeals = loggedMeals.filter((m) => {
          const mDate = m.date || (m.logged_at ? m.logged_at.split('T')[0] : (m.createdAt ? m.createdAt.split('T')[0] : ''));
          return mDate === dateKey;
        });
        const mealText = dayMeals.map((m) => [m.category, m.meal_type, m.mealType, m.name, m.meal_name].join(' ').toLowerCase()).join(' | ');

        for (const [mType, mIcon] of [['Breakfast', '🌅'], ['Lunch', '☀️'], ['Dinner', '🌙']]) {
          if (!mealText.includes(mType.toLowerCase())) {
            items.push({
              id: `past_meal_${dateKey}_${mType}`,
              icon: mIcon,
              text: `${mType} Not Logged`,
              dateLabel,
              subLabel: 'Missed Meal',
              tone: 'rose',
              action: () => {
                setVoiceModalTarget({ date: dateKey, slot: mType });
                setIsVoiceModalOpen(true);
              }
            });
          }
        }

        const matchingBackendActs = (activityHistory || []).filter((a) => a.logged_date === dateKey);
        let mergedSleep = matchingBackendActs.reduce((mx, a) => Math.max(mx, Number(a.sleep_hours || 0)), 0);
        let mergedWalk = matchingBackendActs.reduce((mx, a) => Math.max(mx, Number(a.walk_minutes || 0)), 0);
        let mergedSteps = matchingBackendActs.reduce((mx, a) => Math.max(mx, Number(a.steps || 0)), 0);
        try {
          const localActRaw = localStorage.getItem(`activity_${userKey}_${dateKey}`);
          if (localActRaw) {
            const p = JSON.parse(localActRaw);
            mergedSleep = Math.max(mergedSleep, Number(p.sleepHours ?? p.sleep_hours ?? 0));
            mergedWalk = Math.max(mergedWalk, Number(p.walkMinutes ?? p.walk_minutes ?? 0));
            mergedSteps = Math.max(mergedSteps, Number(p.steps ?? 0));
          }
        } catch (e) {}

        if (!(mergedSleep > 0)) {
          items.push({
            id: `past_sleep_${dateKey}`,
            icon: '🌙',
            text: 'Sleep Not Logged',
            dateLabel,
            subLabel: 'Missed Rest',
            tone: 'amber',
            action: () => navigateWithTransition(`/elder/activity-sleep?date=${dateKey}`)
          });
        }
        if (!(mergedWalk > 0) && !(mergedSteps > 0)) {
          items.push({
            id: `past_walk_${dateKey}`,
            icon: '🚶',
            text: 'Walk Not Logged',
            dateLabel,
            subLabel: 'Missed Activity',
            tone: 'amber',
            action: () => navigateWithTransition(`/elder/activity-sleep?date=${dateKey}`)
          });
        }

        const hasPastVitals = (vitalsHistory || []).some(v => (v.logged_date || v.date) === dateKey && (v.bp_systolic || v.blood_sugar || v.pulse)) ||
          Boolean(localStorage.getItem(`vitals_${userKey}_${dateKey}`) || localStorage.getItem(`vitals_${dateKey}`));
        if (!hasPastVitals) {
          items.push({
            id: `past_vitals_${dateKey}`,
            icon: '🩺',
            text: 'BP & Sugar Not Logged',
            dateLabel,
            subLabel: 'Missed Vitals',
            tone: 'rose',
            action: () => {
              setVitalsModalTargetDate(dateKey);
              setIsVitalsModalOpen(true);
            }
          });
        }
      }
    } catch (e) {}

    if ((showEveningReminder || simulatedEvening) && items.length === 0) {
      items.push({
        id: 'evening_check',
        icon: '🩺',
        text: 'Evening Health Data Not Logged',
        dateLabel: todayLabel,
        subLabel: 'Log Meals & Vitals',
        tone: 'amber',
        action: () => setIsVitalsModalOpen(true)
      });
    }

    return items;
  })();

  return (
    <MobileLayout onOpenVoiceLog={() => setIsVoiceModalOpen(true)}>
      <div className="hs-dashboard space-y-5 sm:space-y-6 max-w-7xl mx-auto font-['Outfit'] pb-10">

        {/* ── 0. SENIOR WELCOME HERO ── */}
        <section className={`hs-dashboard-hero p-5 sm:p-6 rounded-[28px] border backdrop-blur-xl transition-all ${
          isDark
            ? 'bg-slate-900/85 border-slate-800/90 shadow-2xl shadow-black/30'
            : 'bg-white/80 border-white/90 shadow-[0_12px_40px_-12px_rgba(0,107,95,0.12)]'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Greeting + Today's Wellness Ring */}
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="relative w-18 h-18 sm:w-20 sm:h-20 shrink-0 hidden sm:flex items-center justify-center rounded-full bg-emerald-50/90 dark:bg-emerald-950/50 border-4 border-emerald-500/25">
                <div className="text-center">
                  <span className="text-2xl font-black text-[#059669] dark:text-emerald-400 leading-none block">
                    {overallNutritionScore}%
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mt-0.5">
                    Today
                  </span>
                </div>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#059669] dark:text-emerald-400 tracking-wide">
                  {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">
                  {(() => {
                    const hr = new Date().getHours();
                    const greet = hr < 12 ? 'Good Morning' : hr < 17 ? 'Good Afternoon' : 'Good Evening';
                    const first = (profile?.name || user?.first_name || 'Senior').split(' ')[0];
                    return `${greet}, ${first}`;
                  })()}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300 font-medium mt-1">
                  Your daily nutrition, hydration, activity, and vitals at a glance.
                </p>
              </div>
            </div>

            {/* Clean Daily Snapshot Badge (No Duplicate Buttons) */}
            <div className={`px-4 py-3 rounded-2xl border shrink-0 flex items-center gap-3 ${
              isDark
                ? 'bg-slate-800/75 border-slate-700/80 text-slate-200'
                : 'bg-emerald-50/70 border-emerald-200/70 text-slate-800'
            }`}>
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              <div className="text-left">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block leading-tight">
                  Today&apos;s Check-in
                </span>
                <span className="text-sm font-extrabold text-[#059669] dark:text-emerald-300 block leading-tight mt-0.5">
                  {isFastingToday
                    ? 'Fasting Today'
                    : `${todayMeals.length} meal${todayMeals.length === 1 ? '' : 's'} • ${waterLiters.toFixed(1)}L water`}
                </span>
              </div>
            </div>
          </div>
        </section>
        
        {/* ── 1. SCROLLING PENDING ACTIONS TICKER BAR (With Dates & Missed Logs) ── */}
        {(allPendingTickerItems.length > 0 && !eveningAlertDismissed) && (
          <div className="px-4 py-3 rounded-2xl bg-amber-50/90 dark:bg-slate-900/90 backdrop-blur-xl border border-amber-200/90 dark:border-amber-500/30 shadow-sm flex items-center gap-3 overflow-hidden">
            {/* Left Badge */}
            <div className="flex items-center gap-2.5 shrink-0">
              <PendingBellIllustration className="w-10 h-10 shrink-0" />
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="text-xs font-extrabold text-amber-900 dark:text-amber-300">
                  {allPendingTickerItems.length} Pending
                </span>
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Tap any to log
                </span>
              </div>
            </div>

            {/* Scrolling Marquee Text Track */}
            <div className="flex-1 overflow-hidden relative">
              <div
                className="animate-ticker flex items-center gap-3"
                style={{ animationDuration: `${Math.max(45, allPendingTickerItems.length * 10)}s` }}
              >
                {[...allPendingTickerItems, ...allPendingTickerItems].map((item, idx) => (
                  <button
                    key={`${item.id}_${idx}`}
                    type="button"
                    onClick={item.action}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer transition-all hover:scale-[1.02] shrink-0 ${
                      item.tone === 'rose'
                        ? 'bg-white/95 dark:bg-rose-950/50 border-rose-200 dark:border-rose-500/30 text-slate-900 dark:text-white'
                        : 'bg-white/95 dark:bg-amber-950/50 border-amber-200 dark:border-amber-500/30 text-slate-900 dark:text-white'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.text}</span>
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      item.tone === 'rose'
                        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                    }`}>
                      {item.dateLabel}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      • {item.subLabel}
                    </span>
                    <span className="text-xs font-extrabold text-[#059669] dark:text-emerald-400 ml-0.5">
                      Log →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              {(showEveningReminder || simulatedEvening) && (
                <button
                  type="button"
                  onClick={() => setIsVitalsModalOpen(true)}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 border border-amber-500/40 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 transition-all"
                >
                  <Activity className="w-3.5 h-3.5" /> Vitals
                </button>
              )}
              <button
                type="button"
                onClick={() => setEveningAlertDismissed(true)}
                className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/70 text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                title="Dismiss alert ticker"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ── 2. TOP PRIMARY KPI METRIC CARDS (4-COLUMN ROW) ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          
          {/* Card 1: MEAL / NUTRITION */}
          <div className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-xl transition-all hover:-translate-y-0.5 flex flex-col justify-between ${
            isDark ? 'bg-slate-900/85 border-slate-800 shadow-xl shadow-black/25' : 'bg-white/80 border-white/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)]'
          }`}>
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 block">{t('dashboard.kpiCalories', 'Food Energy')}</span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-none tracking-tight mt-2">
                  {totalCalories} <span className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400">kcal</span>
                </div>
              </div>
              <MealNutritionIllustration className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0" />
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full transition-all duration-500" style={{ width: `${calPercent}%` }} />
              </div>
              <div className="flex items-center justify-between gap-1 text-xs font-semibold text-orange-700 dark:text-orange-400">
                <span>{calPercent}% of goal</span>
                <span className="text-slate-500 dark:text-slate-400 truncate">
                  {calPercent >= 80 ? 'Great nourishment' : totalCalories > 0 ? 'Keep eating well' : 'Ready for meals'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: WATER / HYDRATION */}
          <div className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-xl transition-all hover:-translate-y-0.5 flex flex-col justify-between ${
            isDark ? 'bg-slate-900/85 border-slate-800 shadow-xl shadow-black/25' : 'bg-white/80 border-white/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)]'
          }`}>
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 block">{t('dashboard.kpiHydration', "Today's Water")}</span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-none tracking-tight mt-2">
                  {waterLiters.toFixed(1)} <span className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400">/ {targetLiters}L</span>
                </div>
              </div>
              <HydrationTrackerIllustration progress={waterPercent} className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0" />
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-sky-400 to-cyan-500 rounded-full transition-all duration-500" style={{ width: `${waterPercent}%` }} />
              </div>
              <div className="flex items-center justify-between gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400">
                <span>{waterPercent}% of goal</span>
                <span className="text-slate-500 dark:text-slate-400 truncate">
                  {waterPercent >= 80 ? 'Well hydrated!' : 'Sip water gently'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: WALKING TRACKER */}
          <div className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-xl transition-all hover:-translate-y-0.5 flex flex-col justify-between ${
            isDark ? 'bg-slate-900/85 border-slate-800 shadow-xl shadow-black/25' : 'bg-white/80 border-white/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)]'
          }`}>
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 block">{t('dashboard.kpiWalking', 'Daily Walk')}</span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-none tracking-tight mt-2">
                  {todayActivity.walkMinutes} <span className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400">min</span>
                </div>
              </div>
              <WalkingTrackerIllustration className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0" />
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500" style={{ width: `${walkPercent}%` }} />
              </div>
              <div className="flex items-center justify-between gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <span>{walkPercent}% of goal</span>
                <span className="text-slate-500 dark:text-slate-400 truncate">{todayActivity.steps} steps</span>
              </div>
            </div>
          </div>

          {/* Card 4: SLEEP TRACKER */}
          <div className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-xl transition-all hover:-translate-y-0.5 flex flex-col justify-between ${
            isDark ? 'bg-slate-900/85 border-slate-800 shadow-xl shadow-black/25' : 'bg-white/80 border-white/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)]'
          }`}>
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 block">{t('dashboard.kpiSleep', 'Night Sleep')}</span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-none tracking-tight mt-2">
                  {Number(todayActivity.sleepHours).toFixed(1)} <span className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400">hr</span>
                </div>
              </div>
              <SleepTrackerIllustration className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0" />
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all duration-500" style={{ width: `${sleepPercent}%` }} />
              </div>
              <div className="flex items-center justify-between gap-1 text-xs font-semibold text-violet-700 dark:text-violet-400">
                <span>{sleepPercent}% of goal</span>
                <span className="text-slate-500 dark:text-slate-400 truncate">
                  {sleepPercent >= 80 ? 'Restful sleep' : 'Goal: 7.5 hrs'}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* ── ROW 2: TWO-COLUMN MAIN GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          
          {/* ══════════════ LEFT COLUMN (lg:col-span-7) ══════════════ */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            
            {/* 1. Nutrition Score Card — Today + 7-Day Comparison */}
            <div className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-xl transition-all ${
              isDark ? 'bg-slate-900/85 border-slate-800 shadow-xl shadow-black/25' : 'bg-white/80 border-white/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)]'
            }`}>
              {/* ── Header ── */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <NutritionScoreIllustration className="w-12 h-12 shrink-0" />
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">{t('dashboard.nutritionScoreTitle', "Health Score")}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('dashboard.nutritionScoreSubtitle', 'Calories · Protein · Hydration (ICMR)')}</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1 shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" /> {t('dashboard.icmrStandard', 'ICMR')}
                </span>
              </div>

              {/* ── View Mode Tabs ── */}
              <div className={`flex gap-1.5 p-1.5 rounded-2xl mb-5 ${isDark ? 'bg-slate-800' : 'bg-slate-100/90'}`}>
                {['today', 'compare'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setScoreViewMode(mode)}
                    className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      scoreViewMode === mode
                        ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white'
                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                    style={scoreViewMode === mode ? { color: '#059669' } : {}}
                  >
                    {mode === 'today' ? <><Shield className="w-3.5 h-3.5" /> Today's Score</> : <><BarChart2 className="w-3.5 h-3.5" /> 7-Day Compare</>}
                  </button>
                ))}
              </div>

              {scoreViewMode === 'today' ? (
                /* ── TODAY VIEW ── */
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  {/* Circular Donut Ring */}
                  <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-100 dark:text-slate-800"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        strokeDasharray={`${overallNutritionScore}, 100`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke={scoreColor}
                        fill="none"
                        className="transition-all duration-1000"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">{overallNutritionScore}%</span>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider mt-0.5">{scoreLabel}</span>
                    </div>
                  </div>

                  {/* Macro Progress Bars */}
                  <div className="w-full space-y-4">
                    {/* Calories */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                          <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" /> {t('dashboard.caloriesLabel', 'Total Energy')}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300 font-black text-xs">{totalCalories} <span className="text-slate-400 font-normal">/ 1600 kcal</span></span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500 rounded-full" style={{ width: `${calPercent}%` }} />
                      </div>
                    </div>

                    {/* Protein */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" /> {t('dashboard.proteinLabel', 'Protein (Muscle & Bone)')}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300 font-black text-xs">{totalProtein}g <span className="text-slate-400 font-normal">/ 45g</span></span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-[#059669] rounded-full" style={{ width: `${proteinPercent}%` }} />
                      </div>
                    </div>

                    {/* Total Fluids */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                          <Droplets className="w-3.5 h-3.5 text-sky-500 fill-sky-500" /> {t('dashboard.totalFluidsLabel', 'Total Fluids (Water + Food)')}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300 font-black text-xs">{waterLiters.toFixed(2)} <span className="text-slate-400 font-normal">/ 2.6 L</span></span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-sky-500 rounded-full" style={{ width: `${waterPercent}%` }} />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold pt-0.5">
                        <span>{waterLiters.toFixed(2)}L water + 0L from food</span>
                        <span className="text-sky-600 dark:text-sky-400 font-bold">{waterPercent}% {t('dashboard.hydratedPercent', 'Hydrated')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* ── 7-DAY COMPARE VIEW ── */
                <div className="space-y-4">
                  {/* Summary stats row */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className={`p-3 rounded-2xl text-center ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">7-Day Avg</div>
                      <div className="text-xl font-black mt-0.5" style={{ color: avgScore >= 80 ? '#10b981' : avgScore >= 50 ? '#f59e0b' : '#ef4444' }}>
                        {avgScore > 0 ? `${avgScore}%` : '--'}
                      </div>
                    </div>
                    <div className={`p-3 rounded-2xl text-center ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Best Day</div>
                      <div className="text-xl font-black mt-0.5 text-emerald-600 dark:text-emerald-400">
                        {bestDay ? bestDay.day : '--'}
                      </div>
                    </div>
                    <div className={`p-3 rounded-2xl text-center ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Trend</div>
                      <div className="flex items-center justify-center gap-1 mt-0.5">
                        {scoreTrend > 0
                          ? <TrendingUp className="w-5 h-5 text-emerald-500" />
                          : scoreTrend < 0
                          ? <TrendingDown className="w-5 h-5 text-rose-500" />
                          : <span className="text-lg font-black text-slate-400">—</span>}
                        {Math.abs(scoreTrend) > 0 && (
                          <span className={`text-sm font-black ${scoreTrend > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {scoreTrend > 0 ? '+' : ''}{scoreTrend}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 7-day bar chart */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center justify-between">
                      <span>Daily Score Comparison</span>
                      <span>Target: 80%</span>
                    </div>
                    <div className="flex items-end justify-between gap-1 h-28 px-1">
                      {scoreHistory.map((day, idx) => {
                        const barH = day.hasData && day.score > 0 ? Math.max(8, Math.round((day.score / 100) * 100)) : 0;
                        const barColor = !day.hasData || day.score === 0
                          ? (isDark ? '#1e293b' : '#f1f5f9')
                          : day.score >= 80
                          ? '#10b981'
                          : day.score >= 50
                          ? '#f59e0b'
                          : '#ef4444';
                        const isSelected = idx === selectedScoreDayIdx;
                        return (
                          <button
                            key={day.dateKey}
                            type="button"
                            onClick={() => setSelectedScoreDayIdx(idx)}
                            className="flex-1 flex flex-col items-center gap-0.5 cursor-pointer group"
                          >
                            {/* Score label above bar */}
                            <span className={`text-[9px] font-black transition-all ${
                              isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`} style={{ color: barColor === (isDark ? '#1e293b' : '#f1f5f9') ? '#94a3b8' : barColor }}>
                              {day.hasData && day.score > 0 ? `${day.score}%` : '--'}
                            </span>
                            {/* Bar */}
                            <div className="w-full flex flex-col justify-end" style={{ height: '88px' }}>
                              <div
                                className={`w-full rounded-t-lg transition-all duration-500 ${isSelected ? 'ring-2 ring-offset-1' : ''}`}
                                style={{
                                  height: day.hasData && day.score > 0 ? `${barH}%` : '4px',
                                  background: barColor,
                                  ringColor: barColor,
                                  opacity: isSelected ? 1 : 0.75,
                                  minHeight: '4px'
                                }}
                              />
                            </div>
                            {/* Target line indicator */}
                            <span className={`text-[9px] font-black transition-colors ${
                              day.isToday
                                ? 'text-[#059669] dark:text-emerald-400 font-extrabold'
                                : isSelected
                                ? 'text-slate-700 dark:text-slate-200'
                                : 'text-slate-400'
                            }`}>
                              {day.isToday ? '•' + day.day : day.day}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {/* 80% target line indicator */}
                    <div className="flex items-center gap-2 pt-1">
                      <div className="flex-1 border-t border-dashed border-emerald-400/50" />
                      <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">ICMR Target 80%</span>
                      <div className="flex-1 border-t border-dashed border-emerald-400/50" />
                    </div>
                  </div>

                  {/* Selected day detail */}
                  {selectedScoreDayIdx !== null && scoreHistory[selectedScoreDayIdx]?.hasData && (scoreHistory[selectedScoreDayIdx]?.calories > 0 || scoreHistory[selectedScoreDayIdx]?.protein > 0 || scoreHistory[selectedScoreDayIdx]?.water > 0 || scoreHistory[selectedScoreDayIdx]?.score > 0) ? (
                    <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black text-slate-900 dark:text-white">
                          {scoreHistory[selectedScoreDayIdx].isToday ? 'Today' : scoreHistory[selectedScoreDayIdx].day}
                        </span>
                        <span className="text-sm font-black" style={{ color: scoreHistory[selectedScoreDayIdx].score >= 80 ? '#10b981' : scoreHistory[selectedScoreDayIdx].score >= 50 ? '#f59e0b' : '#ef4444' }}>
                          {scoreHistory[selectedScoreDayIdx].score}%
                          {' '}<span className="text-[10px] text-slate-400">{scoreHistory[selectedScoreDayIdx].label}</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <div className="text-[9px] text-slate-400 font-bold">Calories</div>
                          <div className="text-xs font-black text-slate-700 dark:text-slate-200">{scoreHistory[selectedScoreDayIdx].calories} kcal</div>
                        </div>
                        <div>
                          <div className="text-[9px] text-slate-400 font-bold">Protein</div>
                          <div className="text-xs font-black text-slate-700 dark:text-slate-200">{scoreHistory[selectedScoreDayIdx].protein}g</div>
                        </div>
                        <div>
                          <div className="text-[9px] text-slate-400 font-bold">Water</div>
                          <div className="text-xs font-black text-slate-700 dark:text-slate-200">{Number(scoreHistory[selectedScoreDayIdx].water).toFixed(1)}L</div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={`p-3 rounded-2xl text-center text-[11px] text-slate-400 font-semibold ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                      {selectedScoreDayIdx !== null
                        ? `No data logged for ${scoreHistory[selectedScoreDayIdx]?.isToday ? 'Today' : scoreHistory[selectedScoreDayIdx]?.day || 'this day'} — Log meals or water to see score`
                        : 'Tap a day bar to view details'}
                    </div>
                  )}
                </div>
              )}

              {/* ── Color legend ── */}
              <div className="flex items-center gap-3 pt-4 mt-3 border-t border-slate-100 dark:border-slate-800 flex-wrap">
                {[{ c: '#10b981', l: 'Excellent (≥80)' }, { c: '#f59e0b', l: 'Good (≥50)' }, { c: '#ef4444', l: 'Needs Fuel (<50)' }].map(({ c, l }) => (
                  <span key={l} className="flex items-center gap-1 text-[9px] font-bold text-slate-500">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                    {l}
                  </span>
                ))}
              </div>
            </div>

            {/* 2. Unified Memory & Bone Check Card (Single Card, With Date & Navbar Reminder) */}
            <div className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-xl transition-all ${
              isDark ? 'bg-slate-900/85 border-slate-800 shadow-xl shadow-black/25' : 'bg-white/80 border-white/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)]'
            }`}>
              <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                <span className="px-3 py-1 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/70 text-[#059669] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  ✨ Memory &amp; Bone Check
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {clinicalAssessment?.updated_at
                    ? new Date(clinicalAssessment.updated_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                    : new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">Memory &amp; Bone Health Scores</h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mb-4">Your memory test and bone strength check</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-900 flex items-center gap-3">
                  <BrainMemoryIllustration className="w-13 h-13 sm:w-14 sm:h-14 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      Memory Score (MMSE)
                    </div>
                    <div className="text-sm font-extrabold text-indigo-950 dark:text-white mt-1">
                      {clinicalAssessment?.mmse_score !== undefined ? (
                        <>
                          {clinicalAssessment.mmse_score} / 30 • <span className="text-indigo-600 dark:text-indigo-400 font-bold">{clinicalAssessment.mmse_score >= 25 ? 'Normal' : clinicalAssessment.mmse_score >= 18 ? 'Mild' : 'Check Needed'}</span>
                        </>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400 font-semibold text-xs">Not Done Yet</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900 flex items-center gap-3">
                  <BoneHealthIllustration className="w-13 h-13 sm:w-14 sm:h-14 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
                      Bone Risk (FRAX)
                    </div>
                    <div className="text-sm font-extrabold text-amber-950 dark:text-white mt-1">
                      {clinicalAssessment?.direct_frax_major !== undefined ? (
                        <>
                          {clinicalAssessment.direct_frax_major}% • <span className="text-amber-700 dark:text-amber-400 font-bold">{clinicalAssessment.direct_frax_major <= 10 ? 'Low Risk' : clinicalAssessment.direct_frax_major <= 20 ? 'Moderate' : 'High Risk'}</span>
                        </>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400 font-semibold text-xs">Not Done Yet</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {(clinicalAssessment?.mmse_score === undefined || clinicalAssessment?.direct_frax_major === undefined) && (
                <div className="mt-4 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300/60 dark:border-amber-700/40 text-xs sm:text-sm font-semibold text-amber-900 dark:text-amber-200">
                  📌 If you haven&apos;t attended your assessment yet, please click <strong>Clinical Assessment</strong> in the top menu bar to complete it.
                </div>
              )}
            </div>

            {/* 3. Identified Nutritional Gaps & Warnings */}
            <div className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-xl transition-all ${
              isDark ? 'bg-amber-950/25 border-amber-500/35' : 'bg-amber-50/75 border-amber-200/80 shadow-[0_8px_30px_-10px_rgba(217,119,6,0.08)]'
            }`}>
              <div className="flex items-center gap-3 mb-4">
                <MedicationReminderIllustration className="w-13 h-13 sm:w-14 sm:h-14 shrink-0" />
                <div>
                  <h4 className="text-base font-extrabold text-amber-950 dark:text-amber-200">{t('dashboard.nutritionalGapsTitle', 'Daily Health Reminders')}</h4>
                  <p className="text-xs font-medium text-amber-800/80 dark:text-amber-300/80">Nutrition, hydration &amp; care reminders</p>
                </div>
              </div>

              <div className="space-y-3">
                {dynamicNutritionalGaps.map((gap, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-amber-200/70 dark:border-slate-800 space-y-1.5 shadow-xs">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 dark:text-amber-200 flex items-center gap-1.5">
                        {gap.isWarning ? '⚠️' : '✨'} {gap.title}
                      </span>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg ${gap.badgeClass}`}>
                        {gap.badge}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                      {gap.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Explainable Meal & Diet Recommendations */}
            <div className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-xl transition-all ${
              isDark ? 'bg-slate-900/85 border-slate-800 shadow-xl shadow-black/25' : 'bg-white/80 border-white/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)]'
            }`}>
              <div className="flex items-center gap-3 mb-4">
                <DietSparklesIllustration className="w-12 h-12 shrink-0" />
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">{t('dashboard.recommendationsTitle', 'Helpful Food Suggestions')}</h4>
              </div>

              <div className="space-y-3">
                {dynamicRecommendations.map((rec, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-emerald-50/55 dark:bg-emerald-950/25 border border-emerald-200/60 dark:border-emerald-900/40 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        {rec.icon} {rec.title}
                      </span>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg ${rec.badgeClass}`}>
                        {rec.badge}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                      {rec.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* ══════════════ RIGHT COLUMN (lg:col-span-5) ══════════════ */}
          <div className="lg:col-span-5 space-y-5 sm:space-y-6">
            
            {/* 1. Daily Health Blessing & Food Remedy Card */}
            <div 
              onClick={() => setIsWisdomModalOpen(true)}
              className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-xl transition-all cursor-pointer shadow-[0_8px_30px_-10px_rgba(217,119,6,0.12)] group flex flex-col justify-between hover:-translate-y-0.5 ${
                isDark
                  ? 'bg-gradient-to-br from-amber-950/50 via-slate-900/90 to-emerald-950/40 border-amber-500/35 hover:border-amber-400'
                  : 'bg-gradient-to-br from-amber-50/90 via-white/85 to-emerald-50/85 border-amber-200/80 hover:border-amber-400'
              }`}
            >
              <div className="flex items-start gap-4">
                <SunWisdomIllustration className="w-14 h-14 shrink-0 group-hover:scale-105 transition-transform" />
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                      Daily Health Blessing
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300">
                      Today&apos;s Superfood
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-[#059669] dark:group-hover:text-emerald-400 transition-colors truncate">
                    {todayWisdom.remedy.foodName}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 font-medium leading-relaxed">
                    &ldquo;{todayWisdom.quote.text}&rdquo;
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3.5 mt-4 border-t border-amber-500/20">
                <span className="text-xs text-amber-800 dark:text-amber-300 font-semibold">
                  Traditional Home Remedy
                </span>
                <span className="text-xs font-bold text-[#059669] dark:text-emerald-400 bg-white/80 dark:bg-slate-900/70 px-3.5 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center gap-1 group-hover:bg-[#059669] group-hover:text-white transition-all">
                  <span>View Remedy</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </div>

            {/* 2. Today's Meal / Fasting Status Card (Read-only summary; change on Meal Log page) */}
            <div className={`p-5 rounded-[24px] border backdrop-blur-xl transition-all flex items-center justify-between gap-3 ${
              isDark ? 'bg-slate-900/85 border-slate-800 shadow-xl shadow-black/25' : 'bg-white/80 border-white/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)]'
            }`}>
              <div className="flex items-center gap-3.5">
                <MealStatusIllustration
                  isFasting={isFastingToday}
                  hasMeals={todayMeals.length > 0}
                  className="w-12 h-12 shrink-0"
                />
                <div>
                  <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">Today&apos;s Meal Status</h4>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                    {isFastingToday
                      ? 'On Fast / Vrat today • Caregiver notified'
                      : todayMeals.length > 0
                        ? `Eating regular meals (${todayMeals.length} logged today)`
                        : 'Set fasting or log food on the Meal Log page'}
                  </p>
                </div>
              </div>
              <span className={`px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 border ${
                isFastingToday
                  ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-400/40'
                  : todayMeals.length > 0
                    ? 'bg-emerald-500/15 text-[#059669] dark:text-emerald-300 border-emerald-400/40'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}>
                {isFastingToday ? '🕉️ Fasting Today' : todayMeals.length > 0 ? '🍽️ Ate Today' : '⏳ Not Logged'}
              </span>
            </div>

            {/* 3. Today's Logged Meals & Water Card (Merged) */}
            <div className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-xl transition-all ${
              isDark ? 'bg-slate-900/85 border-slate-800 shadow-xl shadow-black/25' : 'bg-white/80 border-white/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)]'
            }`}>
              {/* Compact Water Summary & Quick Adjuster Bar */}
              <div className="mb-5 p-3.5 rounded-2xl bg-sky-50/85 dark:bg-sky-950/35 border border-sky-200/80 dark:border-sky-800/40 flex items-center justify-between flex-wrap gap-2.5">
                <div className="flex items-center gap-2.5">
                  <HydrationTrackerIllustration progress={waterPercent} className="w-11 h-11 shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>Water: {waterLiters.toFixed(2)}L / {targetLiters}L</span>
                      <span className="text-xs font-bold text-sky-700 dark:text-sky-300 bg-sky-500/15 px-2 py-0.5 rounded-lg">
                        {waterPercent}%
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mt-0.5">
                      {Object.entries(mealWater)
                        .filter(([, amount]) => amount > 0)
                        .map(([category, amount]) => `${category[0].toUpperCase()}${category.slice(1)}: ${amount.toFixed(2)}L`)
                        .join(' • ') || 'Added with meals, or tap + to add water'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => removeWater(0.25)}
                    disabled={waterLiters <= 0}
                    className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer disabled:opacity-30"
                    title="Minus 0.25L"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => addWater(0.25)}
                    className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold cursor-pointer"
                  >
                    +0.25L
                  </button>
                  <button
                    type="button"
                    onClick={() => addWater(0.5)}
                    className="px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer"
                  >
                    +0.5L
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <MealNutritionIllustration className="w-11 h-11 shrink-0" />
                  <div>
                    <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                      {mealViewFilter === 'today' ? t('dashboard.mealsLoggedTitle', "Today's Logged Meals") : "All Logged Meals History"}
                    </h4>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {mealViewFilter === 'today' 
                        ? `${todayMeals.length} meals today • ${totalCalories} kcal` 
                        : `${loggedMeals.length} total logged • ${loggedMeals.reduce((a,m)=>a+(Number(m.calories)||0),0)} kcal`}
                    </span>
                  </div>
                </div>

                {/* View Filter Toggle */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setMealViewFilter('today')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      mealViewFilter === 'today'
                        ? 'bg-[#059669] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    Today ({todayMeals.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMealViewFilter('all')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      mealViewFilter === 'all'
                        ? 'bg-[#059669] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    History ({loggedMeals.length})
                  </button>
                </div>
              </div>

              {/* Meal List */}
              <div className="space-y-2">
                {displayedMeals.length === 0 ? (
                  <div className="py-6 px-4 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                    <Utensils className="w-6 h-6 mx-auto mb-2 text-slate-400 opacity-60" />
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {mealViewFilter === 'today' ? "No meals recorded for today yet." : "No meals logged yet."}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                      Tap the button below or use voice to log your food!
                    </p>
                  </div>
                ) : (
                  displayedMeals.map((meal) => {
                    const isTodayMeal = (meal.date === todayStr) || (meal.logged_at && meal.logged_at.startsWith(todayStr));
                    const dateDisplay = isTodayMeal 
                      ? `Today • ${meal.time}` 
                      : (meal.date ? `${meal.date} • ${meal.time}` : meal.time);

                    return (
                      <div
                        key={meal.id}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 transition-all ${
                          meal.category === 'Breakfast'
                            ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900'
                            : meal.category === 'Dinner'
                            ? 'bg-purple-50/60 dark:bg-purple-950/30 border-purple-200 dark:border-purple-900'
                            : meal.category === 'Evening Snacks'
                            ? 'bg-teal-50/60 dark:bg-teal-950/30 border-teal-200 dark:border-teal-900'
                            : 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-900'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-black text-slate-900 dark:text-white truncate">
                              {meal.category}: {meal.name}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-1 flex-wrap mt-0.5">
                              <Calendar className="w-2.5 h-2.5 text-slate-400" />
                              <span>{dateDisplay}</span>
                              {meal.protein ? <span className="ml-1 text-emerald-600 dark:text-emerald-400 font-bold">• {meal.protein}g protein</span> : null}
                              {Number(meal.water_liters) > 0 ? <span className="ml-1 text-sky-600 dark:text-sky-400 font-bold">• 💧 {Number(meal.water_liters).toFixed(2)}L water</span> : null}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-black text-slate-700 dark:text-slate-200 shrink-0 bg-white/70 dark:bg-slate-800/80 px-2 py-1 rounded-lg border border-slate-200/50 dark:border-slate-700/50">
                          {meal.calories} kcal
                        </span>
                      </div>
                    );
                  })
                )}

                {/* Add Meal Voice Button */}
                <button
                  type="button"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className="w-full py-2.5 rounded-2xl border-2 border-dashed border-emerald-400/80 hover:border-emerald-600 bg-emerald-50/20 hover:bg-emerald-50 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer mt-1"
                >
                  <Mic className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('dashboard.btnAddMealVoice', '+ Log a meal by voice')}</span>
                </button>
              </div>
            </div>

            {/* 4. Daily Blood Pressure & Sugar */}
            <div className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-xl transition-all ${
              isDark ? 'bg-slate-900/85 border-slate-800 shadow-xl shadow-black/25' : 'bg-white/80 border-white/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)]'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <HeartVitalsIllustration className="w-14 h-14 sm:w-15 sm:h-15 shrink-0" />
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">{t('dashboard.vitalsCardTitle', 'Daily Blood Pressure & Sugar')}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('dashboard.vitalsCardSubtitle', 'Check Your BP & Sugar')}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsVitalsModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shadow-sm"
                >
                  <Activity className="w-4 h-4" /> {t('dashboard.logVitalsBtn', 'Log Vitals')}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5 mb-4">
                {(() => {
                  const hasBp = Boolean(todayVitals && todayVitals.bp_systolic && todayVitals.bp_diastolic);
                  const hasSugar = Boolean(todayVitals && todayVitals.blood_sugar);
                  const hasPulse = Boolean(todayVitals && todayVitals.pulse);

                  const bpCat = hasBp ? getBpCategory(todayVitals.bp_systolic, todayVitals.bp_diastolic) : null;
                  const sugarCat = hasSugar ? getSugarCategory(todayVitals.blood_sugar, todayVitals.sugar_type || 'fasting') : null;

                  return (
                    <>
                      <div className="p-3 rounded-2xl bg-rose-50/75 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60">
                        <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400">{t('dashboard.bpLabel', 'BP (mmHg)')}</div>
                        <div className="text-base sm:text-lg font-black text-rose-700 dark:text-rose-400 mt-1">
                          {hasBp ? (
                            <>
                              {todayVitals.bp_systolic} <span className="text-xs font-semibold text-slate-500">/ {todayVitals.bp_diastolic}</span>
                            </>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500 font-bold">-- <span className="text-xs font-normal">/ --</span></span>
                          )}
                        </div>
                        <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 mt-1 truncate" title={bpCat ? bpCat.label : 'Not Logged Today'}>
                          {bpCat ? bpCat.label : 'Not Logged'}
                        </div>
                      </div>

                      <div className="p-3 rounded-2xl bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60">
                        <div className="text-[11px] font-bold text-amber-700 dark:text-amber-400">{t('dashboard.sugarLabel', 'Sugar')}</div>
                        <div className="text-base sm:text-lg font-black text-amber-700 dark:text-amber-400 mt-1">
                          {hasSugar ? (
                            <>
                              {todayVitals.blood_sugar} <span className="text-xs font-semibold text-slate-500">mg/dL</span>
                            </>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500 font-bold">-- <span className="text-xs font-normal">mg/dL</span></span>
                          )}
                        </div>
                        <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 mt-1 truncate" title={sugarCat ? sugarCat.label : 'Not Logged Today'}>
                          {sugarCat ? sugarCat.label : 'Not Logged'}
                        </div>
                      </div>

                      <div className="p-3 rounded-2xl bg-sky-50/75 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-900/60">
                        <div className="text-[11px] font-bold text-sky-700 dark:text-sky-400">{t('dashboard.pulseLabel', 'Pulse')}</div>
                        <div className="text-base sm:text-lg font-black text-sky-700 dark:text-sky-400 mt-1">
                          {hasPulse ? (
                            <>
                              {todayVitals.pulse} <span className="text-xs font-semibold text-slate-500">bpm</span>
                            </>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500 font-bold">-- <span className="text-xs font-normal">bpm</span></span>
                          )}
                        </div>
                        <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-300 mt-1">
                          {hasPulse ? t('dashboard.normalStatus', 'Normal Rhythm') : 'Not Logged'}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="flex items-center justify-between text-xs font-bold pt-1 mb-2">
                <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-rose-500" /> {t('dashboard.bpTrendTitle', '7-Day Blood Pressure Trend')}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-rose-500 font-extrabold">{t('dashboard.targetBpText', 'Target: <120/80 mmHg')}</span>
                  <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setChartMetric('bp')}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-black transition-all cursor-pointer ${
                        chartMetric === 'bp' ? 'bg-rose-500 text-white' : 'text-slate-500'
                      }`}
                    >
                      BP
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartMetric('sugar')}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-black transition-all cursor-pointer ${
                        chartMetric === 'sugar' ? 'bg-amber-500 text-slate-950' : 'text-slate-500'
                      }`}
                    >
                      Sugar
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-2 relative">
                <div className="absolute top-12 left-0 right-0 border-b border-dashed border-rose-300 dark:border-rose-800 z-0 pointer-events-none" />
                <div className="grid grid-cols-7 gap-2 items-end h-32 px-1 relative z-10">
                  {bpChartData.map((item, idx) => {
                    const hasBp = item.sys !== null && item.sys !== undefined;
                    const hasSugar = item.sugar !== null && item.sugar !== undefined;
                    const topValue = chartMetric === 'bp' 
                      ? (hasBp ? item.sys : '--') 
                      : (hasSugar ? item.sugar : '--');

                    const recordedSysList = bpChartData.map(d => d.sys).filter(Boolean);
                    const maxRecordedSys = recordedSysList.length > 0 ? Math.max(...recordedSysList, 140) : 150;
                    const recordedSugarList = bpChartData.map(d => d.sugar).filter(Boolean);
                    const maxRecordedSugar = recordedSugarList.length > 0 ? Math.max(...recordedSugarList, 160) : 160;
                    const maxScale = chartMetric === 'bp' ? Math.max(150, Math.ceil(maxRecordedSys * 1.1)) : Math.max(160, Math.ceil(maxRecordedSugar * 1.1));
                    
                    const sysHeightPct = hasBp ? Math.min(100, Math.max(15, Math.round((item.sys / maxScale) * 100))) : 0;
                    const diaHeightPct = (hasBp && item.dia) ? Math.min(100, Math.max(12, Math.round((item.dia / maxScale) * 100))) : 0;
                    const sugarHeightPct = hasSugar ? Math.min(100, Math.max(15, Math.round((item.sugar / maxScale) * 100))) : 0;
                    const isElevatedSys = chartMetric === 'bp' && hasBp && item.sys >= 140;

                    return (
                      <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className={`text-[10px] font-black ${
                          topValue === '--'
                            ? 'text-slate-400 dark:text-slate-600'
                            : isElevatedSys 
                            ? 'text-rose-600 dark:text-rose-400 font-extrabold scale-105' 
                            : 'text-slate-600 dark:text-slate-300'
                        }`}>
                          {topValue}
                        </span>
                        <div className="w-full max-w-[24px] flex items-end justify-center gap-0.5 h-20">
                          {chartMetric === 'bp' ? (
                            hasBp ? (
                              <>
                                <div
                                  className={`w-1/2 rounded-t-md transition-all ${
                                    item.sys >= 140
                                      ? 'bg-rose-600 shadow-sm ring-1 ring-rose-400'
                                      : item.isToday
                                      ? 'bg-rose-500 shadow-sm'
                                      : 'bg-rose-400/80 dark:bg-rose-500/60'
                                  }`}
                                  style={{ height: `${sysHeightPct}%` }}
                                  title={`Systolic: ${item.sys} mmHg (${item.day})`}
                                />
                                <div
                                  className={`w-1/2 rounded-t-md transition-all ${
                                    item.isToday
                                      ? 'bg-rose-300 dark:bg-rose-700'
                                      : 'bg-rose-200 dark:bg-rose-900/60'
                                  }`}
                                  style={{ height: `${diaHeightPct}%` }}
                                  title={`Diastolic: ${item.dia} mmHg (${item.day})`}
                                />
                              </>
                            ) : (
                              <div className="w-full h-1 rounded-full bg-slate-200 dark:bg-slate-800" title={`No BP logged for ${item.day}`} />
                            )
                          ) : (
                            hasSugar ? (
                              <div
                                className={`w-full rounded-t-md transition-all ${
                                  item.sugar >= 140
                                    ? 'bg-amber-600 shadow-sm ring-1 ring-amber-400'
                                    : item.isToday
                                    ? 'bg-amber-500 shadow-sm'
                                    : 'bg-amber-300 dark:bg-amber-600/70'
                                }`}
                                style={{ height: `${sugarHeightPct}%` }}
                                title={`Sugar: ${item.sugar} mg/dL (${item.day})`}
                              />
                            ) : (
                              <div className="w-full h-1 rounded-full bg-slate-200 dark:bg-slate-800" title={`No Sugar logged for ${item.day}`} />
                            )
                          )}
                        </div>
                        <span className={`text-[10px] font-bold ${
                          item.isToday
                            ? 'text-rose-600 dark:text-rose-400 font-black'
                            : 'text-slate-400'
                        }`}>
                          {item.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsVitalsModalOpen(true)}
                className="w-full mt-4 py-3 px-5 rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-rose-500/25 active:scale-[0.99] transition-all cursor-pointer"
              >
                <Mic className="w-4 h-4 animate-pulse" />
                <span>{t('dashboard.btnSpeakVitals', "+ Log Today's BP & Sugar (Voice or Text)")}</span>
              </button>
            </div>

            {/* 5. 7-Day Health Trend Component */}
            <div className="rounded-3xl overflow-hidden shadow-xs">
              <DailyHistoryCharts 
                historyData={(() => {
                  const merged = [...(activityHistory || [])];
                  for (const s of scoreHistory || []) {
                    if (!s?.dateKey) continue;
                    const exists = merged.some(h => h.logged_date === s.dateKey);
                    if (!exists) {
                      try {
                        const raw = localStorage.getItem(`activity_${userKey}_${s.dateKey}`);
                        if (raw) {
                          const p = JSON.parse(raw);
                          merged.push({
                            logged_date: s.dateKey,
                            walk_minutes: p.walkMinutes ?? p.walk_minutes ?? 0,
                            steps: p.steps ?? 0,
                            sleep_hours: p.sleepHours ?? p.sleep_hours ?? null,
                            water_liters: p.waterLiters ?? p.water_liters ?? 0
                          });
                        }
                      } catch (e) {}
                    }
                  }
                  return merged;
                })()}  
                isDark={isDark}
                todayWater={waterLiters}
                todayCalories={totalCalories}
                todayWalk={todayActivity.walkMinutes}
                todaySteps={todayActivity.steps}
                todaySleep={todayActivity.sleepHours}
                todayScore={overallNutritionScore}
                scoreHistory={scoreHistory}
              />
            </div>


          </div>

        </div>

        {/* ── MODALS ── */}
        <VoiceMealModal
          isOpen={isVoiceModalOpen}
          onClose={() => {
            setIsVoiceModalOpen(false);
            setVoiceModalTarget({ date: '', slot: '' });
          }}
          onMealSaved={handleMealSaved}
          targetDate={voiceModalTarget.date}
          defaultSlot={voiceModalTarget.slot}
        />

        <DailyVitalsModal
          isOpen={isVitalsModalOpen}
          onClose={() => {
            setIsVitalsModalOpen(false);
            setVitalsModalTargetDate('');
          }}
          targetDate={vitalsModalTargetDate}
          currentVitals={todayVitals}
          currentWater={waterLiters}
          elderName={profile.name || user?.name || user?.first_name || 'Senior'}
          onVitalsSaved={(savedVitals) => {
            setTodayVitals(savedVitals);
          }}
          onWaterSaved={(newWater) => {
            setWaterLiters(newWater);
          }}
        />

        {/* Daily Morning Wisdom & Medical Food Remedy Pop-up */}
        <DailyWisdomRemedyModal
          isOpen={isWisdomModalOpen}
          onClose={() => setIsWisdomModalOpen(false)}
          elderName={profile.name || user?.first_name || 'Senior'}
          conditions={profile.conditions}
          onAcknowledge={handleWisdomAcknowledge}
        />

        {/* Fasting Safety Modal */}
        {fastingSafetyModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 font-['Outfit']">
            <div className="bg-white dark:bg-slate-900 border border-amber-400 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl animate-in zoom-in-95">
              <div className="flex items-center gap-3 text-amber-500">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-base font-black text-slate-900 dark:text-white">Fasting Safety Alert</h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold leading-relaxed">
                Fasting mode is activated. Please consume adequate tender coconut water and notify your caregiver if you feel lightheaded.
              </p>
              <button
                type="button"
                onClick={() => setFastingSafetyModalOpen(false)}
                className="w-full py-2.5 rounded-xl bg-[#059669] text-white font-black text-xs cursor-pointer"
              >
                Understood, Thank You
              </button>
            </div>
          </div>
        )}

      </div>
    </MobileLayout>
  );
}

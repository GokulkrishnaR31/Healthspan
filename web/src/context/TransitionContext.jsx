import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const TransitionContext = createContext(null);

export const ROUTE_TITLES = {
  '/elder/dashboard': {
    title: 'DAILY DASHBOARD',
    subtitle: 'Senior Health & Wellness Baseline',
    code: '01'
  },
  '/elder/voice-log': {
    title: 'MEAL LOG',
    subtitle: 'Voice & Nutritional Intake',
    code: '02'
  },
  '/elder/activity-sleep': {
    title: 'WALK & SLEEP',
    subtitle: 'Daily Mobility & Rest Tracker',
    code: '03'
  },
  '/elder/diet-plan': {
    title: 'AI DIET PLAN',
    subtitle: 'Personalised ICMR Meal Guidelines',
    code: '04'
  },
  '/elder/clinical-assessment': {
    title: 'CLINICAL ASSESSMENT',
    subtitle: 'Cognitive MMSE & FRAX Bone Evaluation',
    code: '05'
  },
  '/elder/care-team': {
    title: 'CARE TEAM & SUPPORT',
    subtitle: 'Caregiver & Emergency Assistance',
    code: '06'
  },
  '/caregiver/overview': {
    title: 'CAREGIVER OVERVIEW',
    subtitle: 'Senior Monitoring & Vital Alerts',
    code: '07'
  },
  '/caregiver/setup': {
    title: 'CAREGIVER SETUP',
    subtitle: 'Patient Linkage & Preferences',
    code: '08'
  },
  '/admin/dashboard': {
    title: 'ADMIN CONSOLE',
    subtitle: 'Clinical & NLP Intelligence',
    code: '09'
  },
  '/login': {
    title: 'HEALTHSPAN PORTAL',
    subtitle: 'Senior Wellness & Clinical Access',
    code: '00'
  },
  '/register': {
    title: 'PATIENT ENROLLMENT',
    subtitle: 'New Patient & Caregiver Setup',
    code: '00'
  }
};

export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [phase, setPhase] = useState('idle'); // 'idle' | 'covering' | 'hold' | 'uncovering'
  const [targetPath, setTargetPath] = useState(location.pathname);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const timeoutRefs = useRef([]);

  const clearTimers = () => {
    timeoutRefs.current.forEach(clearTimeout);
    timeoutRefs.current = [];
  };

  const navigateWithTransition = useCallback((toPath) => {
    if (!toPath || toPath === location.pathname) return;
    clearTimers();
    setTargetPath(toPath);
    setIsTransitioning(true);
    setPhase('covering');

    // 1. Cover panel slides across (350ms)
    const t1 = setTimeout(() => {
      setPhase('hold');
      navigate(toPath);

      // 2. Brief hold for DOM switch & editorial text read (200ms)
      const t2 = setTimeout(() => {
        setPhase('uncovering');

        // 3. Panel exits to reveal new page (380ms)
        const t3 = setTimeout(() => {
          setPhase('idle');
          setIsTransitioning(false);
        }, 380);
        timeoutRefs.current.push(t3);
      }, 200);
      timeoutRefs.current.push(t2);
    }, 350);
    timeoutRefs.current.push(t1);
  }, [location.pathname, navigate]);

  return (
    <TransitionContext.Provider
      value={{
        phase,
        targetPath,
        navigateWithTransition,
        isTransitioning
      }}
    >
      {children}
    </TransitionContext.Provider>
  );
}

export function usePageTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) {
    throw new Error('usePageTransition must be used within a TransitionProvider');
  }
  return ctx;
}

import api from '../services/api';

/**
 * Time Thresholds for Mandatory Senior Meals:
 * - Breakfast: Alert triggers if NOT logged by 10:30 AM (hour >= 10.5)
 * - Lunch: Alert triggers if NOT logged by 1:30 PM (hour >= 13.5)
 * - Dinner: Alert triggers if NOT logged by 8:00 PM (hour >= 20.0)
 */
export const MEAL_ALERT_THRESHOLDS = [
  {
    type: 'Breakfast',
    label: 'Breakfast',
    icon: '🌅',
    triggerHour: 10.5,
    thresholdLabel: '10:30 AM',
    riskText: 'Risk of morning hypoglycemia, low energy & medication timing delay.'
  },
  {
    type: 'Lunch',
    label: 'Lunch',
    icon: '☀️',
    triggerHour: 13.5,
    thresholdLabel: '1:30 PM',
    riskText: 'Risk of afternoon blood sugar drop, dehydration & missed midday dose.'
  },
  {
    type: 'Dinner',
    label: 'Dinner',
    icon: '🌙',
    triggerHour: 20.0,
    thresholdLabel: '8:00 PM',
    riskText: 'Risk of nocturnal hypoglycemia & disturbed sleep due to empty stomach.'
  }
];

/**
 * Checks which mandatory meals are currently missed based on current local time
 * @param {Array} todayMeals - List of meal items logged today
 * @returns {Array} List of missed meal warning objects
 */
export function getMissedMeals(todayMeals = []) {
  const now = new Date();
  const currentHourDecimal = now.getHours() + now.getMinutes() / 60;

  // Extract all text fields from today's logged meals to match types
  const loggedStrings = (todayMeals || []).map(m => {
    return [
      m.category || '',
      m.meal_type || '',
      m.mealType || '',
      m.type || '',
      m.tag || '',
      m.meal_name || '',
      m.name || ''
    ].join(' ').toLowerCase();
  });

  const missed = [];

  for (const threshold of MEAL_ALERT_THRESHOLDS) {
    const typeLower = threshold.type.toLowerCase();

    // Check if any logged item matches this meal type (e.g. 'breakfast', 'lunch', 'dinner')
    const isLogged = loggedStrings.some(str => str.includes(typeLower));

    if (!isLogged && currentHourDecimal >= threshold.triggerHour) {
      missed.push({
        ...threshold,
        currentHour: now.getHours(),
        detectedAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionLabel: `Log ${threshold.label}`,
        actionRoute: '/elder/voice-log'
      });
    }
  }

  return missed;
}

/**
 * Checks for missing Sleep log (active all day from 6:00 AM if unrecorded)
 * Checks for missing Walking / Steps log (afternoon/evening from 4:30 PM onwards if unrecorded)
 * @param {Object} activityData - { walkMinutes, steps, sleepHours }
 * @returns {Array} List of unlogged activity alert objects
 */
export function getMissingActivityAlerts(activityData = {}) {
  const now = new Date();
  const currentHourDecimal = now.getHours() + now.getMinutes() / 60;
  const alerts = [];

  const walkMinutes = Number(activityData?.walkMinutes || activityData?.walk_minutes || 0);
  const steps = Number(activityData?.steps || 0);
  const sleepHours = activityData?.sleepHours !== undefined && activityData?.sleepHours !== null
    ? Number(activityData.sleepHours)
    : (activityData?.sleep_hours !== undefined && activityData?.sleep_hours !== null ? Number(activityData.sleep_hours) : null);

  // 1. SLEEP ALERT: (From 6:00 AM onwards, remains active until sleep hours are logged)
  const isSleepLogged = sleepHours !== null && sleepHours > 0;
  if (!isSleepLogged && currentHourDecimal >= 6.0) {
    alerts.push({
      id: 'alert_missing_sleep',
      type: 'sleep',
      category: 'Sleep Duration Missing',
      label: "Last Night's Sleep",
      icon: 'Moon',
      severity: 'amber',
      triggerTime: 'Daily Rest Tracking',
      title: "Last Night's Sleep Not Logged",
      message: "Sleep duration has not been recorded yet. Please log last night's sleep to track physical rest & cognitive recovery.",
      actionLabel: 'Log Sleep Hours',
      actionRoute: '/elder/activity-sleep'
    });
  }

  // 2. WALK ALERT: (From 4:30 PM / 16.5 onwards if steps/walk not recorded)
  const isWalkLogged = walkMinutes > 0 || steps > 0;
  if (!isWalkLogged && currentHourDecimal >= 16.5) {
    alerts.push({
      id: 'alert_missing_walk',
      type: 'walk',
      category: 'Daily Steps Missing',
      label: "Today's Walking Activity",
      icon: 'Footprints',
      severity: 'amber',
      triggerTime: 'Evening Mobility',
      title: "Today's Steps / Walk Not Logged",
      message: "Walking steps or light exercise have not been entered today. Please record your steps to maintain mobility goals.",
      actionLabel: 'Log Walk & Steps',
      actionRoute: '/elder/activity-sleep'
    });
  }

  return alerts;
}

/**
 * Dispatches automated In-App Alert and SMS to the registered phone number for missed meals
 */
export async function checkAndDispatchMissedMealAlerts(elderName = 'Senior', recipientPhone = '', todayMeals = []) {
  const missed = getMissedMeals(todayMeals);
  if (missed.length === 0) return [];

  const cleanRecipient = (recipientPhone || '').trim();
  if (!cleanRecipient || cleanRecipient.replace(/\D/g, '').slice(-10) === '9876543210') {
    return missed;
  }

  const todayStr = new Date().toISOString().split('T')[0];

  for (const item of missed) {
    const dispatchKey = `missed_meal_sms_sent_${elderName}_${item.type}_${todayStr}`;
    const alreadySent = localStorage.getItem(dispatchKey);

    if (!alreadySent) {
      const targetPhone = cleanRecipient;
      const alertMsg = `⚠️ HealthSpan Alert: ${elderName} has not logged ${item.label} today (Past ${item.thresholdLabel}). Health Risk: ${item.riskText}. Please ensure they have eaten.`;

      try {
        const smsRes = await api.post('/api/send-sms', {
          phone: targetPhone,
          elder_name: elderName,
          alert_type: `Missed ${item.label} Alert`,
          message: alertMsg
        });
        if (smsRes?.data?.status === 'submitted' || smsRes?.data?.status === 'deduplicated') {
          localStorage.setItem(dispatchKey, new Date().toISOString());
        }
        console.log(`✅ [Missed Meal Dispatch]: Alert sent for ${item.label} to ${targetPhone}`);
      } catch (err) {
        console.warn(`[Missed Meal Dispatch Warning]:`, err.message);
      }
    }
  }

  return missed;
}

/**
 * Dispatches automated In-App Alert and SMS for missing sleep and missing walk
 */
export async function checkAndDispatchActivityAlerts(elderName = 'Senior', recipientPhone = '', activityData = {}) {
  const alerts = getMissingActivityAlerts(activityData);
  if (alerts.length === 0) return [];

  const cleanRecipient = (recipientPhone || '').trim();
  if (!cleanRecipient || cleanRecipient.replace(/\D/g, '').slice(-10) === '9876543210') {
    return alerts;
  }

  const todayStr = new Date().toISOString().split('T')[0];

  for (const item of alerts) {
    const dispatchKey = `missing_activity_sms_sent_${elderName}_${item.type}_${todayStr}`;
    const alreadySent = localStorage.getItem(dispatchKey);

    if (!alreadySent) {
      const targetPhone = cleanRecipient;
      const alertMsg = `⚠️ HealthSpan Alert: ${elderName} has not logged ${item.label} (${item.triggerTime}). ${item.message}`;

      try {
        const smsRes = await api.post('/api/send-sms', {
          phone: targetPhone,
          elder_name: elderName,
          alert_type: `${item.title}`,
          message: alertMsg
        });
        if (smsRes?.data?.status === 'submitted' || smsRes?.data?.status === 'deduplicated') {
          localStorage.setItem(dispatchKey, new Date().toISOString());
        }
        console.log(`✅ [Activity Alert Dispatch]: Alert sent for ${item.type} to ${targetPhone}`);
      } catch (err) {
        console.warn(`[Activity Alert Dispatch Warning]:`, err.message);
      }
    }
  }

  return alerts;
}

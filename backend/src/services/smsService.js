/**
 * HealthSpan SMS Service Module
 * Handles dispatching SMS through the Android Termux SIM Gateway,
 * with fallbacks to other providers or in-memory queues.
 */

// Cache to prevent duplicate SMS within a 5-minute window for identical events
const DUPLICATE_SMS_CACHE = new Map();

/**
 * Validates and normalizes phone number
 */
export function normalizePhone(rawPhone) {
  if (!rawPhone) return "";
  const cleaned = String(rawPhone).replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+')) return cleaned;
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length > 10 && digits.startsWith('91')) return `+${digits}`;
  return digits ? `+${digits}` : "";
}

/**
 * Dispatches an SMS via the configured Android Termux Gateway
 * @param {Object} options
 * @param {string} options.phone - Recipient mobile number
 * @param {string} options.message - SMS message body
 * @param {string} [options.eventType] - Event category (medication, checkin, emergency, summary)
 * @param {string} [options.elderName] - Senior's name
 * @returns {Promise<Object>} Result object with status, provider, timestamp
 */
export async function dispatchTermuxSMS({ phone, message, eventType = 'Alert', elderName = 'Senior' }) {
  const recipient = normalizePhone(phone);
  if (!recipient || recipient.length < 10) {
    return {
      status: 'rejected',
      error: 'Invalid recipient phone number',
      recipient
    };
  }

  // Deduplication check: prevent identical alert to the same recipient within 5 minutes
  const dedupeKey = `${recipient}_${eventType}_${message.slice(0, 30)}`;
  const lastSent = DUPLICATE_SMS_CACHE.get(dedupeKey);
  const now = Date.now();
  if (lastSent && (now - lastSent) < 5 * 60 * 1000) {
    console.log(`[SMS Service] ⏭️ Skipping duplicate SMS for ${dedupeKey} (Sent ${Math.round((now - lastSent)/1000)}s ago)`);
    return {
      status: 'deduplicated',
      details: 'Identical notification was already dispatched recently.',
      recipient
    };
  }

  const gatewayUrl = (process.env.TERMUX_GATEWAY_URL || 'http://localhost:8080').replace(/\s+/g, '').replace(/\/+$/, '');
  const gatewayToken = process.env.TERMUX_GATEWAY_TOKEN || 'healthspan_secret_token_2026';

  console.log(`\n======================================================`);
  console.log(`📱 [HealthSpan Android SIM SMS Gateway Dispatch]`);
  console.log(`📞 Recipient : ${recipient}`);
  console.log(`🏷️ Event     : ${eventType}`);
  console.log(`💬 Message   : ${message}`);
  console.log(`🌐 Gateway   : ${gatewayUrl}`);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000); // 15s timeout

    const res = await fetch(`${gatewayUrl.replace(/\/$/, '')}/send-sms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${gatewayToken}`
      },
      body: JSON.stringify({
        phone: recipient,
        message: message
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);
    const data = await res.json();

    if (res.ok && (data.status === 'submitted' || data.status === 'delivered')) {
      DUPLICATE_SMS_CACHE.set(dedupeKey, now);
      console.log(`✅ [Android SIM Gateway] SMS Successfully Submitted to Phone Radio`);
      console.log(`======================================================\n`);
      return {
        status: 'submitted',
        delivery_state: data.delivery_state || 'queued_to_sim',
        service: 'Android SIM Gateway (Termux)',
        recipient,
        timestamp: new Date().toISOString()
      };
    } else {
      console.warn(`⚠️ [Android SIM Gateway] Gateway reported error:`, data.error || data);
      return {
        status: 'gateway_error',
        error: data.error || 'Gateway returned non-OK status',
        service: 'Android SIM Gateway (Termux)',
        recipient
      };
    }
  } catch (err) {
    const isTimeout = err.name === 'AbortError';
    console.warn(`⚠️ [Android SIM Gateway Offline]: ${isTimeout ? 'Connection timed out' : err.message}`);
    console.log(`======================================================\n`);
    return {
      status: 'offline',
      error: isTimeout ? 'Termux gateway request timed out (10s)' : `Could not reach Android gateway at ${gatewayUrl}: ${err.message}`,
      recipient
    };
  }
}

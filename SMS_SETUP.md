# 📱 HealthSpan Android Termux SMS Gateway Setup Guide

This guide walks you through setting up an Android smartphone as a dedicated, zero-cost SMS Gateway for HealthSpan. SMS reminders and caregiver alerts will be dispatched directly through your physical phone SIM card.

---

## Architecture Flow

```
[React Frontend] (Admin / Elder Mobile / Caregiver)
       │
       ▼
[Backend Server (Node / Express / FastAPI)]
       │ (HTTP POST with Bearer Token)
       ▼
[Android Phone (Termux Python Server on Port 8080)]
       │ (Executes termux-sms-send safely via subprocess)
       ▼
[Android SIM Radio]
       │ (GSM Carrier SMS)
       ▼
[Elder / Caregiver Mobile Phone]
```

---

## 1. Prerequisites on Android Device

1. **Android Smartphone** with an active SIM card (with an SMS pack/plan).
2. Connected to the **same Wi-Fi network** as your development PC, or tethered via USB/Hotspot.
3. **F-Droid App Store** installed (Recommended, as Google Play Termux is deprecated).

---

## 2. Android App Installations

Install the following two apps from **F-Droid** (https://f-droid.org):
1. **Termux** (Terminal emulator)
2. **Termux:API** (Add-on that allows Termux to call Android hardware features like SMS)

> ⚠️ **Important Permission Step**:
> On Android: Go to **Settings → Apps → Termux:API → Permissions** and grant:
> - **SMS** (Allow send SMS)
> - **Phone** (Optional, for SIM status)

---

## 3. Configure Termux on Phone

Open the **Termux** app on your phone and run the following commands:

```bash
# Update package repositories
pkg update && pkg upgrade -y

# Install Python and Termux-API CLI tools
pkg install python termux-api -y

# Test that Termux SMS permission is working (replace with your own number):
termux-sms-send -n +919876543210 "HealthSpan test from phone"
```

If you receive the SMS on the target phone, permissions are 100% verified!

---

## 4. Deploy and Run the Gateway Server on Phone

You can transfer `scripts/termux_sms_gateway.py` to your phone or paste it directly.

In Termux:
```bash
# Create directory and file
mkdir -p ~/healthspan_gateway
cd ~/healthspan_gateway

# Download or create the script:
curl -o termux_sms_gateway.py https://raw.githubusercontent.com/.../scripts/termux_sms_gateway.py
# (Or use 'nano termux_sms_gateway.py' and paste the contents from scripts/termux_sms_gateway.py)

# Run the Gateway:
python termux_sms_gateway.py
```

You will see:
```text
============================================================
🚀 HealthSpan Termux Android SMS Gateway Started on Port 8080
🔑 Auth Token: heal****2026
📡 Ready to send SMS via physical SIM card!
============================================================
```

### Find Your Phone's Local IP Address:
In a new Termux session (swipe from left edge ➔ New Session), run:
```bash
ifconfig wlan0
```
Look for `inet 192.168.x.x` (e.g. `192.168.1.15`).

---

## 5. Configure Your Backend Environment

In your `backend/.env` file:

```env
# Set to your phone's IP address on the local network:
TERMUX_GATEWAY_URL=http://192.168.1.15:8080
TERMUX_GATEWAY_TOKEN=healthspan_secret_token_2026
```

*(If testing on an Android emulator or reverse tether via ADB on localhost: `TERMUX_GATEWAY_URL=http://localhost:8080`)*.

---

## 6. How HealthSpan Sends SMS Scenarios

| Scenario | Trigger | Target Recipient |
|---|---|---|
| **A. Medication Reminder** | Scheduled medication time | Elder's registered phone number |
| **B. Missed Check-in Alert** | Breakfast, Lunch, or Dinner not logged past threshold | Caregiver's phone |
| **C. Emergency Alert** | Senior presses **SOS HELP** in app | Caregiver & emergency contacts |
| **D. Daily Health Summary** | Evening health digest trigger | Caregiver's phone |

---

## 7. Testing End-to-End from Admin Portal

1. Log in as Admin (`admin@healthspan.in` / `password123`) at `http://localhost:5173/login`.
2. Go to **Safety Dispatches** tab on the Admin Dashboard.
3. Enter your test mobile number, select an alert type, and click **Dispatch Test SMS**.
4. Check your phone's Termux console: you will see the POST request handled and SMS delivered via your SIM card!
5. In HealthSpan, the dispatch log will display **Submitted ✓** with real carrier radio timestamps.

---

## 8. Common Troubleshooting

1. **"termux-sms-send not found"**:
   Run `pkg install termux-api` in Termux and ensure the Termux:API app is installed.
2. **"Permission denied" / SMS not sent**:
   Go to Android Settings ➔ Apps ➔ Termux:API ➔ Permissions ➔ Grant **SMS** permission.
3. **Connection Timed Out**:
   Ensure both PC and phone are connected to the same Wi-Fi router, and check if Windows Firewall or router client isolation is blocking port 8080.
4. **Phone sleeping kills the server**:
   In Termux, run `termux-wake-lock` to keep the CPU awake while the screen is off.

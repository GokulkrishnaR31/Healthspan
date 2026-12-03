"""
HealthSpan Termux Android SMS Gateway
=====================================
Lightweight HTTP SMS Gateway that runs locally on an Android phone using Termux and Termux:API.
Sends actual SMS messages through the phone's physical SIM card via `termux-sms-send`.

Requirements:
- Android device with Termux & Termux:API app installed
- Termux:API package (`pkg install termux-api python`)
- SMS permissions granted to Termux:API

Run on phone:
    python termux_sms_gateway.py
"""

import os
import re
import sys
import subprocess
from http.server import HTTPServer, BaseHTTPRequestHandler
import json

# Configuration
PORT = int(os.environ.get("GATEWAY_PORT", 8080))
AUTH_TOKEN = os.environ.get("GATEWAY_AUTH_TOKEN", "healthspan_secret_token_2026")
SIM_SLOT = os.environ.get("GATEWAY_SIM_SLOT", None)  # Optional: "0" or "1" for multi-SIM

class SMSGatewayHandler(BaseHTTPRequestHandler):
    def _send_response(self, status_code, data):
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode("utf-8"))

    def do_OPTIONS(self):
        self._send_response(200, {"status": "ok"})

    def do_GET(self):
        if self.path == "/health" or self.path == "/":
            self._send_response(200, {
                "status": "online",
                "service": "HealthSpan Termux SMS Gateway",
                "sim_slot": SIM_SLOT or "default",
                "ready": True
            })
        else:
            self._send_response(404, {"error": "Not Found"})

    def do_POST(self):
        if self.path != "/send-sms":
            self._send_response(404, {"error": "Endpoint Not Found"})
            return

        # 1. Authenticate Request
        auth_header = self.headers.get("Authorization", "")
        token = auth_header.replace("Bearer ", "").strip() if auth_header else ""
        if not token or token != AUTH_TOKEN:
            self._send_response(401, {"error": "Unauthorized: Invalid or missing Gateway token"})
            return

        # 2. Parse JSON Payload
        content_length = int(self.headers.get("Content-Length", 0))
        if content_length == 0:
            self._send_response(400, {"error": "Empty request body"})
            return

        try:
            body = self.rfile.read(content_length).decode("utf-8")
            data = json.loads(body)
        except Exception as e:
            self._send_response(400, {"error": f"Invalid JSON: {str(e)}"})
            return

        phone = str(data.get("phone", "")).strip()
        message = str(data.get("message", "")).strip()
        slot = data.get("sim_slot", SIM_SLOT)

        # 3. Input Validation (Prevent arbitrary command execution)
        if not phone:
            self._send_response(400, {"error": "Recipient phone number is required"})
            return

        # Clean phone number (allow only + and digits)
        clean_phone = re.sub(r"[^\d+]", "", phone)
        if len(clean_phone.replace("+", "")) < 10:
            self._send_response(400, {"error": "Invalid phone number: Must be at least 10 digits"})
            return

        if not message:
            self._send_response(400, {"error": "Message content cannot be empty"})
            return

        if len(message) > 480:
            self._send_response(400, {"error": "Message too long (max 480 characters)"})
            return

        # 4. Execute termux-sms-send safely using subprocess with explicit argument list (NEVER shell=True)
        cmd = ["termux-sms-send", "-n", clean_phone]
        if slot is not None and str(slot).strip() in ["0", "1", "2"]:
            cmd.extend(["-s", str(slot).strip()])
        cmd.append(message)

        print(f"\n[Termux Gateway] 📤 Sending SMS to: {clean_phone} ({len(message)} chars)")

        try:
            process = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=12,
                shell=False
            )

            if process.returncode == 0:
                print(f"[Termux Gateway] ✅ SMS command accepted by Android system")
                self._send_response(200, {
                    "status": "submitted",
                    "delivery_state": "queued_to_sim",
                    "recipient": clean_phone,
                    "length": len(message),
                    "details": "SMS successfully passed to Android SIM card radio"
                })
            else:
                stderr = process.stderr.strip() or "Unknown termux-sms-send error"
                print(f"[Termux Gateway] ❌ Failed: {stderr}")
                self._send_response(500, {
                    "status": "failed",
                    "error": stderr,
                    "hint": "Check Termux:API permissions in Android Settings -> Apps -> Termux:API -> Permissions -> SMS"
                })
        except FileNotFoundError:
            print("[Termux Gateway] ❌ termux-sms-send command not found")
            self._send_response(500, {
                "status": "failed",
                "error": "termux-sms-send not found. Ensure 'pkg install termux-api' and Termux:API APK are installed."
            })
        except subprocess.TimeoutExpired:
            print("[Termux Gateway] ❌ Subprocess timeout")
            self._send_response(504, {
                "status": "failed",
                "error": "Termux:API timed out while dispatching SMS to Android radio"
            })
        except Exception as e:
            print(f"[Termux Gateway] ❌ Unexpected error: {str(e)}")
            self._send_response(500, {
                "status": "failed",
                "error": str(e)
            })

def run():
    server = HTTPServer(("0.0.0.0", PORT), SMSGatewayHandler)
    print("=" * 60)
    print(f"🚀 HealthSpan Termux Android SMS Gateway Started on Port {PORT}")
    print(f"🔑 Auth Token: {AUTH_TOKEN[:4]}****{AUTH_TOKEN[-4:]}")
    print(f"📡 Ready to send SMS via physical SIM card!")
    print("=" * 60)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping Gateway Server...")
        server.server_close()

if __name__ == "__main__":
    run()

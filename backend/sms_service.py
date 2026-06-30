"""
SMS Service for BDMS

Three providers in fallback order:
1. Africa's Talking (primary - set AT_API_KEY, AT_USERNAME)
2. Twilio (set TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM) - free trial available
3. Textbelt (set TEXTBELT_KEY, default "textbelt" - free 1/day historically)
4. Console/sandbox (ultimate fallback)

Twilio free trial: https://www.twilio.com/try-twilio
Africa's Talking: https://africastalking.com/
Textbelt: https://textbelt.com/
"""

import os
import logging
from typing import Optional

import requests

logger = logging.getLogger(__name__)


class SMSService:
    def __init__(self):
        # Africa's Talking
        self.at_api_key = os.getenv("AT_API_KEY")
        self.at_username = os.getenv("AT_USERNAME", "sandbox")
        self.at_sender_id = os.getenv("AT_SENDER_ID")
        self._at_initialized = False
        self._africastalking = None

        # Twilio
        self.twilio_sid = os.getenv("TWILIO_SID")
        self.twilio_token = os.getenv("TWILIO_TOKEN")
        self.twilio_from = os.getenv("TWILIO_FROM")
        self._twilio_initialized = False
        self._twilio_client = None

        # Textbelt
        self.textbelt_key = os.getenv("TEXTBELT_KEY", "textbelt")

        self._init_at()
        self._init_twilio()

    def _init_at(self):
        if self.at_api_key and self.at_username:
            try:
                import africastalking
                africastalking.initialize(self.at_username, self.at_api_key)
                self._africastalking = africastalking.SMS
                self._at_initialized = True
                logger.info("SMS: Africa's Talking initialized")
            except ImportError:
                logger.warning("SMS: africastalking package not installed")
            except Exception as e:
                logger.warning(f"SMS: Africa's Talking init failed: {e}")
        else:
            logger.info("SMS: Africa's Talking not configured (set AT_API_KEY, AT_USERNAME)")

    def _init_twilio(self):
        if self.twilio_sid and self.twilio_token:
            try:
                from twilio.rest import Client
                self._twilio_client = Client(self.twilio_sid, self.twilio_token)
                self._twilio_initialized = True
                logger.info("SMS: Twilio initialized")
            except ImportError:
                logger.warning("SMS: twilio package not installed (pip install twilio)")
            except Exception as e:
                logger.warning(f"SMS: Twilio init failed: {e}")
        else:
            logger.info("SMS: Twilio not configured (set TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM)")

    def send_sms(self, to: str, message: str) -> dict:
        # 1. Try Africa's Talking
        if self._at_initialized and self._africastalking:
            try:
                kwargs = {"to": [to], "message": message}
                if self.at_sender_id:
                    kwargs["sender_id"] = self.at_sender_id
                response = self._africastalking.send(**kwargs)
                logger.info(f"SMS sent via Africa's Talking to {to}")
                return {"status": "sent", "provider": "africastalking", "response": str(response)}
            except Exception as e:
                logger.error(f"Africa's Talking failed: {e}")

        # 2. Try Twilio
        if self._twilio_initialized and self._twilio_client:
            try:
                resp = self._twilio_client.messages.create(
                    body=message,
                    from_=self.twilio_from,
                    to=to,
                )
                logger.info(f"SMS sent via Twilio to {to}: {resp.sid}")
                return {"status": "sent", "provider": "twilio", "response": resp.sid}
            except Exception as e:
                logger.error(f"Twilio failed: {e}")

        # 3. Try Textbelt
        try:
            resp = requests.post(
                "https://textbelt.com/text",
                data={"phone": to, "message": message, "key": self.textbelt_key},
                timeout=10,
            )
            data = resp.json()
            if data.get("success"):
                logger.info(f"SMS sent via Textbelt to {to}")
                return {"status": "sent", "provider": "textbelt", "response": str(data)}
            else:
                logger.warning(f"Textbelt failed: {data.get('error')}")
        except Exception as e:
            logger.error(f"Textbelt error: {e}")

        # 4. Fallback: log to console (sandbox)
        logger.info(f"[SANDBOX] SMS to {to}: {message[:80]}...")
        return {
            "status": "logged",
            "provider": "sandbox",
            "to": to,
            "message_preview": message[:80],
            "note": "No SMS provider configured. Set Textbelt (free), Twilio (free trial), or Africa's Talking.",
        }

    def send_bulk_sms(self, recipients: list[str], message: str) -> list[dict]:
        return [self.send_sms(to, message) for to in recipients]


# Singleton instance
sms_service = SMSService()

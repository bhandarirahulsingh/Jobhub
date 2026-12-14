"""Send registration messages using HTTPS on Render."""
import os
import requests

def deliver(address, subject, text):
    key = os.getenv("BREVO_API_KEY")
    sender = os.getenv("SENDER_EMAIL")
    if not key or not sender:
        return False
    try:
        result = requests.post("https://api.brevo.com/v3/smtp/email",
            headers={"api-key": key}, timeout=8,
            json={"sender":{"email":sender,"name":"JobHub"},
                  "to":[{"email":address}], "subject":subject, "textContent":text})
        return result.status_code == 201
    except requests.RequestException:
        return False

def send_otp_email(to_email, user_name, otp):
    return deliver(to_email, "JobHub verification code",
                   f"Your JobHub code is {otp}. It expires in 5 minutes.")

def send_2fa_enabled_email(to_email, user_name):
    return deliver(to_email, "JobHub account", "Two-factor authentication enabled.")

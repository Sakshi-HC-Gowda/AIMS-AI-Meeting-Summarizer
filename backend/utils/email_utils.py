import os
import smtplib
from email.message import EmailMessage
from typing import List, Optional


class EmailConfigError(Exception):
    """Raised when SMTP configuration is missing or invalid."""


def _get_env(name: str, fallback: Optional[str] = None) -> Optional[str]:
    value = os.getenv(name)
    if value is not None:
        return value
    return fallback


def load_smtp_settings() -> dict:
    """
    Load SMTP configuration from environment variables.

    Environment variables:
      - SMTP_HOST (required)
      - SMTP_PORT (default 587)
      - SMTP_USER (required for authenticated servers)
      - SMTP_PASS (required for authenticated servers)
      - SMTP_SENDER or EMAIL_FROM (fallback)
      - SMTP_USE_TLS (default True)
    """
    host = _get_env("SMTP_HOST")
    port_str = _get_env("SMTP_PORT", "587")
    port = int(port_str) if port_str else 587

    user = _get_env("SMTP_USER")
    password = _get_env("SMTP_PASS")
    sender = _get_env("SMTP_SENDER") or _get_env("EMAIL_FROM") or user

    use_tls_str = _get_env("SMTP_USE_TLS", "true")
    use_tls = (use_tls_str.lower() != "false") if use_tls_str else True

    if not host or not sender:
        raise EmailConfigError("SMTP_HOST and SMTP_SENDER (or SMTP_USER) must be set in environment variables.")
    if user and not password:
        raise EmailConfigError("Password must be set when email/user is provided.")

    return {
        "host": host,
        "port": port,
        "user": user,
        "password": password,
        "sender": sender,
        "use_tls": use_tls,
    }


def send_summary_email(subject: str, body: str, recipients: List[str], pdf_buffer=None, docx_buffer=None) -> None:
    """
    Send meeting summary email with optional PDF and DOCX attachments.
    """
    if not recipients:
        raise ValueError("At least one recipient email is required.")

    settings = load_smtp_settings()
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = settings["sender"]
    msg["To"] = ", ".join(recipients)
    msg.set_content(body or "")

    # 🔥 Attach PDF
    if pdf_buffer:
        msg.add_attachment(
            pdf_buffer.getvalue(),
            maintype="application",
            subtype="pdf",
            filename="Meeting_Minutes.pdf"
        )

    # 🔥 Attach DOCX
    if docx_buffer:
        msg.add_attachment(
            docx_buffer.getvalue(),
            maintype="application",
            subtype="vnd.openxmlformats-officedocument.wordprocessingml.document",
            filename="Meeting_Minutes.docx"
        )

    with smtplib.SMTP(settings["host"], settings["port"]) as server:
        if settings["use_tls"]:
            server.starttls()
        if settings["user"]:
            server.login(settings["user"], settings["password"])
        server.send_message(msg)



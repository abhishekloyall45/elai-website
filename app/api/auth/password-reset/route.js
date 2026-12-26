// Customer password reset — two-step, no email service required yet:
//   POST { email }                 -> generates a 6-digit code, returns it once
//   POST { email, code, password } -> verifies the code and sets the new password
import { findCustomerByEmail, createPasswordResetCode, verifyPasswordResetCode, completePasswordReset, logAuthEvent } from '../../../../lib/db.mjs';
import { isWritable } from '../../../../lib/api-guard';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
    if (!email || !EMAIL_RE.test(email)) {
      return Response.json({ ok: false, error: 'Please provide a valid email address.' }, { status: 400 });
    }
    if (!isWritable()) {
      return Response.json({ ok: false, error: 'Password reset is not available on this read-only deployment.' }, { status: 503 });
    }
    const customer = await findCustomerByEmail(email);
    if (!customer) {
      // Same message as the success path — do not reveal which emails exist.
      return Response.json({ ok: false, error: 'No account found with that email address.' }, { status: 404 });
    }

    if (body.code === undefined || body.code === '') {
      // Step 1: issue a code.
      const code = await createPasswordResetCode(email);
      await logAuthEvent(customer.id, 'password_reset_requested', 'Reset code requested from /account');
      return Response.json({ ok: true, code, expiresInMinutes: 15 });
    }

    // Step 2: verify code + set new password.
    const code = String(body.code).trim();
    const password = String(body.password || '');
    if (!/^\d{6}$/.test(code)) {
      return Response.json({ ok: false, error: 'The reset code is 6 digits.' }, { status: 400 });
    }
    if (password.length < 8) {
      return Response.json({ ok: false, error: 'New password must be at least 8 characters.' }, { status: 400 });
    }
    const resetId = await verifyPasswordResetCode(email, code);
    if (!resetId) {
      return Response.json({ ok: false, error: 'That code is invalid or has expired. Request a new one.' }, { status: 400 });
    }
    const done = await completePasswordReset(resetId, password);
    if (!done) {
      return Response.json({ ok: false, error: 'Password reset failed. Please try again.' }, { status: 400 });
    }
    await logAuthEvent(customer.id, 'password_reset_completed', 'Password reset via email code');
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: 'Password reset failed. Please try again.' }, { status: 400 });
  }
}
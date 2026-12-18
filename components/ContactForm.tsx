'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Loader2, Send } from 'lucide-react';
import { EMAIL_PATTERN, friendlyAuthError } from '@/lib/auth-client';
import { getSupabase, supabaseConfigured } from '@/lib/supabase';

type Status = 'idle' | 'sending' | 'success' | 'error';

export default function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || '').trim(),
      email: String(data.get('email') || '').trim(),
      subject: String(data.get('subject') || '').trim(),
      message: String(data.get('message') || '').trim(),
    };
    if (!payload.name || !payload.email || !payload.subject || !payload.message) {
      setStatus('error');
      setError('Please fill in every field.');
      return;
    }
    if (!EMAIL_PATTERN.test(payload.email)) {
      setStatus('error');
      setError('Enter a valid email address.');
      return;
    }
    if (!supabaseConfigured) {
      setStatus('error');
      setError('The contact form is not configured on this site yet. Please email support@hexaclouds.fun directly.');
      return;
    }
    setStatus('sending');
    setError('');
    setMessage('');
    try {
      const { error: insertError } = await getSupabase().from('contact_messages').insert({
        name: payload.name.slice(0, 120),
        email: payload.email.slice(0, 160),
        subject: payload.subject.slice(0, 180),
        message: payload.message.slice(0, 5000),
      });
      if (insertError) {
        setStatus('error');
        setError(friendlyAuthError(insertError, 'Failed to send message. Please email support@hexaclouds.fun directly.'));
        return;
      }
      setStatus('success');
      setMessage('Message received. The HexaClouds team will reply soon.');
      form.reset();
    } catch (err) {
      setStatus('error');
      setError(friendlyAuthError(err, 'Network error while sending. Please email support@hexaclouds.fun or open a support ticket.'));
    }
  };

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <div className="contact-row">
        <div className="field">
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="Aarav Mehta" required maxLength={120} />
        </div>
        <div className="field">
          <label htmlFor="contact-email">Email address</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={160} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="contact-subject">Subject</label>
        <input id="contact-subject" name="subject" type="text" placeholder="Custom hardware, migration or billing" required maxLength={180} />
      </div>
      <div className="field">
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" rows={6} placeholder="Tell us what you need. Include your plan or server details if you already have one." required maxLength={5000} />
      </div>

      <div className="contact-submit-row">
        <button type="submit" className="btn btn-primary contact-submit" disabled={status === 'sending'}>
          <span className="btn-label">
            {status === 'sending' ? (
              <>
                <Loader2 size={16} className="spin" aria-hidden="true" /> Sending inquiry…
              </>
            ) : (
              <>
                Send inquiry <Send size={15} aria-hidden="true" />
              </>
            )}
          </span>
        </button>
        <p className="contact-form-note">
          Your message is saved for the HexaClouds team. For urgent help, join the official Discord. Average response: under 15 minutes.
        </p>
      </div>

      <div className="contact-live" aria-live="polite">
        {status === 'success' && (
          <p className="form-alert is-success">
            <CheckCircle2 size={16} aria-hidden="true" /> {message}
          </p>
        )}
        {status === 'error' && (
          <p className="form-alert is-error">
            {error}{' '}
            <a href="mailto:support@hexaclouds.fun">
              Email support <ArrowRight size={13} aria-hidden="true" />
            </a>
          </p>
        )}
      </div>
    </form>
  );
}

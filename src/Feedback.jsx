import { useState } from 'react'

// The id of the form at formspree.io that passes the messages on by email (the end of its address,
// https://formspree.io/f/<id>), from .env.local here and a repository secret in deploy.yml: kept out of
// the code, though the built page has to contain it. Without it, the published site has no feedback button.
const FORM_ID = process.env.NEXT_PUBLIC_FEEDBACK_FORM || ''
export const HAS_FEEDBACK = !!FORM_ID || process.env.NODE_ENV === 'development'

const KINDS = ['Suggestion', 'Mistake on the map', 'Something broken', 'Other']
const MAX_LENGTH = 3000

// What was typed, kept if the window is closed before it was sent.
let draft = { kind: KINDS[0], message: '', email: '' }

// The form in the feedback window (App.jsx puts the window around it).
export default function FeedbackForm({ onClose }) {
  const [form, setForm] = useState(draft)
  const [state, setState] = useState('writing') // writing | sending | sent | failed
  const set = (key) => (e) => {
    draft = { ...form, [key]: e.target.value }
    setForm(draft)
  }

  async function send(e) {
    e.preventDefault()
    const message = form.message.trim()
    if (!message || state === 'sending') return
    setState('sending')
    try {
      if (!FORM_ID) throw new Error('NEXT_PUBLIC_FEEDBACK_FORM is not set (.env.local)')
      const res = await fetch(`https://formspree.io/f/${FORM_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `HistoriaGuesser: ${form.kind}`,
          kind: form.kind,
          message,
          ...(form.email.trim() && { email: form.email.trim() }), // Formspree makes it the reply address
          _gotcha: e.target.elements._gotcha.value, // filled in only by bots, which Formspree then drops
        }),
        signal: AbortSignal.timeout(15000),
      })
      if (!res.ok) throw new Error(`Feedback not sent: ${res.status}`)
      draft = { ...draft, message: '' }
      setState('sent')
    } catch (err) {
      console.warn(err)
      setState('failed')
    }
  }

  if (state === 'sent') {
    return (
      <div role="status">
        <p className="eyebrow">Sent</p>
        <h2 className="modal-title">Thank you!</h2>
        <p className="feedback-intro">Your message is on its way.</p>
        <div className="btn-row end"><button type="button" className="btn primary" onClick={onClose} autoFocus>Close</button></div>
      </div>
    )
  }
  return (
    <form onSubmit={send}>
      <p className="eyebrow">Feedback</p>
      <h2 className="modal-title">What would make it better?</h2>
      <p className="feedback-intro">An idea, a border that looks wrong, something that doesn't work: anything helps.</p>
      <fieldset className="feedback-kinds">
        <legend className="sr-only">What it is about</legend>
        {KINDS.map((kind) => (
          <label key={kind}><input type="radio" name="kind" value={kind} checked={form.kind === kind} onChange={set('kind')} /><span>{kind}</span></label>
        ))}
      </fieldset>
      <label className="field">
        <span>Your message</span>
        <textarea name="message" rows={5} required maxLength={MAX_LENGTH} value={form.message} onChange={set('message')} placeholder={form.kind === 'Mistake on the map' ? 'Which place and year, and what should it show?' : ''} autoFocus />
      </label>
      <label className="field">
        <span>Your email <i>(optional, only if you want a reply)</i></span>
        <input type="email" name="email" autoComplete="email" value={form.email} onChange={set('email')} />
      </label>
      <input type="text" name="_gotcha" className="feedback-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="btn-row end">
        {state === 'failed' && <p className="feedback-error" role="alert">That didn't go through. Your message is still here, so please try again.</p>}
        <button type="submit" className="btn primary" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send'}</button>
      </div>
    </form>
  )
}

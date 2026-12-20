import { Resend } from 'resend'

export async function sendEnquiry(form, config, fingerprint) {
  const resend = new Resend(config.RESEND_API_KEY)
  // Keep the payload and idempotency key stable if a network failure prompts
  // the visitor to retry the same message on the same UTC date.
  const date = new Date().toISOString().slice(0, 10)
  const { data, error } = await resend.emails.send({
    from: config.CONTACT_FROM_EMAIL,
    to: [config.CONTACT_TO_EMAIL],
    replyTo: form.email,
    subject: `New Portfolio Enquiry — ${form.subject}`,
    text: [
      `Visitor name: ${form.name}`,
      `Visitor email: ${form.email}`,
      `Enquiry type: ${form.enquiryType}`,
      `Subject: ${form.subject}`,
      `Submission date: ${date} (UTC)`,
      '',
      'Message:',
      form.message,
    ].join('\n'),
  }, {
    idempotencyKey: `portfolio/${date}/${fingerprint}`,
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
    redirect: 'error',
  })
  return !error && typeof data?.id === 'string' && data.id.trim().length > 0
}

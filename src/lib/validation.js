import { z } from 'zod'
import { contactLimits, enquiryTypes } from './contact-fields.js'

const singleLine = z.string()
  .regex(/^[^\p{Cc}\p{Cs}\p{Zl}\p{Zp}]*$/u, 'Use a single line of text.')
  .trim()
const address = singleLine.max(contactLimits.email.max).pipe(z.email('Enter a valid email address.'))

function textField(schema, { min, max }) {
  return schema.min(min, `Use at least ${min} characters.`).max(max, `Use at most ${max} characters.`)
}

export const contactSchema = z.strictObject({
  name: textField(singleLine, contactLimits.name),
  email: address,
  subject: textField(singleLine, contactLimits.subject),
  enquiryType: z.enum(enquiryTypes, 'Choose an enquiry type.'),
  message: textField(z.string().trim(), contactLimits.message)
    .refine((value) => !/[\p{Cc}\p{Cs}]/u.test(value.replace(/[\t\r\n]/g, '')), 'Use plain text.')
    .transform((value) => value.replace(/\r\n?/g, '\n')),
  website: z.literal('').optional(),
})

// Read credentials at request time so that builds work without production secrets.
const configSchema = z.object({
  RESEND_API_KEY: z.string().trim().min(1),
  CONTACT_FROM_EMAIL: address,
  CONTACT_TO_EMAIL: address,
  UPSTASH_REDIS_REST_URL: z.string().trim().regex(/^https:\/\/[a-z0-9.-]+\.upstash\.io\/?$/i),
  UPSTASH_REDIS_REST_TOKEN: z.string().trim().min(1),
})

export function contactConfig() {
  return configSchema.safeParse(process.env).data
}

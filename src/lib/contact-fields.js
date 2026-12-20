// Shared by the form and the server. Keep the Zod validator out of the client bundle.
export const enquiryTypes = [
  'General Enquiry',
  'Internship Opportunity',
  'Job Opportunity',
  'Project Collaboration',
  'Freelance Work',
  'Other',
]

export const contactLimits = {
  name: { min: 2, max: 80 },
  email: { max: 254 },
  subject: { min: 3, max: 150 },
  message: { min: 10, max: 4000 },
}

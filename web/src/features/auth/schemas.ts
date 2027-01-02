import { z } from 'zod'

const emailField = z
  .string()
  .trim()
  .min(1, 'Enter your email.')
  .max(255, 'Use 255 characters or fewer.')
  .refine((value) => z.email().safeParse(value).success, 'Enter a valid email address.')

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password.'),
})

export type LoginValues = z.infer<typeof loginSchema>

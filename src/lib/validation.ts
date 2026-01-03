import { z } from 'zod';

// Common validation schemas
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Email is invalid');

export const passwordSchema = z
  .string()
  .min(6, 'Password must be at least 6 characters')
  .max(20, 'Password must be at most 20 characters');

export const phoneSchema = z
  .string()
  .min(10, 'Phone number must be at least 10 digits')
  .max(11, 'Phone number must be at most 11 digits')
  .regex(/^[0-9]+$/, 'Phone number must only contain numbers');

// User validation schemas
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email or username is required')
    .refine(
      (val) => {
        // Accept email format or username (alphanumeric with underscores, dots, hyphens)
        const isEmail = z.string().email().safeParse(val).success;
        const isUsername = /^[a-zA-Z0-9._-]+$/.test(val);
        return isEmail || isUsername;
      },
      {
        message: 'Please enter a valid email or username',
      }
    ),
  password: passwordSchema,
});

export const registerSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    fullName: z.string().min(1, 'Full name is required'),
    phone: phoneSchema.optional(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Confirm password does not match',
    path: ['confirmPassword'],
  });

// Course validation schemas
export const courseSchema = z.object({
  title: z.string().min(1, 'Course title is required'),
  description: z.string().min(1, 'Description is required'),
  category: z.string().min(1, 'Category is required'),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  price: z.number().min(0, 'Price must be greater than 0'),
});

// Assignment validation schemas
export const assignmentSchema = z.object({
  title: z.string().min(1, 'Assignment title is required'),
  description: z.string().min(1, 'Description is required'),
  dueDate: z.date().min(new Date(), 'Due date must be in the future'),
  maxScore: z.number().min(1, 'Max score must be greater than 0'),
});

// File upload validation
export const fileSchema = z.object({
  file: z
    .instanceof(File)
    .refine(file => file.size <= 5 * 1024 * 1024, 'File must be less than 5MB')
    .refine(
      file =>
        ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'].includes(
          file.type
        ),
      'Only JPG, PNG, GIF, and PDF files are allowed'
    ),
});

// Export types
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type CourseFormData = z.infer<typeof courseSchema>;
export type AssignmentFormData = z.infer<typeof assignmentSchema>;
export type FileFormData = z.infer<typeof fileSchema>;

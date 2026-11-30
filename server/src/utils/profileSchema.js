// The profile fields a member fills in herself: at registration (only the
// essentials are required there) and later on her "My profile" page.
import { z } from 'zod';
import { PROFESSION_CATEGORIES, SCHOOL_ROLES, FIRST_BATCH_YEAR } from './options.js';

const thisYear = new Date().getFullYear();
export const text = (max) => z.string().trim().max(max).optional().default('');
const blankToUndefined = (v) => (v === '' || v == null ? undefined : v);

export const yearSchema = z.coerce
  .number({ invalid_type_error: 'Enter a year like 2004' })
  .int()
  .min(FIRST_BATCH_YEAR, `Enter a year from ${FIRST_BATCH_YEAR}`)
  .max(thisYear + 1, 'That year is in the future');
export const optionalYear = z.preprocess(blankToUndefined, yearSchema.optional());

export const phoneSchema = z.string().trim().regex(/^\+?[0-9 ()-]{9,20}$/, 'Enter a valid phone number');
export const fullNameSchema = z.string().trim().min(2, 'Enter your full name').max(120);

export const professionSchema = z
  .object({
    category: z.preprocess(
      blankToUndefined,
      z.enum(PROFESSION_CATEGORIES, { errorMap: () => ({ message: 'Choose the field you work in' }) }).optional()
    ),
    title: text(120),
    workplace: text(160),
    showToMembers: z.boolean().optional().default(false),
  })
  .optional()
  .default({});

// Everything optional except what the caller adds as required.
export const optionalProfileFields = {
  nameAtSchool: text(120),
  currentCity: text(100),
  address: text(300),
  profession: professionSchema,
  yearJoined: optionalYear,
  lastClass: text(40),
  house: text(60),
  admissionNo: text(40),
  schoolRoles: z.array(z.enum(SCHOOL_ROLES)).optional().default([]),
  sports: text(200),
  otherAchievements: text(300),
};

// PUT /api/members/me. Email, branch and batch are not here: they are in her
// member number and login, so the committee changes them.
export const profileUpdateSchema = z.object({
  fullName: fullNameSchema,
  phone: phoneSchema,
  ...optionalProfileFields,
});

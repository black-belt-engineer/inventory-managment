import { z } from 'zod';

export const loginResponseSchema = z.object({
  access_token: z.string(),
  user: z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    role: z.enum(['ADMIN', 'EMPLOYEE']),
    employeeId: z.string().uuid().nullable().optional().default(null),
  }),
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const assetStatusSchema = z.enum([
  'REGISTERED',
  'ASSIGNED',
  'IN_REPAIR',
  'LOST',
  'WRITTEN_OFF',
]);
export const ownerTypeSchema = z.enum(['EMPLOYEE', 'DEPARTMENT', 'BRANCH']);

export const assetSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  type: z.string(),
  category: z.string(),
  serialNumber: z.string(),
  currentStatus: assetStatusSchema,
  ownerType: ownerTypeSchema.nullable(),
  ownerId: z.string().uuid().nullable(),
  registrationDate: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Asset = z.infer<typeof assetSchema>;

export const employeeListItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().nullable(),
});
export type EmployeeListItem = z.infer<typeof employeeListItemSchema>;

export const assetLogSchema = z.object({
  id: z.string().uuid(),
  assetId: z.string().uuid(),
  action: z.string(),
  oldValue: z.string().nullable(),
  newValue: z.string().nullable(),
  description: z.string().nullable().optional(),
  changedByUserId: z.string().uuid(),
  timestamp: z.string(),
});
export type AssetLog = z.infer<typeof assetLogSchema>;

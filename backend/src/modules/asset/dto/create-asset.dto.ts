import { z } from 'zod';

export const createAssetSchema = z.object({
  name: z.string().min(1),
  type: z.string().min(1),
  category: z.string().min(1),
  serialNumber: z.string().min(1),
});

export type CreateAssetDto = z.infer<typeof createAssetSchema>;

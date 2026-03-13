import { z } from 'zod';
import { AssetStatus, OwnerType } from '../entities/asset.entity';

export const updateStatusSchema = z
  .object({
    status: z.nativeEnum(AssetStatus),
    ownerType: z.nativeEnum(OwnerType).optional(),
    ownerId: z.string().uuid().optional(),
  })
  .refine(
    (data) => {
      if (data.status === AssetStatus.ASSIGNED) {
        return (
          data.ownerType != null &&
          data.ownerId != null &&
          data.ownerId.trim() !== ''
        );
      }
      return true;
    },
    { message: 'ownerType and ownerId are required when status is ASSIGNED' },
  );

export type UpdateStatusDto = z.infer<typeof updateStatusSchema>;

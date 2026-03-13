import { AssetStatus, OwnerType } from '../entities/asset.entity';

const TERMINAL_STATUSES: AssetStatus[] = [AssetStatus.LOST, AssetStatus.WRITTEN_OFF];

export { AssetStatus, OwnerType };

export interface AssignmentPayload {
  ownerType?: OwnerType;
  ownerId?: string;
}

/**
 * Validates whether a status transition is allowed.
 * - REGISTERED -> ASSIGNED (requires ownerType + ownerId)
 * - ASSIGNED -> IN_REPAIR | LOST | WRITTEN_OFF
 * - IN_REPAIR -> REGISTERED | LOST | WRITTEN_OFF
 * - LOST, WRITTEN_OFF are terminal (no transitions out without override)
 */
export function canTransition(
  from: AssetStatus,
  to: AssetStatus,
  payload: AssignmentPayload = {},
): boolean {
  if (from === to) return false;

  if (TERMINAL_STATUSES.includes(from)) return false;

  switch (from) {
    case AssetStatus.REGISTERED:
      if (to !== AssetStatus.ASSIGNED) return false;
      return (
        payload.ownerType != null &&
        payload.ownerId != null &&
        payload.ownerId.trim() !== ''
      );

    case AssetStatus.ASSIGNED:
      return [
        AssetStatus.IN_REPAIR,
        AssetStatus.LOST,
        AssetStatus.WRITTEN_OFF,
      ].includes(to);

    case AssetStatus.IN_REPAIR:
      if (to === AssetStatus.REGISTERED) return true;
      if (to === AssetStatus.LOST || to === AssetStatus.WRITTEN_OFF) return true;
      if (to === AssetStatus.ASSIGNED) {
        return (
          payload.ownerType != null &&
          payload.ownerId != null &&
          payload.ownerId.trim() !== ''
        );
      }
      return false;

    default:
      return false;
  }
}

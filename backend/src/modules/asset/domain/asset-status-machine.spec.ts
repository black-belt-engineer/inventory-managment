import {
  canTransition,
  AssetStatus,
  OwnerType,
} from './asset-status-machine';

describe('AssetStatusMachine', () => {
  describe('REGISTERED', () => {
    it('allows REGISTERED -> ASSIGNED when ownerType and ownerId are provided', () => {
      expect(
        canTransition(AssetStatus.REGISTERED, AssetStatus.ASSIGNED, {
          ownerType: OwnerType.EMPLOYEE,
          ownerId: 'uuid-1',
        }),
      ).toBe(true);
    });

    it('rejects REGISTERED -> ASSIGNED without ownerType', () => {
      expect(
        canTransition(AssetStatus.REGISTERED, AssetStatus.ASSIGNED, {
          ownerId: 'uuid-1',
        }),
      ).toBe(false);
    });

    it('rejects REGISTERED -> ASSIGNED without ownerId', () => {
      expect(
        canTransition(AssetStatus.REGISTERED, AssetStatus.ASSIGNED, {
          ownerType: OwnerType.EMPLOYEE,
        }),
      ).toBe(false);
    });

    it('rejects REGISTERED -> IN_REPAIR', () => {
      expect(canTransition(AssetStatus.REGISTERED, AssetStatus.IN_REPAIR, {})).toBe(false);
    });

    it('rejects REGISTERED -> LOST', () => {
      expect(canTransition(AssetStatus.REGISTERED, AssetStatus.LOST, {})).toBe(false);
    });

    it('rejects REGISTERED -> WRITTEN_OFF', () => {
      expect(canTransition(AssetStatus.REGISTERED, AssetStatus.WRITTEN_OFF, {})).toBe(false);
    });
  });

  describe('ASSIGNED', () => {
    it('allows ASSIGNED -> IN_REPAIR', () => {
      expect(canTransition(AssetStatus.ASSIGNED, AssetStatus.IN_REPAIR, {})).toBe(true);
    });

    it('allows ASSIGNED -> LOST', () => {
      expect(canTransition(AssetStatus.ASSIGNED, AssetStatus.LOST, {})).toBe(true);
    });

    it('allows ASSIGNED -> WRITTEN_OFF', () => {
      expect(canTransition(AssetStatus.ASSIGNED, AssetStatus.WRITTEN_OFF, {})).toBe(true);
    });

    it('rejects ASSIGNED -> REGISTERED', () => {
      expect(canTransition(AssetStatus.ASSIGNED, AssetStatus.REGISTERED, {})).toBe(false);
    });

    it('rejects ASSIGNED -> ASSIGNED (same status)', () => {
      expect(
        canTransition(AssetStatus.ASSIGNED, AssetStatus.ASSIGNED, {
          ownerType: OwnerType.EMPLOYEE,
          ownerId: 'uuid-1',
        }),
      ).toBe(false);
    });
  });

  describe('IN_REPAIR', () => {
    it('allows IN_REPAIR -> REGISTERED', () => {
      expect(canTransition(AssetStatus.IN_REPAIR, AssetStatus.REGISTERED, {})).toBe(true);
    });

    it('allows IN_REPAIR -> LOST', () => {
      expect(canTransition(AssetStatus.IN_REPAIR, AssetStatus.LOST, {})).toBe(true);
    });

    it('allows IN_REPAIR -> WRITTEN_OFF', () => {
      expect(canTransition(AssetStatus.IN_REPAIR, AssetStatus.WRITTEN_OFF, {})).toBe(true);
    });

    it('rejects IN_REPAIR -> ASSIGNED without owner', () => {
      expect(canTransition(AssetStatus.IN_REPAIR, AssetStatus.ASSIGNED, {})).toBe(false);
    });

    it('allows IN_REPAIR -> ASSIGNED with ownerType and ownerId', () => {
      expect(
        canTransition(AssetStatus.IN_REPAIR, AssetStatus.ASSIGNED, {
          ownerType: OwnerType.EMPLOYEE,
          ownerId: 'uuid-1',
        }),
      ).toBe(true);
    });
  });

  describe('Terminal: LOST and WRITTEN_OFF', () => {
    it('rejects LOST -> REGISTERED', () => {
      expect(canTransition(AssetStatus.LOST, AssetStatus.REGISTERED, {})).toBe(false);
    });

    it('rejects LOST -> ASSIGNED', () => {
      expect(
        canTransition(AssetStatus.LOST, AssetStatus.ASSIGNED, {
          ownerType: OwnerType.EMPLOYEE,
          ownerId: 'uuid-1',
        }),
      ).toBe(false);
    });

    it('rejects LOST -> IN_REPAIR', () => {
      expect(canTransition(AssetStatus.LOST, AssetStatus.IN_REPAIR, {})).toBe(false);
    });

    it('rejects WRITTEN_OFF -> REGISTERED', () => {
      expect(canTransition(AssetStatus.WRITTEN_OFF, AssetStatus.REGISTERED, {})).toBe(false);
    });

    it('rejects WRITTEN_OFF -> ASSIGNED', () => {
      expect(
        canTransition(AssetStatus.WRITTEN_OFF, AssetStatus.ASSIGNED, {
          ownerType: OwnerType.EMPLOYEE,
          ownerId: 'uuid-1',
        }),
      ).toBe(false);
    });

    it('rejects WRITTEN_OFF -> IN_REPAIR', () => {
      expect(canTransition(AssetStatus.WRITTEN_OFF, AssetStatus.IN_REPAIR, {})).toBe(false);
    });
  });
});

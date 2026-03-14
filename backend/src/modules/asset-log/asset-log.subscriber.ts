import {
  EntitySubscriberInterface,
  EventSubscriber,
  UpdateEvent,
  InsertEvent,
  DataSource,
} from 'typeorm';
import { Asset } from '../asset/entities/asset.entity';
import { AssetLog } from './entities/asset-log.entity';
import { getAuditUserId, getStatusChangeDescription } from '../../common/audit-context';

@EventSubscriber()
export class AssetLogSubscriber implements EntitySubscriberInterface<Asset> {
  constructor(_dataSource: DataSource) {
    // Registered via TypeOrmModule.forRootAsync({ subscribers: [AssetLogSubscriber] })
  }

  listenTo() {
    return Asset;
  }

  async afterInsert(event: InsertEvent<Asset>): Promise<void> {
    const userId = getAuditUserId();
    if (!userId || !event.entity) return;
    const repo = event.manager.getRepository(AssetLog);
    const asset = event.entity as Asset;
    await repo.insert({
      assetId: asset.id,
      action: 'CREATE',
      oldValue: null,
      newValue: JSON.stringify({
        status: asset.currentStatus,
        name: asset.name,
        serialNumber: asset.serialNumber,
      }),
      changedByUserId: userId,
    });
  }

  async afterUpdate(event: UpdateEvent<Asset>): Promise<void> {
    const userId = getAuditUserId();
    if (!userId) return;
    const repo = event.manager.getRepository(AssetLog);
    const dbEntity = event.databaseEntity as Asset;
    const entity = event.entity as Partial<Asset>;
    if (!dbEntity?.id) return;

    const action =
      entity.currentStatus !== undefined && entity.currentStatus !== dbEntity.currentStatus
        ? 'STATUS_CHANGE'
        : 'UPDATE';
    const oldValue =
      entity.currentStatus !== undefined
        ? JSON.stringify({
            status: dbEntity.currentStatus,
            ownerType: dbEntity.ownerType,
            ownerId: dbEntity.ownerId,
          })
        : null;
    const newValue =
      entity.currentStatus !== undefined ||
      entity.ownerType !== undefined ||
      entity.ownerId !== undefined
        ? JSON.stringify({
            status: (entity.currentStatus ?? dbEntity.currentStatus) as string,
            ownerType: entity.ownerType ?? dbEntity.ownerType,
            ownerId: entity.ownerId ?? dbEntity.ownerId,
          })
        : null;

    const description =
      action === 'STATUS_CHANGE' ? getStatusChangeDescription() : null;
    await repo.insert({
      assetId: dbEntity.id,
      action,
      oldValue,
      newValue,
      description,
      changedByUserId: userId,
    });
  }
}

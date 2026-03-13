import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { AssetLog } from '../../asset-log/entities/asset-log.entity';

export enum AssetStatus {
  REGISTERED = 'REGISTERED',
  ASSIGNED = 'ASSIGNED',
  IN_REPAIR = 'IN_REPAIR',
  LOST = 'LOST',
  WRITTEN_OFF = 'WRITTEN_OFF',
}

export enum OwnerType {
  EMPLOYEE = 'EMPLOYEE',
  DEPARTMENT = 'DEPARTMENT',
  BRANCH = 'BRANCH',
}

@Entity('assets')
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  type: string;

  @Column()
  category: string;

  @Column({ name: 'serial_number', unique: true })
  serialNumber: string;

  @Column({
    name: 'current_status',
    type: 'enum',
    enum: AssetStatus,
    default: AssetStatus.REGISTERED,
  })
  currentStatus: AssetStatus;

  @Column({
    name: 'owner_type',
    type: 'enum',
    enum: OwnerType,
    nullable: true,
  })
  ownerType: OwnerType | null;

  @Column({ name: 'owner_id', type: 'uuid', nullable: true })
  ownerId: string | null;

  @Column({ name: 'registration_date', type: 'date' })
  registrationDate: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => AssetLog, (log) => log.asset)
  logs: AssetLog[];
}

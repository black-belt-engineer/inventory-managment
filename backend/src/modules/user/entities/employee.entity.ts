import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import { Department } from './department.entity';
import { Branch } from './branch.entity';
import { User } from './user.entity';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('uuid')
  department_id: string;

  @Column('uuid')
  branch_id: string;

  @Column({ type: 'uuid', nullable: true })
  user_id: string | null;

  @ManyToOne(() => Department, (department) => department.employees, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'department_id' })
  department: Department;

  @ManyToOne(() => Branch, (branch) => branch.employees, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'branch_id' })
  branch: Branch;

  @OneToOne(() => User, (user) => user.employee, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User | null;
}

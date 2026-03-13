import 'dotenv/config';
import { DataSource } from 'typeorm';
import { join } from 'path';
import * as bcrypt from 'bcrypt';
import { Department } from '../src/modules/user/entities/department.entity';
import { Branch } from '../src/modules/user/entities/branch.entity';
import { Employee } from '../src/modules/user/entities/employee.entity';
import { User } from '../src/modules/user/entities/user.entity';
import { UserRole } from '../src/modules/user/entities/user.entity';

const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [join(__dirname, '../src/**/*.entity{.ts,.js}')],
  synchronize: false,
});

async function run() {
  await dataSource.initialize();
  const deptRepo = dataSource.getRepository(Department);
  const branchRepo = dataSource.getRepository(Branch);
  const employeeRepo = dataSource.getRepository(Employee);
  const userRepo = dataSource.getRepository(User);

  let dept = await deptRepo.findOne({ where: { name: 'IT' } });
  if (!dept) {
    dept = deptRepo.create({ name: 'IT' });
    await deptRepo.save(dept);
  }

  let branch = await branchRepo.findOne({ where: { name: 'Head Office' } });
  if (!branch) {
    branch = branchRepo.create({ name: 'Head Office' });
    await branchRepo.save(branch);
  }

  let emp = await employeeRepo.findOne({
    where: { name: 'Seed Employee' },
  });
  if (!emp) {
    emp = employeeRepo.create({
      name: 'Seed Employee',
      department_id: dept.id,
      branch_id: branch.id,
      user_id: null,
    });
    await employeeRepo.save(emp);
  }

  const passwordHash = await bcrypt.hash('admin123', 10);
  let adminUser = await userRepo.findOne({ where: { email: 'admin@example.com' } });
  if (!adminUser) {
    adminUser = userRepo.create({
      email: 'admin@example.com',
      passwordHash,
      role: UserRole.ADMIN,
      employeeId: null,
    });
    await userRepo.save(adminUser);
  }

  let empUser = await userRepo.findOne({ where: { email: 'employee@example.com' } });
  if (!empUser) {
    empUser = userRepo.create({
      email: 'employee@example.com',
      passwordHash: await bcrypt.hash('emp123', 10),
      role: UserRole.EMPLOYEE,
      employeeId: emp.id,
    });
    await userRepo.save(empUser);
    emp.user_id = empUser.id;
    await employeeRepo.save(emp);
  }

  await dataSource.destroy();
  console.log('Seed completed.');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

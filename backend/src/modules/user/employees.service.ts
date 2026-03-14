import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './entities/employee.entity';

export interface EmployeeListItem {
  id: string;
  name: string;
  email: string | null;
}

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
  ) {}

  async findAll(): Promise<EmployeeListItem[]> {
    const employees = await this.employeeRepo.find({
      relations: ['user'],
      order: { name: 'ASC' },
    });
    return employees.map((e) => ({
      id: e.id,
      name: e.name,
      email: e.user?.email ?? null,
    }));
  }
}

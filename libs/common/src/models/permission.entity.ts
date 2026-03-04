import { Column, Entity, ManyToOne, Unique } from 'typeorm';
import { AbstractEntity } from '../database';
import { UserEntity } from './user.entity';
import { IsInt, Max, Min } from 'class-validator';
import {
  AccessType,
  DockerApplications,
} from '../constants/applications-names.const';

@Entity('permission')
@Unique(['resource', 'user'])
export class PermissionEntity extends AbstractEntity {
  @ManyToOne(() => UserEntity, (user) => user.permission)
  user: UserEntity;

  @Column({ type: 'smallint', nullable: false })
  @IsInt()
  @Min(0)
  @Max(8)
  access: AccessType;

  @Column({ type: 'varchar', nullable: false })
  resource: DockerApplications;
}

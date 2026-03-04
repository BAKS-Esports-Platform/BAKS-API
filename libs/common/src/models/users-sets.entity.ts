import { AbstractEntity, SocialMediaUser, UserEntity } from '@app/common';
import { SupportLanguages } from '@app/common/languages';
import { Exclude } from 'class-transformer';
import { Column, Entity, OneToOne } from 'typeorm';
import { ServersRegions } from '../data-types/enums/regions.enum';
import { UserPreference } from '../data-types/interfaces/user-preference.interface';

@Entity('users-settings')
export class UserSetsEntity extends AbstractEntity {
  @Column({ type: 'varchar', length: 300, nullable: true, default: null })
  description?: string;

  @Column({
    type: 'enum',
    enum: ServersRegions,
    nullable: true,
    default: null,
  })
  region?: ServersRegions;

  @Column({
    type: 'enum',
    enum: SupportLanguages,
    nullable: true,
    default: null,
  })
  @Exclude()
  language?: SupportLanguages;

  @Column({ nullable: true, default: null })
  time_zone?: string;

  @Column({ type: 'jsonb', nullable: true, default: null })
  social_media?: SocialMediaUser[];

  @Column({ nullable: false, default: false })
  @Exclude()
  hide_personal: boolean;

  @Column({ nullable: true, default: null })
  @Exclude()
  address?: string;

  @Column({ type: 'jsonb', nullable: true, default: null })
  preference?: UserPreference.General;

  @OneToOne(() => UserEntity, (user) => user.setting)
  user?: UserEntity;
}

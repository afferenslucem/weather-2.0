import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Coordinate } from './coordinate.entity.js';

@Entity()
@Check('CHK_city_country_format', `"country" COLLATE "C" ~ '^[A-Z]{2}$'`)
@Index('UQ_city_name_country', ['name', 'countryCode'], { unique: true })
export class City {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column({ type: 'varchar', length: 256 })
  name!: string;

  @Index()
  @Column({ name: 'country', type: 'varchar', length: 2 })
  countryCode!: string;

  @Column({ type: 'integer' })
  coordinateId!: number;

  @ManyToOne(() => Coordinate, { nullable: false })
  @JoinColumn({ name: 'coordinateId' })
  coordinates?: Coordinate;
}

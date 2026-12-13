import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { City } from './city.entity.js';

@Entity()
@Unique('UQ_suggestion_city_id', ['cityId'])
@Unique('UQ_suggestion_order', ['order'])
@Check('CHK_suggestion_order', `"order" > 0 AND "order" < 'Infinity'`)
export class Suggestion {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'PK_suggestion' })
  id!: number;

  @Column({ type: 'integer' })
  cityId!: number;

  @Column({ type: 'double precision' })
  order!: number;

  @ManyToOne(() => City, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'cityId',
    foreignKeyConstraintName: 'FK_suggestion_city',
  })
  city?: City;
}

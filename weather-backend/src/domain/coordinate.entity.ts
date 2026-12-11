import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Coordinate {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'lon', type: 'double precision' })
  longitude!: number;

  @Column({ name: 'lat', type: 'double precision' })
  latitude!: number;
}

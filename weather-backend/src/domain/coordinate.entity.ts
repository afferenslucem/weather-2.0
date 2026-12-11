import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity()
@Unique('UQ_coordinate_lat_lon', ['latitude', 'longitude'])
export class Coordinate {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'lon', type: 'double precision' })
  longitude!: number;

  @Column({ name: 'lat', type: 'double precision' })
  latitude!: number;
}

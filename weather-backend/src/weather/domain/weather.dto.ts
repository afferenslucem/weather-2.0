import { Expose, Transform, Type } from 'class-transformer';

class WeatherConditionDTO {
  @Expose({ name: 'id' })
  public conditionCode: number;

  @Expose({ name: 'main' })
  public category: string;

  @Expose()
  public description: string;

  @Expose({ name: 'icon' })
  public iconCode: string;
}

class WeatherMeasurementsDTO {
  @Expose({ name: 'temp' })
  public temperature: number;

  @Expose({ name: 'feels_like' })
  public feelsLikeTemperature: number;

  @Expose({ name: 'temp_min' })
  public minimumTemperature: number;

  @Expose({ name: 'temp_max' })
  public maximumTemperature: number;

  @Expose()
  public pressure: number;

  @Expose()
  public humidity: number;
}

class WindDTO {
  @Expose()
  public speed: number;

  @Expose({ name: 'deg' })
  public directionDegrees: number;

  @Expose({ name: 'gust' })
  public gustSpeed?: number;
}

class PrecipitationDTO {
  @Expose({ name: '1h' })
  public lastHourMillimeters?: number;

  @Expose({ name: '3h' })
  public lastThreeHoursMillimeters?: number;
}

class SunTimesDTO {
  @Expose()
  public sunrise?: number;

  @Expose()
  public sunset?: number;
}

class ForecastLocationTimesDTO extends SunTimesDTO {
  @Expose({ name: 'timezone' })
  public utcOffsetSeconds: number;
}

class WeatherSnapshotDTO {
  @Expose({ name: 'dt' })
  public timestamp: number;

  @Expose({ name: 'weather' })
  @Type(() => WeatherConditionDTO)
  public conditions: WeatherConditionDTO[];

  @Expose({ name: 'main' })
  @Type(() => WeatherMeasurementsDTO)
  public measurements: WeatherMeasurementsDTO;

  @Expose()
  @Type(() => WindDTO)
  public wind: WindDTO;

  @Expose()
  public visibility?: number;

  @Expose({ name: 'clouds' })
  @Transform(({ value }) => (value as { all?: number } | undefined)?.all)
  public cloudCoverPercentage?: number;

  @Expose()
  @Type(() => PrecipitationDTO)
  public rain?: PrecipitationDTO;

  @Expose()
  @Type(() => PrecipitationDTO)
  public snow?: PrecipitationDTO;
}

export class CurrentWeatherDTO extends WeatherSnapshotDTO {
  @Expose({ name: 'sys' })
  @Type(() => SunTimesDTO)
  public sunTimes: SunTimesDTO;

  @Expose({ name: 'timezone' })
  public utcOffsetSeconds: number;
}

class ForecastPeriodDTO extends WeatherSnapshotDTO {
  @Expose({ name: 'pop' })
  public precipitationProbability: number;
}

export class WeatherForecastDTO {
  @Expose({ name: 'list' })
  @Type(() => ForecastPeriodDTO)
  public periods: ForecastPeriodDTO[];

  @Expose({ name: 'city' })
  @Type(() => ForecastLocationTimesDTO)
  public locationTimes: ForecastLocationTimesDTO;
}

type WeatherCity = { id: number; name: string; countryCode: string };

export interface CityWeatherDTO {
  city: WeatherCity;
  current: CurrentWeatherDTO;
  forecast: WeatherForecastDTO;
}

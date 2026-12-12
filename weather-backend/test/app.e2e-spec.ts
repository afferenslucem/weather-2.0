import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { getDataSourceToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { CityRepository } from '../src/city/index.ts';
import { CoordinatesRepository } from '../src/coordinates/index.ts';

describe('Backend HTTP API', () => {
  let app: INestApplication<App>;
  const authConfig = {
    AUTH_USERNAME: 'weather-test',
    AUTH_PASSWORD: 'test-password',
    APPLICATION_SALT: 'test-signing-key',
  };
  const jwt = new JwtService({ secret: authConfig.APPLICATION_SALT });
  const accessToken = jwt.sign(
    { sub: authConfig.AUTH_USERNAME },
    { expiresIn: 3600 },
  );
  const authCookie = `access_token=${accessToken}`;
  const coordinates = { longitude: 60.6, latitude: 56.8 };
  const city = { name: 'Yekaterinburg', countryCode: 'RU', coordinates };
  const savedCity = { ...city, id: 1, coordinates: { ...coordinates, id: 2 } };
  const cityWithoutRelations = {
    id: 1,
    name: city.name,
    countryCode: city.countryCode,
  };
  const cityRepository = {
    search: vi
      .fn()
      .mockImplementation((_filters, withRelations: boolean) =>
        Promise.resolve([withRelations ? savedCity : cityWithoutRelations]),
      ),
    create: vi.fn().mockResolvedValue(savedCity),
    delete: vi.fn().mockResolvedValue(true),
  };
  const coordinatesRepository = { exists: vi.fn().mockResolvedValue(false) };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ConfigService)
      .useValue(new ConfigService(authConfig))
      .overrideProvider(getDataSourceToken())
      .useValue({})
      .overrideProvider(CityRepository)
      .useValue(cityRepository)
      .overrideProvider(CoordinatesRepository)
      .useValue(coordinatesRepository)
      .compile();

    app = moduleFixture.createNestApplication();

    await app.init();
  });

  it('GET /health reports that the backend is available', () => {
    return request(app.getHttpServer()).get('/health').expect(200).expect('ok');
  });

  it('checks a numeric coordinate pair and rejects an out-of-range latitude', async () => {
    await request(app.getHttpServer())
      .get('/coordinates/check')
      .query(coordinates)
      .expect(200, { exists: false, canCreate: true });

    expect(coordinatesRepository.exists).toHaveBeenCalledWith(coordinates);

    await request(app.getHttpServer())
      .get('/coordinates/check?longitude=60.6&latitude=91')
      .expect(400);

    expect(coordinatesRepository.exists).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['', false, cityWithoutRelations],
    ['?withRelations=false', false, cityWithoutRelations],
    ['?withRelations=true', true, savedCity],
  ] as const)(
    'searches with QUERY /cities/search%s',
    async (query, withRelations, result) => {
      const filters = { name: 'katerin', countryCode: 'RU' };

      await new request.Test(
        app.getHttpServer(),
        'QUERY',
        '/cities/search' + query,
      )
        .send(filters)
        .expect(200, [result]);

      expect(cityRepository.search).toHaveBeenCalledWith(
        filters,
        withRelations,
      );
    },
  );

  it('rejects an invalid withRelations value', async () => {
    await new request.Test(
      app.getHttpServer(),
      'QUERY',
      '/cities/search?withRelations=1',
    )
      .send({ name: 'katerin', countryCode: 'RU' })
      .expect(400);

    expect(cityRepository.search).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'katerin' },
    { countryCode: 'RU' },
    { page: 2 },
    { pageSize: 150 },
  ])('searches with one parameter', async (filters) => {
    await new request.Test(app.getHttpServer(), 'QUERY', '/cities/search')
      .send(filters)
      .expect(200, [cityWithoutRelations]);

    expect(cityRepository.search).toHaveBeenCalledWith(filters, false);
  });

  it('searches with an empty body or without a body', async () => {
    await new request.Test(app.getHttpServer(), 'QUERY', '/cities/search')
      .send({})
      .expect(200, [cityWithoutRelations]);

    await new request.Test(
      app.getHttpServer(),
      'QUERY',
      '/cities/search',
    ).expect(200, [cityWithoutRelations]);

    expect(cityRepository.search).toHaveBeenNthCalledWith(1, {}, false);
    expect(cityRepository.search).toHaveBeenNthCalledWith(2, {}, false);
  });

  it.each([
    { countryCode: 'RU', page: 0 },
    { countryCode: 'RU', pageSize: 0 },
  ])('rejects invalid search parameters', async (filters) => {
    await new request.Test(app.getHttpServer(), 'QUERY', '/cities/search')
      .send(filters)
      .expect(400);

    expect(cityRepository.search).not.toHaveBeenCalled();
  });

  it('creates a city with coordinates and deletes a city by numeric ID', async () => {
    await request(app.getHttpServer())
      .post('/cities/create')
      .set('Cookie', authCookie)
      .send(city)
      .expect(201, savedCity);

    expect(cityRepository.create).toHaveBeenCalledWith(city);

    await request(app.getHttpServer())
      .delete('/cities/1')
      .set('Cookie', authCookie)
      .expect(204);

    expect(cityRepository.delete).toHaveBeenCalledWith(1);
  });

  it('returns 404 when the city does not exist', async () => {
    cityRepository.delete.mockResolvedValueOnce(false);

    await request(app.getHttpServer())
      .delete('/cities/2')
      .set('Cookie', authCookie)
      .expect(404);
  });

  it('requires authentication to create or delete a city', async () => {
    await request(app.getHttpServer())
      .post('/cities/create')
      .send(city)
      .expect(401);
    await request(app.getHttpServer()).delete('/cities/1').expect(401);

    expect(cityRepository.create).not.toHaveBeenCalled();
    expect(cityRepository.delete).not.toHaveBeenCalled();
  });

  it.each([
    [
      'invalid signature',
      new JwtService({ secret: 'wrong-key' }).sign(
        { sub: authConfig.AUTH_USERNAME },
        { expiresIn: 3600 },
      ),
    ],
    [
      'expired token',
      jwt.sign({ sub: authConfig.AUTH_USERNAME }, { expiresIn: -1 }),
    ],
    ['wrong user', jwt.sign({ sub: 'other-user' }, { expiresIn: 3600 })],
  ])('rejects a cookie with %s', async (_reason, token) => {
    await request(app.getHttpServer())
      .delete('/cities/1')
      .set('Cookie', `access_token=${token}`)
      .expect(401);

    expect(cityRepository.delete).not.toHaveBeenCalled();
  });

  afterEach(async () => {
    await app.close();
  });
});

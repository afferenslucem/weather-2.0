import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { getDataSourceToken } from '@nestjs/typeorm';
import axios, { type AxiosAdapter } from 'axios';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { QueryFailedError } from 'typeorm';
import { AppModule } from './../src/app.module.js';
import { CityRepository } from '../src/city/index.ts';
import { Suggestion } from '../src/domain/suggestion.entity.js';
import { RedisService } from '../src/redis/index.ts';

describe('Backend HTTP API', () => {
  let app: INestApplication<App>;
  const weatherAdapter = vi.fn<AxiosAdapter>();
  const cachedData = new Map<string, string>();
  const redis = {
    get: vi.fn((key: string) => Promise.resolve(cachedData.get(key) ?? null)),
    set: vi.fn((key: string, value: string) => {
      cachedData.set(key, value);

      return Promise.resolve('OK');
    }),
    del: vi.fn((key: string) => Promise.resolve(Number(cachedData.delete(key)))),
  };
  const authConfig = {
    NODE_ENV: 'production',
    AUTH_USERNAME: 'weather-test',
    AUTH_PASSWORD: 'test-password',
    APPLICATION_SALT: 'test-signing-key',
    OPEN_WEATHER_MAP_API_KEY: 'test-weather-key',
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
    findById: vi.fn().mockResolvedValue(savedCity),
    search: vi
      .fn()
      .mockImplementation((_filters, withRelations: boolean) =>
        Promise.resolve([withRelations ? savedCity : cityWithoutRelations]),
      ),
  };
  const suggestion = { cityId: 1, order: 1.5 };
  const savedSuggestion = { id: 2, ...suggestion };
  const suggestionWithCity = {
    ...savedSuggestion,
    city: { ...cityWithoutRelations, coordinateId: 2 },
  };
  const suggestionManager = {
    find: vi.fn().mockResolvedValue([suggestionWithCity]),
    save: vi.fn().mockResolvedValue(savedSuggestion),
    update: vi.fn().mockResolvedValue({ affected: 1 }),
    delete: vi.fn().mockResolvedValue({ affected: 1 }),
  };
  const suggestionTransactionManager = {
    find: vi.fn(),
    query: vi.fn(),
    update: vi.fn().mockResolvedValue({ affected: 1 }),
  };
  const suggestionTransaction = vi.fn(
    (work: (manager: typeof suggestionTransactionManager) => Promise<unknown>) =>
      work(suggestionTransactionManager),
  );

  beforeEach(async () => {
    vi.clearAllMocks();
    cachedData.clear();
    weatherAdapter
      .mockReset()
      .mockRejectedValue(new Error('Unexpected weather request'));
    const createAxios = axios.create.bind(axios);

    vi.spyOn(axios, 'create').mockImplementation((config) =>
      createAxios({ ...config, adapter: weatherAdapter }),
    );

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ConfigService)
      .useValue(new ConfigService(authConfig))
      .overrideProvider(getDataSourceToken())
      .useValue({
        manager: suggestionManager,
        transaction: suggestionTransaction,
      })
      .overrideProvider(RedisService)
      .useValue({ getClient: () => Promise.resolve(redis) })
      .overrideProvider(CityRepository)
      .useValue(cityRepository)
      .compile();

    app = moduleFixture.createNestApplication();

    await app.init();
  });

  it.each(['/health', '/health/?probe=1'])('GET %s reports availability without logging', async (path) => {
    const debug = vi.spyOn(Logger.prototype, 'debug');
    const info = vi.spyOn(Logger.prototype, 'log');

    await request(app.getHttpServer())
      .get(path)
      .expect('X-Request-Id', /.+/)
      .expect(200, 'ok');

    expect(debug).not.toHaveBeenCalled();
    expect(info).not.toHaveBeenCalled();
  });

  it('logs in and out with a session cookie over HTTP in production', async () => {
    const agent = request.agent(app.getHttpServer());
    const { AUTH_USERNAME: username, AUTH_PASSWORD: password } = authConfig;
    const login = await agent
      .post('/auth/login')
      .auth(username, password)
      .expect(204);

    expect(login.get('Set-Cookie')?.[0]).toMatch(/^access_token=/);
    expect(login.get('Set-Cookie')?.[0]).not.toMatch(/;\s*Secure\b/i);

    await agent.get('/auth/me').expect(204);

    const logout = await agent.post('/auth/logout').expect(204);

    expect(logout.get('Set-Cookie')?.[0]).toMatch(/^access_token=;/);
    expect(logout.get('Set-Cookie')?.[0]).not.toMatch(/;\s*Secure\b/i);

    await agent.get('/auth/me').expect(403);
  });

  it('GET /auth/me returns no content for a valid session', async () => {
    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', authCookie)
      .expect('Cache-Control', 'no-store')
      .expect(204, '');
  });

  it('GET /auth/me rejects missing and invalid sessions', async () => {
    await request(app.getHttpServer()).get('/auth/me').expect(403);
    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', 'access_token=invalid')
      .expect(403);
  });

  it('returns the saved city, current weather, and forecast from one request', async () => {
    const currentResponse = {
      dt: 947182440,
      name: 'Provider city name',
      weather: [{ id: 800, main: 'Clear', description: 'ясно', icon: '01d' }],
      main: { temp: 20, feels_like: 19, sea_level: 1030 },
      wind: { speed: 3, deg: 90 },
      clouds: { all: 0 },
      sys: { country: 'RU', sunrise: 100, sunset: 200, id: 12 },
      timezone: 18000,
      cod: 200,
    };
    const forecastResponse = {
      list: [{ dt: 947182440, pop: 0, snow: { '3h': 1.5 }, sys: { pod: 'n' } }],
      city: { name: city.name, country: 'RU', timezone: 18000, sunrise: 100, sunset: 200 },
    };

    weatherAdapter.mockImplementation(async ({ url }) => ({
      data: url === 'weather' ? currentResponse : forecastResponse,
    }) as Awaited<ReturnType<AxiosAdapter>>);

    const debug = vi.spyOn(Logger.prototype, 'debug');
    const info = vi.spyOn(Logger.prototype, 'log');
    const cold = await request(app.getHttpServer())
      .get('/weather/1')
      .expect(200, {
        city: cityWithoutRelations,
        current: {
          timestamp: 947182440,
          conditions: [
            { conditionCode: 800, category: 'Clear', description: 'ясно', iconCode: '01d' },
          ],
          measurements: { temperature: 20, feelsLikeTemperature: 19 },
          wind: { speed: 3, directionDegrees: 90 },
          cloudCoverPercentage: 0,
          sunTimes: { sunrise: 100, sunset: 200 },
          utcOffsetSeconds: 18000,
        },
        forecast: {
          periods: [
            {
              timestamp: 947182440,
              precipitationProbability: 0,
              snow: { lastThreeHoursMillimeters: 1.5 },
            },
          ],
          locationTimes: { sunrise: 100, sunset: 200, utcOffsetSeconds: 18000 },
        },
      });

    const warm = await request(app.getHttpServer()).get('/weather/0001').expect(200);
    const coldId = cold.get('x-request-id');
    const warmId = warm.get('x-request-id');

    expect(coldId).toBeTruthy();
    expect(warmId).toBeTruthy();
    expect(warmId).not.toBe(coldId);
    expect(debug).toHaveBeenCalledWith(expect.objectContaining({ event: 'http.request', requestId: coldId, path: '/weather/1' }));
    expect(debug).toHaveBeenCalledWith(expect.objectContaining({ event: 'cache.read', requestId: coldId, key: 'weather/1' }));
    expect(debug).toHaveBeenCalledWith(expect.objectContaining({ event: 'weather.api.request', requestId: coldId, endpoint: 'weather' }));
    expect(debug).toHaveBeenCalledWith(expect.objectContaining({ event: 'weather.api.request', requestId: coldId, endpoint: 'forecast' }));
    expect(debug).toHaveBeenCalledWith(expect.objectContaining({ event: 'cache.stored', requestId: coldId, key: 'weather/1' }));
    expect(info).toHaveBeenCalledWith(expect.objectContaining({ event: 'cache.hit', requestId: warmId, key: 'weather/1' }));
    expect(info).toHaveBeenCalledWith(expect.objectContaining({ event: 'http.response', requestId: warmId, status: 200 }));

    expect(redis.set).toHaveBeenCalledExactlyOnceWith('weather/1', expect.any(String), {
      expiration: { type: 'EX', value: 900 },
    });
    expect(cityRepository.findById).toHaveBeenCalledExactlyOnceWith(1, true);
    expect(weatherAdapter).toHaveBeenCalledTimes(2);

    for (const url of ['weather', 'forecast']) {
      expect(weatherAdapter).toHaveBeenCalledWith(
        expect.objectContaining({
          baseURL: 'https://api.openweathermap.org/data/2.5',
          url,
          params: {
            lat: coordinates.latitude,
            lon: coordinates.longitude,
            appid: 'test-weather-key',
            units: 'metric',
            lang: 'ru',
          },
        }),
      );
    }
  });

  it('rejects invalid and unknown cities before requesting OpenWeatherMap', async () => {
    await request(app.getHttpServer()).get('/weather/0').expect(400);
    expect(cityRepository.findById).not.toHaveBeenCalled();

    cityRepository.findById.mockResolvedValueOnce(null);
    await request(app.getHttpServer()).get('/weather/999').expect(404);

    expect(cityRepository.findById).toHaveBeenCalledWith(999, true);
    expect(weatherAdapter).not.toHaveBeenCalled();
  });

  it('returns a gateway error when OpenWeatherMap rejects the request', async () => {
    const warn = vi.spyOn(Logger.prototype, 'warn');
    const error = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

    weatherAdapter.mockRejectedValue(new Error('Request failed with status code 429'));

    const result = await request(app.getHttpServer()).get('/weather/1').expect(502);
    const requestId = result.get('x-request-id');

    expect(requestId).toBeTruthy();
    expect(warn).toHaveBeenCalledWith(expect.objectContaining({ event: 'weather.api.failed', requestId }));
    expect(error).toHaveBeenCalledWith(expect.objectContaining({ event: 'http.response', requestId, status: 502 }));
  });

  it('does not expose the coordinate check endpoint', async () => {
    await request(app.getHttpServer())
      .get('/coordinates/check')
      .query(coordinates)
      .expect(404);
  });

  it.each([
    ['', false, cityWithoutRelations],
    ['?withRelations=false', false, cityWithoutRelations],
    ['?withRelations=true', true, savedCity],
  ] as const)(
    'searches with POST /cities/search%s',
    async (query, withRelations, result) => {
      const filters = { name: 'katerin', countryCode: 'RU' };

      await request(app.getHttpServer())
        .post('/cities/search' + query)
        .send(filters)
        .expect(200, [result]);

      expect(cityRepository.search).toHaveBeenCalledWith(
        filters,
        withRelations,
      );
    },
  );

  it('rejects an invalid withRelations value', async () => {
    await request(app.getHttpServer())
      .post('/cities/search?withRelations=1')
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
    await request(app.getHttpServer())
      .post('/cities/search')
      .send(filters)
      .expect(200, [cityWithoutRelations]);

    expect(cityRepository.search).toHaveBeenCalledWith(filters, false);
  });

  it('ignores blank search filters and keeps the supplied country', async () => {
    await request(app.getHttpServer())
      .post('/cities/search')
      .send({ name: '', countryCode: 'RU' })
      .expect(200, [cityWithoutRelations]);

    await request(app.getHttpServer())
      .post('/cities/search')
      .send({ name: '  ', countryCode: '', page: '', pageSize: '' })
      .expect(200, [cityWithoutRelations]);

    expect(cityRepository.search).toHaveBeenNthCalledWith(1, { countryCode: 'RU' }, false);
    expect(cityRepository.search).toHaveBeenNthCalledWith(2, {}, false);
  });

  it('searches with an empty body or without a body', async () => {
    await request(app.getHttpServer())
      .post('/cities/search')
      .send({})
      .expect(200, [cityWithoutRelations]);

    await request(app.getHttpServer())
      .post('/cities/search')
      .expect(200, [cityWithoutRelations]);

    expect(cityRepository.search).toHaveBeenNthCalledWith(1, {}, false);
    expect(cityRepository.search).toHaveBeenNthCalledWith(2, {}, false);
  });

  it.each([
    { countryCode: 'RU', page: 0 },
    { countryCode: 'RU', pageSize: 0 },
  ])('rejects invalid search parameters', async (filters) => {
    await request(app.getHttpServer())
      .post('/cities/search')
      .send(filters)
      .expect(400);

    expect(cityRepository.search).not.toHaveBeenCalled();
  });

  it('does not expose city write endpoints to an authenticated user', async () => {
    await request(app.getHttpServer())
      .post('/cities/create')
      .set('Cookie', authCookie)
      .send(city)
      .expect(404);

    await request(app.getHttpServer())
      .delete('/cities/1')
      .set('Cookie', authCookie)
      .expect(404);
  });

  it('lists suggestions publicly with their cities and without pagination', async () => {
    await request(app.getHttpServer())
      .get('/suggestions?page=2&pageSize=1')
      .expect(200, [suggestionWithCity]);

    expect(suggestionManager.find).toHaveBeenCalledExactlyOnceWith(Suggestion, {
      relations: { city: true },
    });
  });

  it('caches suggestions and refreshes the list after an update', async () => {
    await request(app.getHttpServer()).get('/suggestions').expect(200, [suggestionWithCity]);
    await request(app.getHttpServer()).get('/suggestions').expect(200, [suggestionWithCity]);

    expect(suggestionManager.find).toHaveBeenCalledOnce();
    expect(redis.set).toHaveBeenCalledExactlyOnceWith('suggestions', expect.any(String), {
      expiration: { type: 'EX', value: 300 },
    });

    const updated = { ...suggestionWithCity, order: 3 };

    await request(app.getHttpServer())
      .put('/suggestions/2')
      .set('Cookie', authCookie)
      .send({ ...suggestion, order: updated.order })
      .expect(204);

    expect(redis.del).toHaveBeenCalledExactlyOnceWith('suggestions');
    suggestionManager.find.mockResolvedValueOnce([updated]);

    await request(app.getHttpServer()).get('/suggestions').expect(200, [updated]);
    expect(suggestionManager.find).toHaveBeenCalledTimes(2);
  });

  it('requires authentication to create, update, swap or delete a suggestion', async () => {
    await request(app.getHttpServer())
      .post('/suggestions')
      .send(suggestion)
      .expect(401);
    await request(app.getHttpServer())
      .post('/suggestions/swap')
      .send({ fromIndex: 0, toIndex: 1 })
      .expect(401);
    await request(app.getHttpServer())
      .put('/suggestions/2')
      .send(suggestion)
      .expect(401);
    await request(app.getHttpServer()).delete('/suggestions/2').expect(401);

    expect(suggestionManager.save).not.toHaveBeenCalled();
    expect(suggestionManager.update).not.toHaveBeenCalled();
    expect(suggestionTransaction).not.toHaveBeenCalled();
    expect(suggestionManager.delete).not.toHaveBeenCalled();
  });

  it('creates a suggestion and deletes it by ID', async () => {
    await request(app.getHttpServer())
      .post('/suggestions')
      .set('Cookie', authCookie)
      .send(suggestion)
      .expect(201, savedSuggestion);
    await request(app.getHttpServer())
      .delete('/suggestions/2')
      .set('Cookie', authCookie)
      .expect(204);

    expect(suggestionManager.save).toHaveBeenCalledExactlyOnceWith(
      Suggestion,
      suggestion,
    );
    expect(suggestionManager.delete).toHaveBeenCalledExactlyOnceWith(
      Suggestion,
      2,
    );
  });

  it.each([
    { cityId: 0, order: 1 },
    { cityId: 1, order: 0 },
    { cityId: 1, order: -1 },
    { cityId: 1, order: '1' },
  ])('rejects invalid suggestion input', async (input) => {
    await request(app.getHttpServer())
      .post('/suggestions')
      .set('Cookie', authCookie)
      .send(input)
      .expect(400);

    expect(suggestionManager.save).not.toHaveBeenCalled();
  });

  it('updates the city and position of an existing suggestion', async () => {
    const updated = { cityId: 3, order: 2.5 };

    await request(app.getHttpServer())
      .put('/suggestions/2')
      .set('Cookie', authCookie)
      .send(updated)
      .expect(204, '');

    expect(suggestionManager.update).toHaveBeenCalledExactlyOnceWith(
      Suggestion,
      2,
      updated,
    );
    expect(suggestionManager.save).not.toHaveBeenCalled();
  });

  it('returns 404 when an update matches no suggestion', async () => {
    suggestionManager.update.mockResolvedValueOnce({ affected: 0 });

    await request(app.getHttpServer())
      .put('/suggestions/99')
      .set('Cookie', authCookie)
      .send(suggestion)
      .expect(404);
  });

  it('rejects invalid suggestion updates', async () => {
    await request(app.getHttpServer())
      .put('/suggestions/2')
      .set('Cookie', authCookie)
      .send({ ...suggestion, order: 0 })
      .expect(400);

    expect(suggestionManager.update).not.toHaveBeenCalled();
  });

  it('returns a field-specific conflict for a duplicate city on update', async () => {
    const driverError = Object.assign(new Error('Constraint violation'), {
      constraint: 'UQ_suggestion_city_id',
    });
    suggestionManager.update.mockRejectedValueOnce(
      new QueryFailedError('UPDATE "suggestion"', [], driverError),
    );

    const response = await request(app.getHttpServer())
      .put('/suggestions/2')
      .set('Cookie', authCookie)
      .send(suggestion)
      .expect(409);

    expect(response.body).toMatchObject({ code: 'SUGGESTION_CITY_TAKEN' });
  });

  it('swaps rows with equal orders in one transaction', async () => {
    const first = { id: 2, cityId: 1, order: 1.5, orderTieBreaker: null };
    const second = { id: 3, cityId: 2, order: 1.5, orderTieBreaker: null };
    suggestionTransactionManager.find.mockResolvedValueOnce([second, first]);

    await request(app.getHttpServer())
      .post('/suggestions/swap')
      .set('Cookie', authCookie)
      .send({ fromIndex: 0, toIndex: 1, expectedIds: [first.id, second.id] })
      .expect(204, '');

    expect(suggestionTransaction).toHaveBeenCalledOnce();
    expect(suggestionTransactionManager.query).toHaveBeenCalledBefore(
      suggestionTransactionManager.find,
    );
    expect(suggestionTransactionManager.update).toHaveBeenNthCalledWith(
      1, Suggestion, first.id, { order: 1.5, orderTieBreaker: second.id },
    );
    expect(suggestionTransactionManager.update).toHaveBeenNthCalledWith(
      2, Suggestion, second.id, { order: 1.5, orderTieBreaker: first.id },
    );
    expect(suggestionManager.update).not.toHaveBeenCalled();
  });

  it('lists equal orders using the stored tie-breaker without exposing it', async () => {
    const { id, ...entry } = suggestionWithCity;
    suggestionManager.find.mockResolvedValueOnce([
      { ...entry, id, orderTieBreaker: 3 },
      { ...entry, id: 3, orderTieBreaker: id },
    ]);

    await request(app.getHttpServer())
      .get('/suggestions')
      .expect(200, [{ ...entry, id: 3 }, { ...entry, id }]);
  });

  it('rejects stale indices without updating either row', async () => {
    suggestionTransactionManager.find.mockResolvedValueOnce([savedSuggestion]);

    const response = await request(app.getHttpServer())
      .post('/suggestions/swap')
      .set('Cookie', authCookie)
      .send({ fromIndex: 0, toIndex: 1, expectedIds: [2, 3] })
      .expect(409);

    expect(response.body).toMatchObject({ code: 'SUGGESTION_LIST_CHANGED' });
    expect(suggestionTransactionManager.update).not.toHaveBeenCalled();
  });

  it('rejects swaps with identical or out-of-range indices', async () => {
    suggestionTransactionManager.find.mockResolvedValueOnce([savedSuggestion]);

    await request(app.getHttpServer())
      .post('/suggestions/swap')
      .set('Cookie', authCookie)
      .send({ fromIndex: 0, toIndex: 0 })
      .expect(400);

    expect(suggestionTransaction).not.toHaveBeenCalled();

    await request(app.getHttpServer())
      .post('/suggestions/swap')
      .set('Cookie', authCookie)
      .send({ fromIndex: 0, toIndex: 1 })
      .expect(400);

    expect(suggestionTransactionManager.update).not.toHaveBeenCalled();
  });

  it.each([
    ['UQ_suggestion_city_id', 409],
    ['FK_suggestion_city', 404],
  ] as const)('maps a violation of %s to HTTP %i', async (constraint, status) => {
    const driverError = Object.assign(new Error('Constraint violation'), {
      constraint,
    });

    suggestionManager.save.mockRejectedValueOnce(
      new QueryFailedError('INSERT INTO "suggestion"', [], driverError),
    );

    await request(app.getHttpServer())
      .post('/suggestions')
      .set('Cookie', authCookie)
      .send(suggestion)
      .expect(status);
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
      .delete('/suggestions/2')
      .set('Cookie', `access_token=${token}`)
      .expect(401);

    expect(suggestionManager.delete).not.toHaveBeenCalled();
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });
});

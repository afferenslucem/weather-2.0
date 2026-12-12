<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">Фреймворк для разработки производительных и масштабируемых серверных приложений на <a href="http://nodejs.org" target="_blank">Node.js</a>.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Описание

Бэкенд приложения погоды на TypeScript и [NestJS](https://github.com/nestjs/nest).

## Установка зависимостей

```bash
npm install
```

## Сборка и запуск

```bash
# Разработка
npm run start

# Разработка с перезапуском при изменениях
npm run start:dev

# Сборка и запуск в рабочей среде
npm run build
npm run start:prod
```

## API погоды

Укажи `OPEN_WEATHER_MAP_API_KEY` в файле `.env` в корне репозитория.

Маршрут `GET /weather/:cityId` возвращает объект `{ city, current, forecast }` с данными сохранённого города, текущей погодой и прогнозом до пяти дней с шагом в три часа. Бэкенд использует координаты из записи города. Некорректный ID приводит к ответу `400`, неизвестный город — к ответу `404`.

Поля ответа, единицы измерения и коды иконок описаны в [README модуля погоды](src/weather/README.md).

## Тесты

```bash
# Модульные тесты
npm run test

# Сквозные тесты
npm run test:e2e

# Покрытие тестами
npm run test:cov
```

## Развёртывание

Подготовка приложения к запуску в рабочей среде описана в [руководстве по развёртыванию NestJS](https://docs.nestjs.com/deployment). Для развёртывания на AWS также доступна платформа [NestJS Mau](https://mau.nestjs.com).

```bash
npm install -g @nestjs/mau
mau deploy
```

## Наблюдаемость

[NestJS Observe](https://observe.nestjs.com) автоматически инструментирует приложение. Сервис собирает распределённые трассировки, метрики, журналы и ошибки, показывает задержки и зависимости между сервисами, а также поддерживает отслеживание SLA и оповещения о сбоях.

Чтобы подключить Observe, запусти команду и подтверди код на [странице подключения](https://observe.nestjs.com/link). Может потребоваться учётная запись.

```bash
npx @nestjs/observe link
```

Команда устанавливает `@nestjs/observe`, подключает его к `AppModule` и `main.ts` и записывает ключ и секрет приложения в `.env`. В рабочей среде задай `OBSERVE_APP_KEY` и `OBSERVE_APP_SECRET` через переменные окружения.

Для ручной настройки установи пакет и следуй [руководству по SDK](https://docs.nestjs.com/observability/sdk).

```bash
npm i @nestjs/observe
```

Панель можно посмотреть в [демоверсии Observe](https://www.observe-nestjs.com/dashboard).

## Ресурсы

- [Документация NestJS](https://docs.nestjs.com)
- [Сообщество NestJS в Discord](https://discord.gg/G7Qnnhy)
- [Видеокурсы по NestJS](https://courses.nestjs.com/)
- [Поддержка и консультации](https://enterprise.nestjs.com)
- [NestJS Devtools](https://devtools.nestjs.com)
- [Новости в X](https://twitter.com/nestframework) и [LinkedIn](https://linkedin.com/company/nestjs)
- [Вакансии NestJS](https://jobs.nestjs.com)

## Поддержка проекта

NestJS — проект с открытым исходным кодом под лицензией MIT. Информация о спонсорах и способах участия доступна на [странице поддержки](https://docs.nestjs.com/support).

## Контакты

- Автор — [Камиль Мысливец](https://twitter.com/kammysliwiec)
- [Официальный сайт](https://nestjs.com/)
- [NestJS в X](https://twitter.com/nestframework)

## Лицензия

NestJS распространяется под [лицензией MIT](https://github.com/nestjs/nest/blob/master/LICENSE).

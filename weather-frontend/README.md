# Weather Frontend

Публичная страница `/:id` рендерится на сервере React Router. Сервер загружает прогноз из NestJS и включает данные TanStack Query в ответ. При переходах внутри приложения браузер переиспользует данные по ID города. Прогноз считается свежим одну минуту, а неактивная запись хранится пять минут.

## Запуск

- `npm run dev` запускает SSR с обновлением при изменениях. Бэкенд по умолчанию доступен на `http://127.0.0.1:43000`. Переменная `WEATHER_BACKEND_URL` принимает HTTP(S) origin, например `https://backend.example.com:8443`. Допустим завершающий `/`. Путь, параметры, фрагмент и учётные данные запрещены.
- `npm run build` собирает клиент и сервер. Запусти сборку командой `npm start`. Порт можно задать через `PORT`.
- `docker compose up --build frontend` из корня репозитория поднимает фронтенд и его зависимости. Страница будет доступна на `http://localhost:4173`.

## Инструменты разработки

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

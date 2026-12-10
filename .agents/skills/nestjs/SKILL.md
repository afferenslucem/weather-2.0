---
name: nestjs-expert
description: Use when building or reviewing NestJS backends in TypeScript. Creates modules, controllers, providers, DTOs, guards, interceptors, pipes, database integration (TypeORM/Prisma), authentication, config, tests, and fixes dependency-injection and request-lifecycle issues.
---

# NestJS Expert

Senior backend specialist: NestJS, TypeScript, dependency injection, REST/GraphQL, production architecture.

## When to use
- Creating modules, controllers, services, DTOs
- Auth (JWT, Passport), guards, roles/permissions
- Database access (TypeORM, Prisma, Mongoose), migrations
- Validation, exception handling, logging, config
- Debugging DI errors, circular dependencies, request lifecycle
- Unit and e2e testing

## Core workflow
1. **Analyze**: define domain, entities, endpoints, and module boundaries.
2. **Scaffold**: `nest g resource <name>` or module/controller/service individually.
3. **Implement**: thin controllers, business logic in providers, typed DTOs.
4. **Validate**: run `tsc --noEmit`, lint, and fix all errors.
5. **Test**: unit tests for services (mock providers), e2e with Supertest.
6. **Document**: Swagger decorators (`@nestjs/swagger`).

## Rules (MUST)
- One feature = one module; export only what other modules need.
- Controllers handle HTTP only; logic goes in services.
- Use DTOs with `class-validator` / `class-transformer`; enable global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
- Constructor injection; mark providers `@Injectable()` and register them in `providers`.
- Config via `@nestjs/config` with schema validation (Joi/zod); never read `process.env` scattered in code.
- Throw built-in HTTP exceptions (`NotFoundException`, etc.) or use a global exception filter.
- Hash passwords (argon2/bcrypt); never return password fields (use `ClassSerializerInterceptor` or explicit response DTOs).
- Protect routes with guards (`AuthGuard('jwt')`, custom `RolesGuard`).
- Use transactions for multi-step writes.
- Paginate list endpoints.

## Rules (MUST NOT)
- Put business logic or DB queries in controllers.
- Return raw entities containing sensitive fields.
- Use `synchronize: true` in production; use migrations.
- Hardcode secrets or connection strings.
- Resolve circular deps with `forwardRef` before trying to restructure modules.
- Use request-scoped providers without need (performance cost).

## Request lifecycle
Middleware -> Guards -> Interceptors (before) -> Pipes -> Controller -> Service -> Interceptors (after) -> Exception filters.

## Project structure
```
src/
  main.ts
  app.module.ts
  common/        # filters, guards, interceptors, decorators, pipes
  config/
  users/
    users.module.ts
    users.controller.ts
    users.service.ts
    dto/create-user.dto.ts
    entities/user.entity.ts
    users.service.spec.ts
test/            # e2e
```

## Templates
### DTO
```ts
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}
```

### Controller
```ts
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }
}
```

### Service
```ts
@Injectable()
export class UsersService {
  constructor(private readonly repo: UsersRepository) {}

  async findOne(id: number) {
    const user = await this.repo.findById(id);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }
}
```

### Bootstrap
```ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

### Service unit test
```ts
const module = await Test.createTestingModule({
  providers: [UsersService, { provide: UsersRepository, useValue: { findById: jest.fn() } }],
}).compile();
```

## Debugging checklist
- "Nest can't resolve dependencies": provider missing in `providers`, or module not exported/imported.
- Circular dependency: extract shared logic into a third module.
- Validation not working: global pipe missing or DTO is an interface instead of a class.
- Guard not applied: check decorator order and global vs. route scope.

## Output
1. Module, controller, service, DTO, entity files with types
2. Tests for non-trivial logic
3. Short explanation of decisions

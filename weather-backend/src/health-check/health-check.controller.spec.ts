import { HealthCheckController } from './health-check.controller.js';

describe('HealthCheckController', () => {
  it('returns ok', () => {
    const controller = new HealthCheckController();
    expect(controller.check()).toBe('ok');
  });
});

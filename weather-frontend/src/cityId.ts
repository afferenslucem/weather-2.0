export function parseCityId(value: unknown): number | undefined {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return

  const cityId = Number(value)
  if (cityId >= 1 && cityId <= 2_147_483_647) return cityId
}

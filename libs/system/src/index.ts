export type HealthSnapshot = Readonly<{
  status: 'ok';
  checkedAt: Date;
}>;

export function checkSystemHealth(
  now: () => Date = () => new Date(),
): HealthSnapshot {
  return { status: 'ok', checkedAt: now() };
}

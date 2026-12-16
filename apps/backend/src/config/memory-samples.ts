import { Logger } from '@nestjs/common';
import { readFileSync } from 'node:fs';

function readCgroupMemory() {
  try {
    const stat = readFileSync('/sys/fs/cgroup/memory.stat', 'utf8');
    const fields = Object.fromEntries(
      [...stat.matchAll(/^(anon|file|inactive_file|kernel) (\d+)$/gm)].map(
        ([, name, bytes]) => [name, Number(bytes)],
      ),
    );
    return {
      current: Number(readFileSync('/sys/fs/cgroup/memory.current', 'utf8')),
      ...fields,
    };
  } catch {
    return null;
  }
}

export function startMemorySamples() {
  const until = Date.parse(process.env.API_MEMORY_SAMPLE_UNTIL ?? '');
  if (!Number.isFinite(until) || until <= Date.now()) return;

  const sample = () => {
    if (Date.now() >= until) {
      clearInterval(timer);
      return;
    }
    Logger.log(
      JSON.stringify({
        process: process.memoryUsage(),
        cgroup: readCgroupMemory(),
      }),
      'Memory samples (bytes)',
    );
  };
  const timer = setInterval(sample, 60_000).unref();
  sample();
}

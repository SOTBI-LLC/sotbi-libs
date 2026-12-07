import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

async function setup(t) {
  const directory = await mkdtemp(join(tmpdir(), 'sotbi-dashboard-contract-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, 'scripts'));
  await mkdir(join(directory, 'models/src/lib'), { recursive: true });

  const script = join(directory, 'scripts/generate-dashboard-contract.mjs');
  await copyFile(
    new URL('./generate-dashboard-contract.mjs', import.meta.url),
    script,
  );
  await copyFile(
    new URL('../.prettierrc', import.meta.url),
    join(directory, '.prettierrc'),
  );
  await symlink(
    fileURLToPath(new URL('../node_modules', import.meta.url)),
    join(directory, 'node_modules'),
    'dir',
  );
  const swagger = join(directory, 'swagger.json');
  return {
    swagger,
    output: join(directory, 'models/src/lib/costs-dashboard.ts'),
    run: (...args) =>
      spawnSync(process.execPath, [script, ...args], {
        encoding: 'utf8',
        timeout: 10_000,
      }),
  };
}

test('generates typed dashboard declarations and fingerprints the Swagger input', async (t) => {
  const { swagger, output, run } = await setup(t);
  const input = JSON.stringify({
    definitions: {
      'model.Unrelated': { properties: { unsupported: { type: 'object' } } },
      'model.DashboardV2Pagination': {
        properties: {
          next_cursor: { type: 'string' },
          has_more: { type: 'boolean' },
        },
      },
      'model.DashboardV2Overview': {
        properties: {
          pages: {
            type: 'array',
            items: { $ref: '#/definitions/model.DashboardV2Pagination' },
          },
          allocation: { type: 'number' },
          work_minutes: {
            type: 'integer',
            description: 'Minutes */ inclusive',
          },
          scope: { type: 'string', enum: ['internal', 'external'] },
        },
      },
    },
  });
  await writeFile(swagger, input);

  const result = run(swagger);
  assert.equal(result.status, 0, result.stderr);
  const generated = await readFile(output, 'utf8');
  assert.ok(
    generated.includes(
      `// SHA256: ${createHash('sha256').update(input).digest('hex')}`,
    ),
  );
  assert.doesNotMatch(generated, /Unrelated/);
  assert.match(generated, /export interface DashboardPagination\s*{/);
  assert.match(generated, /next_cursor\?: string;/);
  assert.match(generated, /has_more: boolean;/);
  assert.match(generated, /export interface DashboardOverview\s*{/);
  assert.match(generated, /pages: DashboardPagination\[\];/);
  assert.match(generated, /allocation\?: number;/);
  assert.match(
    generated,
    /\/\*\* Minutes \* \/ inclusive \*\/\s+work_minutes: number;/,
  );
  assert.match(generated, /scope: 'internal' \| 'external';/);
});

test('rejects unsupported dashboard schemas without replacing existing output', async (t) => {
  const { swagger, output, run } = await setup(t);
  const previous = '// Previous contract\n';
  await writeFile(output, previous);
  await writeFile(
    swagger,
    JSON.stringify({
      definitions: {
        'model.DashboardV2Overview': {
          properties: { totals: { type: 'object' } },
        },
      },
    }),
  );

  const result = run(swagger);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /Неизвестная схема: \{"type":"object"\}/);
  assert.equal(await readFile(output, 'utf8'), previous);
});

test('requires a Swagger path', async (t) => {
  const { run } = await setup(t);

  const result = run();
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /cost-dashboard\/swagger\.json/);
});

import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { format, resolveConfig } from 'prettier';

// Генератор моделей ответа дашборда из Swagger BH-1902.
const source = process.argv[2];
if (!source)
  throw new Error(
    'Укажите путь к sotbisrv/api/openapi/cost-dashboard/swagger.json',
  );
const bytes = readFileSync(source);
const { definitions } = JSON.parse(bytes);
const prefix = 'model.DashboardV2';
const name = (value) => value.replace(prefix, 'Dashboard');
// Swagger v2 не отмечает Go omitempty: опциональность фиксируем по JSON-тегам DTO.
const optional = {
  AppliedFilters: ['projects', 'debtors', 'users', 'departments', 'units'],
  Pagination: ['next_cursor'],
  Overview: ['allocation'],
  ProjectItem: ['allocation'],
  ProjectTotals: ['allocation'],
  EmployeeItem: ['unit_id', 'unit_name', 'last_record_date', 'allocation'],
  EmployeeTotals: ['allocation'],
  MonthSlice: ['allocation'],
  AllocationRow: ['source_record_ids'],
  ProjectDetails: ['allocation_explanation'],
  EmployeeDetails: ['allocation_explanation'],
  Record: ['description'],
};
function typeOf(schema) {
  if (schema.$ref) return name(schema.$ref.split('/').at(-1));
  if (schema.enum)
    return schema.enum.map((value) => JSON.stringify(value)).join(' | ');
  if (schema.type === 'array') return `(${typeOf(schema.items)})[]`;
  if (schema.type === 'integer' || schema.type === 'number') return 'number';
  if (schema.type === 'string' || schema.type === 'boolean') return schema.type;
  throw new Error(`Неизвестная схема: ${JSON.stringify(schema)}`);
}
let result = `// Сгенерировано из Swagger BH-1902; не редактировать вручную.\n// SHA256: ${createHash('sha256').update(bytes).digest('hex')}\n\n`;
for (const [key, definition] of Object.entries(definitions)) {
  if (!key.startsWith(prefix)) continue;
  result += `export interface ${name(key)} {\n`;
  for (const [field, schema] of Object.entries(definition.properties)) {
    if (schema.description)
      result += `  /** ${schema.description.replaceAll('*/', '* /')} */\n`;
    const suffix = optional[key.slice(prefix.length)]?.includes(field)
      ? '?'
      : '';
    result += `  ${field}${suffix}: ${typeOf(schema)};\n`;
  }
  result += '}\n\n';
}
const target = fileURLToPath(
  new URL('../models/src/lib/costs-dashboard.ts', import.meta.url),
);
writeFileSync(
  target,
  await format(result, { ...(await resolveConfig(target)), filepath: target }),
);

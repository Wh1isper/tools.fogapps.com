import { parser } from '@lezer/python';

type Obj = Record<string, unknown>;
export type SchemaErrorCode =
  | 'expectedObject'
  | 'onlyScalarOrArrayDefaults'
  | 'invalidJsonSchema'
  | 'unsupportedReference'
  | 'referenceNotFound'
  | 'nestedConstraint'
  | 'unsupportedKeyword'
  | 'keywordNotSupportedForType'
  | 'unsupportedRefSibling'
  | 'anyOfMinTwo'
  | 'combiningTypeAndAnyOf'
  | 'unionBranchConstraints'
  | 'typeArrayConstraints'
  | 'invalidTypeArray'
  | 'arrayNeedsItems'
  | 'unsupportedOrMissingType'
  | 'cyclicReferences'
  | 'referenceMustTargetObject'
  | 'schemaValuedAdditionalProperties'
  | 'modelLevelUnsupported'
  | 'mustBeString'
  | 'invalidRequired'
  | 'requiresNumeric'
  | 'requiresStringType'
  | 'mustBeNonnegativeInt'
  | 'appliesOnlyToArrays'
  | 'multilineTripleQuoted'
  | 'unsupportedPythonLiteral'
  | 'pythonSyntaxError'
  | 'unsupportedImport'
  | 'unsupportedTopLevel'
  | 'onlyDirectBaseModel'
  | 'docstringMustBeString'
  | 'duplicateModelConfig'
  | 'invalidConfigDictArg'
  | 'unsupportedConfigDictArg'
  | 'unsupportedClassStatement'
  | 'noBaseModelFound'
  | 'unsupportedTypeAnnotation'
  | 'cyclicModels'
  | 'unsupportedField'
  | 'unsupportedAssignment'
  | 'fieldKeywordArgsOnly'
  | 'fieldAliasMustBeString'
  | 'duplicateFieldDefault'
  | 'fieldRequiresStringOrList'
  | 'fieldPatternRequiresString'
  | 'unsupportedFieldArg'
  | 'duplicateAlias';

export class SchemaError extends Error {
  readonly code: SchemaErrorCode;
  readonly params?: Record<string, string | number>;

  constructor(
    code: SchemaErrorCode,
    message: string,
    params?: Record<string, string | number>,
  ) {
    super(message);
    this.name = 'SchemaError';
    this.code = code;
    this.params = params;
  }
}

export type SchemaWarningItem =
  | { code: 'pydanticCoerce' }
  | { code: 'pydanticRuntime' }
  | { code: 'docstringWhitespace'; target: string }
  | { code: 'optionalWithoutDefault'; target: string }
  | { code: 'requiredDefault'; target: string }
  | { code: 'unusedDefinition'; target: string }
  | { code: 'ignoresExtra'; target: string }
  | { code: 'unreferencedModel'; target: string };
export type Conversion = {
  output: string;
  warnings: string[];
  warningItems: SchemaWarningItem[];
};
const keywords = new Set(
  'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(
    ' ',
  ),
);
const obj = (v: unknown, where: string): Obj => {
  if (!v || typeof v !== 'object' || Array.isArray(v))
    throw new SchemaError('expectedObject', `${where}: expected an object.`, {
      target: where,
    });
  return v as Obj;
};
const reservedFields = new Set([
  'model_config',
  'model_fields',
  'str',
  'int',
  'float',
  'bool',
  'list',
  'dict',
  'Field',
  'BaseModel',
  'ConfigDict',
  'schema',
  'json',
  'copy',
  'validate',
]);
const pyName = (s: string) =>
  /^[A-Za-z_][A-Za-z0-9_]*$/.test(s) &&
  !keywords.has(s) &&
  !s.startsWith('_') &&
  !s.startsWith('model_') &&
  !reservedFields.has(s);
const literal = (v: unknown): string => {
  if (v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'string') return JSON.stringify(v);
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  if (Array.isArray(v)) return `[${v.map(literal).join(', ')}]`;
  throw new SchemaError(
    'onlyScalarOrArrayDefaults',
    'Only JSON scalar or array defaults are supported.',
  );
};
const fieldKeys: Record<string, string> = {
  minimum: 'ge',
  maximum: 'le',
  exclusiveMinimum: 'gt',
  exclusiveMaximum: 'lt',
  multipleOf: 'multiple_of',
  minLength: 'min_length',
  maxLength: 'max_length',
  minItems: 'min_length',
  maxItems: 'max_length',
  pattern: 'pattern',
  description: 'description',
  title: 'title',
};
const inverseKeys: Record<string, string> = {
  ge: 'minimum',
  le: 'maximum',
  gt: 'exclusiveMinimum',
  lt: 'exclusiveMaximum',
  multiple_of: 'multipleOf',
  min_length: 'minLength',
  max_length: 'maxLength',
  pattern: 'pattern',
  description: 'description',
  title: 'title',
};
const schemaKeys = new Set([
  '$schema',
  '$defs',
  'definitions',
  '$ref',
  'type',
  'properties',
  'required',
  'items',
  'anyOf',
  'additionalProperties',
  'default',
  ...Object.keys(fieldKeys),
]);

export function schemaToPython(input: string): Conversion {
  let root: Obj;
  try {
    root = obj(JSON.parse(input), 'Root');
  } catch (e) {
    if (e instanceof SchemaError) throw e;
    const detail = e instanceof Error ? e.message : String(e);
    throw new SchemaError(
      'invalidJsonSchema',
      `Invalid JSON Schema: ${detail}`,
      { detail },
    );
  }
  const warnings: string[] = [
    'Pydantic may coerce input types, use a different regex engine, and output a different JSON Schema. Review validation behavior and defaults before use.',
  ];
  const warningItems: SchemaWarningItem[] = [{ code: 'pydanticCoerce' }];
  const defs: string[] = [];
  const names = new Set<string>(['BaseModel', 'Field', 'ConfigDict']);
  const active = new Set<Obj>();
  const done = new Map<Obj, string>();
  const unique = (raw: string) => {
    let name =
      raw.replace(/[^A-Za-z0-9_]/g, '_').replace(/^([^A-Za-z])/, 'Model_$1') ||
      'Model';
    name = name[0].toUpperCase() + name.slice(1);
    if (keywords.has(name)) name += 'Model';
    const base = name;
    let i = 2;
    while (names.has(name)) name = `${base}${i++}`;
    names.add(name);
    return name;
  };
  const resolve = (ref: unknown): Obj => {
    if (
      typeof ref !== 'string' ||
      !/^#\/(\$defs|definitions)\/[^/]+$/.test(ref)
    )
      throw new SchemaError(
        'unsupportedReference',
        `Unsupported reference ${String(ref)}: only local #/$defs/name or #/definitions/name references are supported.`,
        { ref: String(ref) },
      );
    const parts = ref
      .slice(2)
      .split('/')
      .map((x) => x.replace(/~1/g, '/').replace(/~0/g, '~'));
    const table = obj(root[parts[0]], parts[0]);
    if (!(parts[1] in table))
      throw new SchemaError('referenceNotFound', `Reference not found: ${ref}`, {
        ref,
      });
    return obj(table[parts[1]], ref);
  };
  const typeOf = (s: Obj, hint: string, fieldLevel = false): string => {
    if (!fieldLevel && s.type !== 'object') {
      const nested = Object.keys(s).find(
        (key) => key === 'default' || key in fieldKeys,
      );
      if (nested)
        throw new SchemaError(
          'nestedConstraint',
          `${hint}: nested ${nested} cannot be represented; move the constraint to a model field or convert manually.`,
          { target: hint, keyword: nested },
        );
    }
    for (const k of Object.keys(s))
      if (!schemaKeys.has(k))
        throw new SchemaError(
          'unsupportedKeyword',
          `${hint}: unsupported keyword ${k}; remove it or convert manually.`,
          { target: hint, keyword: k },
        );
    const allowedForType = new Set([
      'type',
      'default',
      ...Object.keys(fieldKeys),
    ]);
    if (s.type === 'object')
      [
        'properties',
        'required',
        'additionalProperties',
        '$defs',
        'definitions',
        '$schema',
      ].forEach((k) => allowedForType.add(k));
    if (s.type === 'array') allowedForType.add('items');
    if ('anyOf' in s) allowedForType.add('anyOf');
    if ('$ref' in s) allowedForType.add('$ref');
    for (const k of Object.keys(s))
      if (!allowedForType.has(k))
        throw new SchemaError(
          'keywordNotSupportedForType',
          `${hint}: keyword ${k} is not supported for this type.`,
          { target: hint, keyword: k },
        );
    if ('$ref' in s) {
      if (
        Object.keys(s).some(
          (key) => !['$ref', 'title', 'description', 'default'].includes(key),
        )
      )
        throw new SchemaError(
          'unsupportedRefSibling',
          `${hint}: unsupported $ref sibling; convert manually.`,
          { target: hint },
        );
      return model(resolve(s.$ref), hint);
    }
    if ('anyOf' in s) {
      if (!Array.isArray(s.anyOf) || s.anyOf.length < 2)
        throw new SchemaError(
          'anyOfMinTwo',
          `${hint}: anyOf needs at least two alternatives.`,
          { target: hint },
        );
      if ('type' in s)
        throw new SchemaError(
          'combiningTypeAndAnyOf',
          `${hint}: combining type and anyOf is unsupported.`,
          { target: hint },
        );
      return s.anyOf
        .map((x, i) => {
          const branch = obj(x, `${hint}.anyOf[${i}]`);
          if (Object.keys(branch).some((k) => k !== 'type' && k !== '$ref'))
            throw new SchemaError(
              'unionBranchConstraints',
              `${hint}: constraints within union alternatives are not supported.`,
              { target: hint },
            );
          return typeOf(branch, hint);
        })
        .join(' | ');
    }
    if (Array.isArray(s.type)) {
      if (Object.keys(s).some((k) => k !== 'type' && k !== 'default'))
        throw new SchemaError(
          'typeArrayConstraints',
          `${hint}: constraints on type arrays are not supported; use anyOf.`,
          { target: hint },
        );
      if (s.type.length < 2 || s.type.some((x) => typeof x !== 'string'))
        throw new SchemaError('invalidTypeArray', `${hint}: invalid type array.`, {
          target: hint,
        });
      return s.type.map((t) => typeOf({ type: t }, hint)).join(' | ');
    }
    switch (s.type) {
      case 'string':
        return 'str';
      case 'integer':
        return 'int';
      case 'number':
        return 'float';
      case 'boolean':
        return 'bool';
      case 'null':
        return 'None';
      case 'array':
        if (!s.items)
          throw new SchemaError(
            'arrayNeedsItems',
            `${hint}: arrays need an items schema.`,
            { target: hint },
          );
        return `list[${typeOf(obj(s.items, `${hint}.items`), hint + 'Item')}]`;
      case 'object':
        return model(s, hint);
      default:
        throw new SchemaError(
          'unsupportedOrMissingType',
          `${hint}: unsupported or missing type; specify a supported type.`,
          { target: hint },
        );
    }
  };
  const model = (s: Obj, hint: string): string => {
    if (active.has(s))
      throw new SchemaError(
        'cyclicReferences',
        `${hint}: cyclic references are not supported.`,
        { target: hint },
      );
    const prev = done.get(s);
    if (prev) return prev;
    if (s.type !== 'object')
      throw new SchemaError(
        'referenceMustTargetObject',
        `${hint}: references must target object models.`,
        { target: hint },
      );
    for (const k of Object.keys(s))
      if (!schemaKeys.has(k))
        throw new SchemaError(
          'unsupportedKeyword',
          `${hint}: unsupported keyword ${k}.`,
          { target: hint, keyword: k },
        );
    if (
      s.additionalProperties !== undefined &&
      typeof s.additionalProperties !== 'boolean'
    )
      throw new SchemaError(
        'schemaValuedAdditionalProperties',
        `${hint}: schema-valued additionalProperties is not supported.`,
        { target: hint },
      );
    for (const k of Object.keys(s))
      if (
        ![
          'type',
          'properties',
          'required',
          'additionalProperties',
          '$defs',
          'definitions',
          '$schema',
          'title',
          'description',
        ].includes(k)
      )
        throw new SchemaError(
          'modelLevelUnsupported',
          `${hint}: model-level ${k} is not supported; remove it or convert manually.`,
          { target: hint, keyword: k },
        );
    for (const key of ['title', 'description']) {
      if (key in s && typeof s[key] !== 'string')
        throw new SchemaError('mustBeString', `${hint}: ${key} must be a string.`, {
          target: hint,
          keyword: key,
        });
    }
    if (
      typeof s.description === 'string' &&
      (s.description !== s.description.trim() || /[\r\n]/.test(s.description))
    ) {
      warnings.push(
        `${hint}: Pydantic normalizes whitespace in model docstrings; description whitespace may change.`,
      );
      warningItems.push({ code: 'docstringWhitespace', target: hint });
    }
    const props = obj(s.properties ?? {}, `${hint}.properties`);
    const required = s.required ?? [];
    if (
      !Array.isArray(required) ||
      required.some((x) => typeof x !== 'string' || !(x in props)) ||
      new Set(required).size !== required.length
    )
      throw new SchemaError(
        'invalidRequired',
        `${hint}: required must list distinct declared properties.`,
        { target: hint },
      );
    const name = unique(hint);
    active.add(s);
    done.set(s, name);
    const fields: string[] = [];
    const used = new Set<string>();
    for (const [key, raw] of Object.entries(props)) {
      const p = obj(raw, `${hint}.${key}`);
      const typ = typeOf(p, key, true);
      let id = pyName(key)
        ? key
        : key
            .replace(/[^A-Za-z0-9_]/g, '_')
            .replace(/^([^A-Za-z])/, 'field_$1');
      if (!pyName(id)) id = `field_${id.replace(/^_+/, '')}`;
      const base = id;
      let i = 2;
      while (used.has(id)) id = `${base}_${i++}`;
      used.add(id);
      const args: string[] = [];
      if (!required.includes(key)) {
        if ('default' in p) args.push(`default=${literal(p.default)}`);
        else {
          args.push('default=None');
          warnings.push(
            `${hint}.${key}: optional without a default becomes default=None; omission and null are not equivalent.`,
          );
          warningItems.push({ code: 'optionalWithoutDefault', target: `${hint}.${key}` });
        }
      } else if ('default' in p) {
        warnings.push(
          `${hint}.${key}: required schema default is an annotation only; it is not emitted as a Pydantic default.`,
        );
        warningItems.push({ code: 'requiredDefault', target: `${hint}.${key}` });
      }
      if (id !== key) args.push(`alias=${literal(key)}`);
      for (const [k, mapped] of Object.entries(fieldKeys))
        if (k in p) {
          if (
            [
              'minimum',
              'maximum',
              'exclusiveMinimum',
              'exclusiveMaximum',
              'multipleOf',
            ].includes(k) &&
            (!['integer', 'number'].includes(String(p.type)) ||
              typeof p[k] !== 'number')
          )
            throw new SchemaError(
              'requiresNumeric',
              `${hint}.${key}: ${k} requires a numeric type and value.`,
              { target: `${hint}.${key}`, keyword: k },
            );
          if (
            ['minLength', 'maxLength', 'pattern'].includes(k) &&
            p.type !== 'string'
          )
            throw new SchemaError(
              'requiresStringType',
              `${hint}.${key}: ${k} requires a string type.`,
              { target: `${hint}.${key}`, keyword: k },
            );
          if (
            ['minLength', 'maxLength', 'minItems', 'maxItems'].includes(k) &&
            (!Number.isInteger(p[k]) || (p[k] as number) < 0)
          )
            throw new SchemaError(
              'mustBeNonnegativeInt',
              `${hint}.${key}: ${k} must be a nonnegative integer.`,
              { target: `${hint}.${key}`, keyword: k },
            );
          if (
            ['pattern', 'title', 'description'].includes(k) &&
            typeof p[k] !== 'string'
          )
            throw new SchemaError(
              'mustBeString',
              `${hint}.${key}: ${k} must be a string.`,
              { target: `${hint}.${key}`, keyword: k },
            );
          if ((k === 'minItems' || k === 'maxItems') && p.type !== 'array')
            throw new SchemaError(
              'appliesOnlyToArrays',
              `${hint}.${key}: ${k} applies only to arrays.`,
              { target: `${hint}.${key}`, keyword: k },
            );
          args.push(`${mapped}=${literal(p[k])}`);
        }
      fields.push(
        `    ${id}: ${typ}${args.length ? ` = Field(${args.join(', ')})` : ''}`,
      );
    }
    active.delete(s);
    const title = 'title' in s ? `, title=${literal(s.title)}` : '';
    const description =
      'description' in s ? `    ${literal(s.description)}\n` : '';
    defs.push(
      `class ${name}(BaseModel):\n${description}    model_config = ConfigDict(extra=${literal(s.additionalProperties === false ? 'forbid' : 'allow')}${title})\n${fields.length ? fields.join('\n') : '    pass'}`,
    );
    return name;
  };
  model(root, 'Model');
  for (const container of ['$defs', 'definitions'])
    if (root[container] !== undefined)
      for (const [key, value] of Object.entries(
        obj(root[container], container),
      ))
        if (!done.has(obj(value, `${container}.${key}`))) {
          warnings.push(
            `${container}.${key}: unused definition was not emitted.`,
          );
          warningItems.push({ code: 'unusedDefinition', target: `${container}.${key}` });
        }
  return {
    output: `from pydantic import BaseModel, ConfigDict, Field\n\n\n${defs.join('\n\n\n')}\n`,
    warnings,
    warningItems,
  };
}

function splitTop(s: string, separator: string): string[] {
  let level = 0,
    quote = '',
    escape = false,
    start = 0;
  const out: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (escape) escape = false;
      else if (c === '\\') escape = true;
      else if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if ('([{'.includes(c)) level++;
    else if (')]}'.includes(c)) level--;
    else if (c === separator && level === 0) {
      out.push(s.slice(start, i).trim());
      start = i + 1;
    }
  }
  out.push(s.slice(start).trim());
  return out;
}
function parseLiteral(s: string): unknown {
  s = s.trim();
  if (
    (s.startsWith('"""') && s.endsWith('"""')) ||
    s.startsWith(') && s.endsWith(')
  ) {
    const text = s.slice(3, -3);
    if (text.includes('\\') || text.includes('\n') || text.includes('\r'))
      throw new SchemaError(
        'multilineTripleQuoted',
        'Multiline or escaped triple-quoted strings are not supported; use a simple quoted string.',
      );
    return text;
  }
  if (s === 'None') return null;
  if (s === 'True') return true;
  if (s === 'False') return false;
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(s)) return Number(s);
  if (/^"(?:[^"\\]|\\.)*"$/.test(s)) {
    try {
      return JSON.parse(s);
    } catch {
      /* report below */
    }
  }
  if (/^'(?:[^'\\]|\\['\\])*'$/.test(s))
    return s.slice(1, -1).replace(/\\(['\\])/g, '$1');
  if (s.startsWith('[') && s.endsWith(']')) {
    const body = s.slice(1, -1).trim();
    return body ? splitTop(body, ',').map(parseLiteral) : [];
  }
  throw new SchemaError(
    'unsupportedPythonLiteral',
    `Unsupported Python literal: ${s}; use a static JSON-like literal.`,
    { literal: s },
  );
}

export function pythonToSchema(input: string): Conversion {
  const tree = parser.parse(input);
  if (tree.toString().includes('⚠'))
    throw new SchemaError(
      'pythonSyntaxError',
      'Python syntax error; fix the highlighted source before conversion.',
    );
  const warnings = [
    'Pydantic runtime coercion, validators and serializer behavior are not represented by JSON Schema.',
  ];
  const warningItems: SchemaWarningItem[] = [{ code: 'pydanticRuntime' }];
  const classes = new Map<
    string,
    { fields: string[]; extra: boolean; title?: string; description?: string }
  >();
  const root = tree.topNode;
  for (let node = root.firstChild; node; node = node.nextSibling) {
    const text = input.slice(node.from, node.to);
    if (node.name === 'Comment') continue;
    if (node.name === 'ImportStatement') {
      if (
        !/^from (?:pydantic|typing) import [A-Za-z_, ]+$/.test(text) ||
        text
          .split(' import ')[1]
          .split(',')
          .some(
            (x) =>
              ![
                'BaseModel',
                'Field',
                'ConfigDict',
                'Optional',
                'Union',
                'List',
              ].includes(x.trim()),
          )
      )
        throw new SchemaError('unsupportedImport', `Unsupported import: ${text}`, {
          statement: text,
        });
      continue;
    }
    if (node.name !== 'ClassDefinition')
      throw new SchemaError(
        'unsupportedTopLevel',
        `Unsupported top-level Python: ${text.slice(0, 80)}. Only imports and BaseModel classes are supported.`,
        { snippet: text.slice(0, 80) },
      );
    const nameNode = node.getChild('VariableName');
    const args = node.getChild('ArgList');
    const body = node.getChild('Body');
    const name = nameNode && input.slice(nameNode.from, nameNode.to);
    if (
      !name ||
      !args ||
      input.slice(args.from, args.to) !== '(BaseModel)' ||
      !body ||
      classes.has(name)
    )
      throw new SchemaError(
        'onlyDirectBaseModel',
        'Only uniquely named direct BaseModel subclasses are supported.',
      );
    const fields: string[] = [];
    let extra = true;
    let configured = false;
    let title: string | undefined;
    let description: string | undefined;
    let seenStatement = false;
    for (let child = body.firstChild; child; child = child.nextSibling) {
      if (child.name === ':' || child.name === 'Comment') continue;
      const line = input.slice(child.from, child.to);
      if (!seenStatement && child.name === 'ExpressionStatement') {
        const value = parseLiteral(line);
        if (typeof value !== 'string')
          throw new SchemaError(
            'docstringMustBeString',
            `${name}: class docstring must be a string.`,
            { target: name },
          );
        description = value;
        seenStatement = true;
        continue;
      }
      seenStatement = true;
      if (line === 'pass') continue;
      const config = /^model_config\s*=\s*ConfigDict\((.*)\)$/s.exec(line);
      if (config) {
        if (configured)
          throw new SchemaError(
            'duplicateModelConfig',
            `${name}: duplicate model_config.`,
            { target: name },
          );
        configured = true;
        const parts = config[1].trim() ? splitTop(config[1], ',') : [];
        const seen = new Set<string>();
        for (const part of parts) {
          const kv = splitTop(part, '=');
          if (kv.length !== 2 || seen.has(kv[0]))
            throw new SchemaError(
              'invalidConfigDictArg',
              `${name}: invalid ConfigDict argument ${part}.`,
              { target: name, arg: part },
            );
          seen.add(kv[0]);
          const value = parseLiteral(kv[1]);
          if (kv[0] === 'extra' && (value === 'allow' || value === 'forbid'))
            extra = value === 'allow';
          else if (kv[0] === 'title' && typeof value === 'string')
            title = value;
          else
            throw new SchemaError(
              'unsupportedConfigDictArg',
              `${name}: unsupported ConfigDict argument ${part}.`,
              { target: name, arg: part },
            );
        }
        if (!seen.has('extra')) {
          warnings.push(
            `${name}: Pydantic ignores extra fields by default; JSON Schema allows them but does not express discarding them.`,
          );
          warningItems.push({ code: 'ignoresExtra', target: name });
        }
        continue;
      }
      if (child.name !== 'AssignStatement' || !child.getChild('TypeDef'))
        throw new SchemaError(
          'unsupportedClassStatement',
          `${name}: unsupported class statement ${line.slice(0, 80)}.`,
          { target: name, snippet: line.slice(0, 80) },
        );
      fields.push(line);
    }
    if (!configured) {
      warnings.push(
        `${name}: Pydantic ignores extra fields by default; JSON Schema allows them but does not express discarding them.`,
      );
      warningItems.push({ code: 'ignoresExtra', target: name });
    }
    classes.set(name, { fields, extra, title, description });
  }
  if (!classes.size)
    throw new SchemaError(
      'noBaseModelFound',
      'No direct BaseModel class found.',
    );
  const visiting = new Set<string>();
  const done = new Map<string, Obj>();
  const schemaType = (source: string): Obj => {
    const s = source.trim();
    const union = splitTop(s, '|');
    if (union.length > 1) return { anyOf: union.map(schemaType) };
    const opt = /^Optional\[(.*)\]$/.exec(s);
    if (opt) return { anyOf: [schemaType(opt[1]), { type: 'null' }] };
    const un = /^Union\[(.*)\]$/.exec(s);
    if (un) return { anyOf: splitTop(un[1], ',').map(schemaType) };
    const list = /^(?:list|List)\[(.*)\]$/.exec(s);
    if (list) return { type: 'array', items: schemaType(list[1]) };
    const primitives: Record<string, string> = {
      str: 'string',
      int: 'integer',
      float: 'number',
      bool: 'boolean',
      None: 'null',
    };
    if (s in primitives) return { type: primitives[s] };
    if (classes.has(s)) {
      build(s);
      return { $ref: `#/$defs/${s}` };
    }
    throw new SchemaError(
      'unsupportedTypeAnnotation',
      `Unsupported type annotation: ${s}. Use primitive, list, union, or a declared model.`,
      { annotation: s },
    );
  };
  const build = (name: string): Obj => {
    if (visiting.has(name))
      throw new SchemaError(
        'cyclicModels',
        `${name}: cyclic models are unsupported.`,
        { target: name },
      );
    const cached = done.get(name);
    if (cached) return cached;
    const c = classes.get(name)!;
    visiting.add(name);
    const properties: Obj = {};
    const required: string[] = [];
    for (const line of c.fields) {
      const m = /^([A-Za-z][A-Za-z0-9_]*)\s*:\s*(.+)$/.exec(line);
      if (!m)
        throw new SchemaError(
          'unsupportedField',
          `${name}: unsupported field ${line}.`,
          { target: name, line },
        );
      const assignment = splitTop(m[2], '=');
      if (assignment.length > 2)
        throw new SchemaError(
          'unsupportedAssignment',
          `${name}.${m[1]}: unsupported assignment.`,
          { target: `${name}.${m[1]}` },
        );
      const prop = schemaType(assignment[0]);
      let key = m[1],
        hasDefault = false;
      if (assignment.length === 2) {
        const value = assignment[1];
        const field = /^Field\((.*)\)$/.exec(value);
        if (field) {
          const parts = field[1].trim() ? splitTop(field[1], ',') : [];
          for (const [index, part] of parts.entries()) {
            if (part === '...' && index === 0) continue;
            const kv = splitTop(part, '=');
            if (kv.length !== 2)
              throw new SchemaError(
                'fieldKeywordArgsOnly',
                `${name}.${key}: Field accepts supported keyword arguments only.`,
                { target: `${name}.${key}` },
              );
            const [k, v] = kv;
            if (k === 'alias') {
              const alias = parseLiteral(v);
              if (typeof alias !== 'string')
                throw new SchemaError(
                  'fieldAliasMustBeString',
                  'Field alias must be a string.',
                );
              key = alias;
            } else if (k === 'default') {
              if (parts[0] === '...')
                throw new SchemaError(
                  'duplicateFieldDefault',
                  `${name}.${key}: duplicate Field default.`,
                  { target: `${name}.${key}` },
                );
              if (v !== '...') {
                prop.default = parseLiteral(v);
                hasDefault = true;
              }
            } else if (k in inverseKeys) {
              const parsed = parseLiteral(v);
              if (
                ['ge', 'le', 'gt', 'lt', 'multiple_of'].includes(k) &&
                (!['integer', 'number'].includes(String(prop.type)) ||
                  typeof parsed !== 'number')
              )
                throw new SchemaError(
                  'requiresNumeric',
                  `${name}.${key}: ${k} requires a numeric annotation and value.`,
                  { target: `${name}.${key}`, keyword: k },
                );
              if (
                ['min_length', 'max_length'].includes(k) &&
                (!['string', 'array'].includes(String(prop.type)) ||
                  !Number.isInteger(parsed) ||
                  (parsed as number) < 0)
              )
                throw new SchemaError(
                  'fieldRequiresStringOrList',
                  `${name}.${key}: ${k} requires a string or list and a nonnegative integer.`,
                  { target: `${name}.${key}`, keyword: k },
                );
              if (
                k === 'pattern' &&
                (prop.type !== 'string' || typeof parsed !== 'string')
              )
                throw new SchemaError(
                  'fieldPatternRequiresString',
                  `${name}.${key}: pattern requires a string annotation and value.`,
                  { target: `${name}.${key}` },
                );
              if (
                ['description', 'title'].includes(k) &&
                typeof parsed !== 'string'
              )
                throw new SchemaError(
                  'mustBeString',
                  `${name}.${key}: ${k} requires a string.`,
                  { target: `${name}.${key}`, keyword: k },
                );
              const target =
                (k === 'min_length' || k === 'max_length') &&
                prop.type === 'array'
                  ? k === 'min_length'
                    ? 'minItems'
                    : 'maxItems'
                  : inverseKeys[k];
              prop[target] = parsed;
            } else
              throw new SchemaError(
                'unsupportedFieldArg',
                `${name}.${key}: unsupported Field argument ${k}.`,
                { target: `${name}.${key}`, keyword: k },
              );
          }
        } else {
          prop.default = parseLiteral(value);
          hasDefault = true;
        }
      }
      if (key in properties)
        throw new SchemaError('duplicateAlias', `${name}: duplicate alias ${key}.`, {
          target: name,
          alias: key,
        });
      properties[key] = prop;
      if (!hasDefault) required.push(key);
    }
    visiting.delete(name);
    const result: Obj = {
      type: 'object',
      properties,
      additionalProperties: c.extra,
    };
    if (required.length) result.required = required;
    if (c.title !== undefined) result.title = c.title;
    if (c.description !== undefined) result.description = c.description;
    done.set(name, result);
    return result;
  };
  const modelName = Array.from(classes.keys()).at(-1)!;
  const result = build(modelName);
  for (const name of classes.keys())
    if (!done.has(name)) {
      warnings.push(
        `${name}: unreferenced model was not emitted; the last class is the root.`,
      );
      warningItems.push({ code: 'unreferencedModel', target: name });
    }
  const defs: Obj = {};
  for (const [k, v] of done) if (k !== modelName) defs[k] = v;
  if (Object.keys(defs).length) result.$defs = defs;
  return { output: JSON.stringify(result, null, 2), warnings, warningItems };
}

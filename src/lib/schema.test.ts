import { expect, test } from 'vitest';
import { SchemaError, pythonToSchema, schemaToPython } from './schema';

test('converts nested models, aliases, constraints and nullable defaults in both directions', () => {
  const schema = {
    type: 'object',
    properties: {
      'display-name': { type: 'string', minLength: 2 },
      age: { anyOf: [{ type: 'integer' }, { type: 'null' }], default: null },
      address: { $ref: '#/$defs/Address' },
    },
    required: ['display-name', 'address'],
    additionalProperties: false,
    $defs: {
      Address: {
        type: 'object',
        properties: { city: { type: 'string' } },
        required: ['city'],
        additionalProperties: false,
      },
    },
  };
  const py = schemaToPython(JSON.stringify(schema));
  expect(py.output).toContain('alias="display-name"');
  expect(py.output).toContain('min_length=2');
  expect(py.output).toContain('int | None');
  const roundtrip = JSON.parse(pythonToSchema(py.output).output);
  expect(roundtrip.properties['display-name']).toEqual({
    type: 'string',
    minLength: 2,
  });
  expect(roundtrip.properties.age.default).toBe(null);
  expect(roundtrip.$defs.Address.properties.city.type).toBe('string');
});
test('converts authored static Pydantic with arrays and Field', () => {
  const result = pythonToSchema(
    'from pydantic import BaseModel, Field\n\nclass Product(BaseModel):\n    tags: list[str] = Field(default=["new"], min_length=1)\n    price: float = Field(ge=0)\n',
  );
  const schema = JSON.parse(result.output);
  expect(schema.properties.tags).toEqual({
    type: 'array',
    items: { type: 'string' },
    default: ['new'],
    minItems: 1,
  });
  expect(schema.required).toEqual(['price']);
  expect(schema.properties.price.minimum).toBe(0);
});
test('rejects unsupported and dynamic constructs instead of evaluating them', () => {
  expect(() => schemaToPython('{"type":"string","format":"email"}')).toThrow();
  expect(() =>
    schemaToPython(
      '{"type":"object","properties":{"x":{"$ref":"https://example.com/a"}}}',
    ),
  ).toThrow(/reference/);
  expect(() =>
    schemaToPython(
      '{"type":"object","properties":{"x":{"$ref":"#/$defs/X"}},"$defs":{"X":{"type":"object","properties":{"x":{"$ref":"#/$defs/X"}}}}}',
    ),
  ).toThrow(/cyclic/);
  expect(() =>
    pythonToSchema(
      'from pydantic import BaseModel\nclass X(BaseModel):\n    x: int = dangerous()\n',
    ),
  ).toThrow(/literal/);
});
test('warns about optional properties with no schema default', () => {
  expect(
    schemaToPython(
      '{"type":"object","properties":{"x":{"type":"string"}}}',
    ).warnings.join(' '),
  ).toContain('omission and null');
});
test('avoids Pydantic and Python names and rejects incompatible constraints', () => {
  const py = schemaToPython(
    '{"type":"object","properties":{"model_config":{"type":"string"},"str":{"type":"integer"}},"required":["model_config","str"]}',
  ).output;
  expect(py).toContain('field_model_config: str = Field(alias="model_config")');
  expect(py).toContain('field_str: int = Field(alias="str")');
  expect(() =>
    pythonToSchema(
      'from pydantic import BaseModel, Field\nclass M(BaseModel):\n    value: int = Field(min_length=2)\n',
    ),
  ).toThrow(/requires/);
  expect(() =>
    schemaToPython(
      '{"type":"object","properties":{"value":{"type":"string","items":{"type":"string"}}}}',
    ),
  ).toThrow(/items/);
});
test('Pydantic default extra behavior accepts extra properties in JSON Schema', () => {
  const r = pythonToSchema(
    'from pydantic import BaseModel\nclass M(BaseModel):\n    name: str\n',
  );
  expect(JSON.parse(r.output).additionalProperties).toBe(true);
  expect(r.warnings.join(' ')).toContain('ignores extra fields');
});

test('round-trips a real Pydantic v2 model_json_schema with model metadata and nullable refs', () => {
  // Captured from Pydantic model_json_schema() for the hand-authored Person/Address models.
  const realSchema = {
    $defs: {
      Address: {
        additionalProperties: false,
        description: 'Postal address.',
        properties: { city: { minLength: 1, title: 'City', type: 'string' } },
        required: ['city'],
        title: 'Postal Address',
        type: 'object',
      },
    },
    additionalProperties: false,
    description: 'Contact details.',
    properties: {
      name: { minLength: 1, title: 'Name', type: 'string' },
      address: {
        anyOf: [{ $ref: '#/$defs/Address' }, { type: 'null' }],
        default: null,
      },
      tags: {
        default: ['new'],
        items: { type: 'string' },
        minItems: 1,
        title: 'Tags',
        type: 'array',
      },
    },
    required: ['name'],
    title: 'Person record',
    type: 'object',
  };
  const python = schemaToPython(JSON.stringify(realSchema)).output;
  expect(python).toContain('title="Person record"');
  expect(python).toContain('"Contact details."');
  expect(python).toContain('title="Postal Address"');
  const converted = JSON.parse(pythonToSchema(python).output);
  expect(converted.title).toBe('Person record');
  expect(converted.description).toBe('Contact details.');
  expect(converted.$defs.Address.title).toBe('Postal Address');
  expect(converted.$defs.Address.description).toBe('Postal address.');
  expect(converted.properties.address).toEqual(realSchema.properties.address);
  expect(converted.properties.tags.minItems).toBe(1);
});

test('accepts Field ellipsis and supports required aliases and constraints', () => {
  const source = `from pydantic import BaseModel, Field
class Person(BaseModel):
    name: str = Field(..., min_length=1, alias="display-name")
    age: int = Field(default=..., ge=0)
`;
  const schema = JSON.parse(pythonToSchema(source).output);
  expect(schema.required).toEqual(['display-name', 'age']);
  expect(schema.properties['display-name']).toEqual({
    type: 'string',
    minLength: 1,
  });
  expect(schema.properties.age).toEqual({ type: 'integer', minimum: 0 });
});

test('rejects nested item constraints and annotated nullable reference branches instead of dropping them', () => {
  const constrainedItems = {
    type: 'object',
    properties: {
      tags: { type: 'array', items: { type: 'string', minLength: 4 } },
    },
    required: ['tags'],
  };
  expect(() => schemaToPython(JSON.stringify(constrainedItems))).toThrow(
    /nested minLength/,
  );
  const constrainedNullableRef = {
    type: 'object',
    properties: {
      address: {
        anyOf: [{ $ref: '#/$defs/A', description: 'Home' }, { type: 'null' }],
      },
    },
    required: ['address'],
    $defs: { A: { type: 'object', properties: {} } },
  };
  expect(() => schemaToPython(JSON.stringify(constrainedNullableRef))).toThrow(
    /union alternatives/,
  );
  const nullableRef = structuredClone(constrainedNullableRef);
  delete nullableRef.properties.address.anyOf[0].description;
  expect(schemaToPython(JSON.stringify(nullableRef)).output).toContain(
    'Address | None',
  );
});

test('reads a simple triple-quoted class docstring and preserves it', () => {
  const source = `from pydantic import BaseModel
class Person(BaseModel):
    """Contact details."""
    name: str
`;
  const result = pythonToSchema(source);
  expect(JSON.parse(result.output).description).toBe('Contact details.');
  expect(result.warningItems).toContainEqual({ code: 'pydanticRuntime' });
  expect(result.warningItems).toContainEqual({ code: 'ignoresExtra', target: 'Person' });
});

test('emits typed SchemaError codes and params for own validation diagnostics', () => {
  const capture = (fn: () => unknown): SchemaError => {
    try {
      fn();
    } catch (err) {
      expect(err).toBeInstanceOf(SchemaError);
      return err as SchemaError;
    }
    throw new Error('Expected SchemaError');
  };

  const kw = capture(() => schemaToPython('{"type":"object","properties":{"x":{"type":"string","format":"email"}}}'));
  expect(kw.code).toBe('unsupportedKeyword');
  expect(kw.params).toEqual({ target: 'x', keyword: 'format' });

  const ref = capture(() =>
    schemaToPython('{"type":"object","properties":{"x":{"$ref":"https://example.com/a"}}}'),
  );
  expect(ref.code).toBe('unsupportedReference');
  expect(ref.params).toEqual({ ref: 'https://example.com/a' });

  const py = capture(() => pythonToSchema('x = 1'));
  expect(py.code).toBe('unsupportedTopLevel');
});

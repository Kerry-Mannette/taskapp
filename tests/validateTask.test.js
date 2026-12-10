const validateTask = require('../lib/validateTask');

describe('validateTask', () => {
  test('accepts a valid title', () => {
    expect(validateTask({ title: 'Review deployment' })).toEqual([]);
  });

  test.each([undefined, null, {}, { title: '' }, { title: '   ' }, { title: 42 }])(
    'rejects invalid input %p',
    (input) => {
      expect(validateTask(input)).toContain('title is required');
    }
  );

  test('rejects titles longer than 100 characters', () => {
    expect(validateTask({ title: 'x'.repeat(101) })).toContain(
      'title must be 100 characters or fewer'
    );
  });
});

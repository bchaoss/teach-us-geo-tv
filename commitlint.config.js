const types = ['lesson', 'map', 'fix', 'refactor', 'test', 'docs', 'lint', 'style', 'chore'];

const scopedTypes = ['fix', 'refactor', 'test'];
const scopes = ['lesson', 'map'];

export default {
  rules: {
    'type-enum': [2, 'always', types],
    'scope-enum': [2, 'always', scopes],
    'project-scope-type': [2, 'always'],
    'project-subject-case': [2, 'always'],
  },

  plugins: [
    {
      rules: {
        'project-scope-type': ({ type, scope }) => {
          if (!scope) {
            return [true];
          }

          return [
            scopedTypes.includes(type) && scopes.includes(scope),
            'Only fix, refactor, and test may use the lesson or map scope.',
          ];
        },

        'project-subject-case': ({ subject }) => {
          if (!subject) {
            return [false, 'Description is required.'];
          }

          const description = subject.replace(/ \(#\d+\)$/, '');

          return [
            /^[A-Z][^A-Z]*$/.test(description) && !description.endsWith('.'),
            'Description must start with an uppercase letter, use lowercase for all remaining letters, and have no trailing period.',
          ];
        },
      },
    },
  ],
};

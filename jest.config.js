module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  // Order matters: the first matching pattern wins, so SVG mocks go before the `@/` alias.
  moduleNameMapper: {
    '\\.svg\\?react$': '<rootDir>/src/test/svgComponentMock.tsx',
    '\\.svg$': '<rootDir>/src/test/fileMock.ts',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  passWithNoTests: true,
};

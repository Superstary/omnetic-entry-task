import {defineConfig} from 'orval';

export default defineConfig({
  zentask: {
    input: {
      target: './backend/openapi.yaml',
    },
    output: {
      mode: 'tags-split',
      target: './src/api/generated',
      schemas: './src/api/generated/model',
      client: 'react-query',
      httpClient: 'fetch',
      clean: true,
      // The task key comes from the URL, where React Router decodes "%2F" to "/". Encoded, a key
      // like "../me" stays in the path of the task instead of reaching /api/me.
      urlEncodeParameters: true,
      override: {
        mutator: {
          path: './src/api/fetcher.ts',
          name: 'apiFetch',
        },
        fetch: {
          includeHttpResponseReturnType: false,
        },
      },
    },
    hooks: {
      afterAllFilesWrite: 'prettier --write',
    },
  },
});

import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  target: ['es2023'],
  platform: 'neutral',
  outDir: 'lib',
  sourcemap: true,
  treeshake: true,
  minify: true,
  clean: true,
  dts: true,
});

import { defineConfig } from 'tsup';
import fs from 'fs';
import { transform } from '@svgr/core';
import path from 'path';

// Each platform exposes the same format and vendor subpaths.
function getIconEntries(iconsDir: string, prefix: string) {
  const entries: Record<string, string> = {};
  for (const item of fs.readdirSync(iconsDir, { withFileTypes: true })) {
    if (!item.isDirectory()) continue;
    const dir = path.join(iconsDir, item.name);
    if (item.name === 'vendors') {
      for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.ts'))) {
        entries[prefix + path.basename(file, '.ts')] = path.join(dir, file);
      }
    } else if (fs.existsSync(path.join(dir, 'index.ts'))) {
      entries[`${prefix}icons/${item.name}`] = path.join(dir, 'index.ts');
    }
  }
  return entries;
}

export default defineConfig({
  entry: {
    index: 'src/index.tsx',
    'native/index': 'src/index.native.tsx',
    'index.native': 'src/index.native.tsx',
    ...getIconEntries('generated/icons', ''),
    ...getIconEntries('generated/icons-native', 'native/'),
  },
  format: ['cjs', 'esm'],
  dts: true,
  target: 'es2022',
  clean: true,
  splitting: true,
  external: ['react-native-svg'],
  esbuildPlugins: [
    {
      name: 'svgr',
      setup(build) {
        // Resolve .svg?react imports
        build.onResolve({ filter: /\.svg\?react$/ }, (args) => {
          // Robust URL parsing to handle query parameters
          const [filePath] = args.path.split('?');
          return {
            path: path.resolve(args.resolveDir, filePath),
            namespace: 'svgr',
          };
        });

        // Transform SVG files into React components
        build.onLoad({ filter: /.*/, namespace: 'svgr' }, async (args) => {
          const svg = await fs.promises.readFile(args.path, 'utf8');

          const componentCode = await transform(
            svg,
            {
              typescript: true,
              plugins: ['@svgr/plugin-jsx'],
              jsx: {
                babelConfig: {
                  plugins: [],
                },
              },
              dimensions: false,
              expandProps: 'end',
              svgo: false, // Disable SVGO to preserve colors and styles
            },
            { componentName: 'SvgComponent' }
          );

          return {
            contents: componentCode,
            loader: 'tsx',
          };
        });
      },
    },
  ],
});

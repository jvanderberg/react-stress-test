import { readFileSync, mkdirSync, writeFileSync } from 'fs';

// Build the JS bundle
const result = await Bun.build({
  entrypoints: ['./src/main.tsx'],
  outdir: './dist',
  minify: true,
  naming: '[name].[hash].[ext]',
});

if (!result.success) {
  console.error('Build failed:', result.logs);
  process.exit(1);
}

const jsFile = result.outputs[0].path.split('/').pop();
console.log(`Built: ${jsFile}`);

// Combine CSS
const indexCss = readFileSync('./src/index.css', 'utf-8');
const appCss = readFileSync('./src/App.css', 'utf-8');
const cssContent = indexCss + '\n' + appCss;
writeFileSync('./dist/styles.css', cssContent);
console.log('Built: styles.css');

// Generate HTML
const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React Stress Test</title>
    <link rel="stylesheet" href="./styles.css" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./${jsFile}"></script>
  </body>
</html>`;

writeFileSync('./dist/index.html', html);
console.log('Built: index.html');
console.log('\nDone! Files in ./dist/');

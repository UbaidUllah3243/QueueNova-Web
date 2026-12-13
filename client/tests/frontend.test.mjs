import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {checkViews} from './fixtures.mjs';
import {createRequire} from 'node:module';
import {mkdtemp, rm} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Use the existing Vite dependency's esbuild installation, without installing anything.
const require = createRequire(import.meta.url);
const {build} = createRequire(require.resolve('vite/package.json'))('esbuild');
const isKeyWarning = args => /unique ["']?key|same key|two children with the same key/i.test(args.map(String).join(' '));

test('React public, authentication and role workspace views render against isolated API fixtures without key warnings', async () => {
  assert.notEqual(process.env.NODE_ENV, 'production', 'Run this test with the development React runtime');
  // Compile the real source with one JSX development runtime. Avoid mixing Vite SSR
  // module loading and Node's React renderer. The production Vite build is unchanged.
  const tempDir = await mkdtemp(join(process.cwd(), '.qn-render-'));
  const warnings = [];
  const previousError = console.error;
  let context = 'module initialization';
  let caseNumber = 0;
  let negativeControl = false;
  const controlWarnings = [];
  console.error = (...args) => {
    if (isKeyWarning(args)) {
      const message = args.map(String).join(' ');
      if (negativeControl) { controlWarnings.push(message); return; }
      warnings.push({context, message});
      previousError(`[${context}]`, ...args);
      return;
    }
    previousError(...args);
  };
  try {
    const outfile = join(tempDir, 'views.mjs');
    await build({
      stdin: {
        contents: `import React from 'react';
export * as core from './core.jsx';
export * as publicModule from './public.jsx';
export * as workspace from './workspace.jsx';
export function StaticProbe(){return <><span>A</span><span>B</span></>}
export function MissingKeyProbe(){return <ol>{['A','B'].map(value => <li>{value}</li>)}</ol>}`,
        resolveDir: resolve('client/src'), sourcefile: 'frontend-test-entry.jsx', loader: 'jsx'
      },
      outfile, bundle: true, packages: 'external', platform: 'node', format: 'esm',
      jsx: 'automatic', jsxDev: true, sourcemap: 'inline', logLevel: 'warning'
    });
    const {core, publicModule, workspace, StaticProbe, MissingKeyProbe} = await import(pathToFileURL(outfile).href);
    const render = content => renderToStaticMarkup(React.createElement(React.Fragment, null, content));
    context = 'static JSX siblings';
    assert.equal(render(React.createElement(StaticProbe)), '<span>A</span><span>B</span>');
    assert.equal(warnings.length, 0, 'Static siblings unexpectedly triggered key warnings');
    context = 'stable record keys';
    const records = [{_id:'a',label:'First'}, {_id:'b',label:'Second'}];
    const renderRecords = list => core.mapViews(list, item => React.createElement('span',null,item.label), item => item._id);
    assert.deepEqual(renderRecords(records).map(el => el.key), ['a','b']);
    assert.deepEqual(renderRecords([...records].reverse()).map(el => el.key), ['b','a']);
    assert.equal(render(renderRecords(records)), '<span>First</span><span>Second</span>');
    context = 'view fixtures';
    const count = await checkViews({publicModule,workspace,render:content => { context = `view fixture ${++caseNumber}`; return render(content); },assert});
    assert.equal(count,52);
    console.log(`${count} view cases rendered; stable record keys checked`);
    // Confirm the warning detector is active; this is the only intentionally invalid list.
    negativeControl = true;
    render(React.createElement(MissingKeyProbe));
    negativeControl = false;
    assert.ok(controlWarnings.length > 0, 'Missing-key control was not detected; test cannot certify key warnings');
    console.log('Missing-key negative control detected successfully');
    assert.equal(warnings.length,0,`React emitted ${warnings.length} key warning(s): ${warnings.map(w=>w.context).join(', ')}`);
    console.log('Application key warnings: 0');
  } finally {
    console.error = previousError;
    await rm(tempDir,{recursive:true,force:true});
  }
});

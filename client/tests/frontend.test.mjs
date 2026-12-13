import test from 'node:test';import assert from 'node:assert/strict';
import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';import {checkViews} from './fixtures.mjs';
import {resolve} from 'node:path';
test('React public, authentication and role workspace views render against isolated API fixtures',async()=>{
 const vite=await createServer({configFile:resolve('vite.config.mjs'),server:{middlewareMode:true,hmr:false,watch:null},appType:'custom'});
 try{const publicModule=await vite.ssrLoadModule('/src/public.jsx');const workspace=await vite.ssrLoadModule('/src/workspace.jsx');const count=await checkViews({publicModule,workspace,render:content=>renderToStaticMarkup(React.createElement(React.Fragment,null,content)),assert});assert.equal(count,52);console.log(`${count} view cases rendered`)}finally{await vite.close()}
});

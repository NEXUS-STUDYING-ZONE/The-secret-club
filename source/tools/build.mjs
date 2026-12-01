import esbuild from 'esbuild';import fs from 'fs';import path from 'path';
const D='dist';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D+'/js',{recursive:true});
await esbuild.build({entryPoints:['src/js/main.js'],bundle:true,minify:true,format:'iife',target:'es2020',outfile:D+'/js/app.js',legalComments:'none'});
const cp=(a,b)=>fs.cpSync(a,b,{recursive:true});
cp('src/index.html',D+'/index.html');cp('src/css',D+'/css');cp('src/assets',D+'/assets');cp('src/data',D+'/data');cp('src/static',D);
fs.copyFileSync(D+'/index.html',D+'/404.html');
console.log('built');

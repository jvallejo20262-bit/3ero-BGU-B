/* node pwa/construir.mjs [carpeta] [--local]  (--local: sin servidor, para pruebas)
     →  exporta la app web y la deja lista para GitHub Pages en ../vrc */
import {execFileSync} from 'node:child_process';import {createHash} from 'node:crypto';import fs from 'node:fs';import path from 'node:path';
const raiz=path.resolve(import.meta.dirname,'..'),sal=path.resolve(process.argv.slice(2).find(x=>!x.startsWith('--'))??path.join(raiz,'../vrc')),pub=process.argv.includes('--local')?{url:'',llave:''}:JSON.parse(fs.readFileSync(path.join(raiz,'servidor/publico.json'),'utf8')),tmp=path.join(raiz,'dist'),h=b=>createHash('sha256').update(b).digest('hex').slice(0,10);
execFileSync('npx',['expo','export','-p','web','--output-dir',tmp,'--clear'],{cwd:raiz,stdio:['ignore','ignore','inherit'],env:{...process.env,EXPO_OFFLINE:'1',EXPO_PUBLIC_SUPABASE_URL:pub.url,EXPO_PUBLIC_SUPABASE_KEY:pub.llave}});
const MARCA='.hecho-por-construir';if(fs.existsSync(sal)){if(!fs.existsSync(path.join(sal,MARCA)))throw new Error(`${sal} existe y no la creó este programa. No la toco.`);fs.rmSync(sal,{recursive:true})}fs.mkdirSync(sal,{recursive:true});fs.writeFileSync(path.join(sal,MARCA),'');
const js=path.join(tmp,'_expo/static/js/web'),[b]=fs.readdirSync(js).filter(f=>f.endsWith('.js'));let s=fs.readFileSync(path.join(js,b),'utf8');const A={};
/* nombres cortos y planos: GitHub Pages ignora las carpetas que empiezan con guion bajo */
for(const r of new Set([...s.matchAll(/"(\.\/assets\/[^"]+\.(?:webp|ttf|png))"/g)].map(m=>m[1]))){const o=path.join(tmp,r),f=path.basename(r).replace(/\.[0-9a-f]{32}(?=\.)/,'');if(/react-navigation/.test(r))continue;const d=fs.readFileSync(o);if(A[f]&&A[f]!==h(d))throw new Error('Nombre repetido: '+f);A[f]=h(d);fs.writeFileSync(path.join(sal,f),d);s=s.replaceAll(`"${r}"`,`"./${f}"`)}
const pon=(f,d)=>{fs.writeFileSync(path.join(sal,f),d);A[f]=h(d)};pon('app.js',s);for(const f of['icono-192.png','icono-512.png','icono-mascara.png','apple-180.png','manifest.webmanifest','actualizar.js'])pon(f,fs.readFileSync(path.join(raiz,'pwa',f)));
pon('index.html',`<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>VRC Training</title>
<meta name="description" content="Entrenamiento, nutrición y seguimiento del club."><meta name="robots" content="noindex"><meta name="theme-color" content="#080A0D"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="VRC Training"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./icono-192.png"><link rel="apple-touch-icon" href="./apple-180.png">
<style>html,body{height:100%;background:#080A0D}body{margin:0;overflow:hidden}#root{display:flex;height:100%;flex:1}</style></head>
<body><noscript>Activa JavaScript para usar VRC Training.</noscript><div id="root"></div><script src="./app.js?v=${A['app.js']}" defer></script><script src="./actualizar.js" defer></script></body></html>
`);
const v=h(JSON.stringify(A));fs.writeFileSync(path.join(sal,'sw.js'),fs.readFileSync(path.join(raiz,'pwa/sw.js'),'utf8').replace('__VERSION__',v).replace('__ARCHIVOS__',JSON.stringify(A)));console.log('Versión',v,Object.keys(A).length,'archivos');

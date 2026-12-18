import {build} from 'esbuild'
import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
const data=p=>fs.readFileSync('art/'+p).toString('base64')
let js=(await build({entryPoints:['main.js'],bundle:true,write:false,format:'iife',minify:true,target:'es2020'})).outputFiles[0].text
for(const [id,p] of [['CAPE_TEX','brocade.webp'],['PANEL_TEX','lacquer.webp'],['YUFENG_ART','yufeng.webp'],['LEAF_ART','foliage.webp'],['BOARD_ART','imperial.webp'],['BARK_ART','bark.webp']])js=js.replace(id,'data:image/webp;base64,'+data(p))
js=js.replace('SKYDATA','data:image/webp;base64,'+data('dawn.webp')).replaceAll('</script','<\\/script')
fs.writeFileSync('云驰.html',read('shell.html').replace('</head>','<!-- Ma Shan Zheng font\n'+read('art/OFL.txt')+'\n'+read('art/WenKai-OFL.txt')+'\n'+read('node_modules/three/LICENSE')+'-->\n</head>') .replaceAll('WINDSEAL','data:image/webp;base64,'+data('yufeng.webp')).replaceAll('TITLEART','data:image/webp;base64,'+data('yunchi.webp')).replace('KAIDATA','data:font/ttf;base64,'+data('wen.ttf')).replace('BRUSHDATA','data:font/ttf;base64,'+data('brush.ttf')).replace('/*BUNDLE*/',()=>js))

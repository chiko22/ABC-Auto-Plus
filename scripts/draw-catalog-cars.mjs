// Original stylized body-type illustrations. Run from any directory: node scripts/draw-catalog-cars.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { examples } from '../src/catalog-seed.ts'
const out=new URL('../public/assets/catalog-art/',import.meta.url)
mkdirSync(out,{recursive:true})

// Each body profile has its own roof, overhang, glass, wheel and rocker line.
const shapes={
 sedan:[300,99,439,93,508,110,567,162,670,177,221,586,53],
 hatch:[289,94,441,86,535,102,595,153,627,161,217,553,51],
 fastback:[293,95,428,88,519,108,601,159,655,168,222,578,53],
 crossover:[270,78,469,70,555,87,616,143,663,154,217,581,59],
 suv:[263,69,477,60,560,74,631,137,682,153,218,596,62],
 utility:[250,51,480,48,586,53,644,132,686,142,221,605,65],
 pickup:[265,60,422,55,465,73,502,135,704,143,225,607,64],
 wagon:[278,85,487,83,559,91,629,150,671,166,222,589,53],
 van:[239,51,470,46,571,58,636,135,676,152,213,586,58]
}
function draw(row,index){
 const [,brand,model,profile,paint]=row
 const [a,y1,b,y2,c,y3,d,y4,e,y5,w1,w2,r]=shapes[profile]
 const v=index%4, tall=['utility','pickup','suv','van'].includes(profile)
 const wheelY=tall?239:246, nose=tall?181:191, lower=tall?239:249, hood=a-121+v*5
 const split=a+(b-a)*.6, roofrail=['crossover','suv','wagon','utility'].includes(profile)
 const outer=`M63 ${nose+25} Q70 ${nose-5} 99 ${nose-16} L${hood} ${nose-34} L${a-17} ${y1+18} Q${a} ${y1+1} ${a+29} ${y1} Q${b-5} ${y2-5} ${b} ${y2} Q${c-24} ${y3-6} ${c} ${y3} L${d} ${y4} Q${e-13} ${y5-6} ${e} ${y5} Q${e+12} ${y5+10} ${e+16} ${y5+24} L${e+21} ${lower-17} Q${e+20} ${lower+9} ${e-4} ${lower+10} L${w2+r+18} ${lower+15} Q${w2+r+5} ${wheelY-r-12} ${w2} ${wheelY-r-13} Q${w2-r-5} ${wheelY-r-8} ${w2-r-12} ${lower+17} H${w1+r+14} Q${w1+r+3} ${wheelY-r-11} ${w1} ${wheelY-r-10} Q${w1-r-3} ${wheelY-r-5} ${w1-r-12} ${lower+12} L87 ${lower+5} Q54 ${lower-2} 63 ${nose+25}Z`
 const wheel=(x,spokes)=>`<g transform="translate(${x} ${wheelY})">
  <circle r="${r}" fill="url(#tire)" stroke="#191d23" stroke-width="3"/>
  <circle r="${r-7}" fill="none" stroke="#505761" opacity=".73"/>
  <circle r="${r-14}" fill="#222a32" stroke="#aeb6bf" stroke-width="2"/>
  <circle r="${r-19}" fill="#354049" stroke="#121921" stroke-width="2"/>
  ${Array.from({length:spokes},(_,i)=>`<path d="M-4 -3 L-7 -${r-18} L3 -${r-17} L5 -5Z" transform="rotate(${360*i/spokes})" fill="url(#rim)" stroke="#202731" stroke-width=".8"/>`).join('')}
  <circle r="10" fill="url(#rim)" stroke="#1d242c" stroke-width="2"/><circle r="3.2" fill="#566370"/>
 </g>`
 const btm=tall?153:164
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 345">
 <title>${brand} ${model} — схематичная иллюстрация кузова</title>
 <defs>
  <linearGradient id="paint" x2=".15" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fff"/><stop offset=".37" stop-color="${paint}"/><stop offset=".72" stop-color="${paint}"/><stop offset="1" stop-color="#151821"/></linearGradient>
  <linearGradient id="glass" x2="0.15" y2="1"><stop stop-color="#a7bdcb"/><stop offset=".45" stop-color="#3b535e"/><stop offset=".88" stop-color="#16222b"/></linearGradient>
  <linearGradient id="rim" x1="0" x2="1" y2="1"><stop stop-color="#f9fafb"/><stop offset=".5" stop-color="#a5b0bc"/><stop offset="1" stop-color="#616c78"/></linearGradient>
  <radialGradient id="tire"><stop offset=".5" stop-color="#11151c"/><stop offset=".82" stop-color="#2b313a"/><stop offset="1" stop-color="#0e1117"/></radialGradient>
  <radialGradient id="shadow"><stop stop-color="#29323b" stop-opacity=".42"/><stop offset="1" stop-color="#394550" stop-opacity="0"/></radialGradient>
  <clipPath id="body"><path d="${outer}"/></clipPath>
 </defs>
 <ellipse cx="382" cy="297" rx="345" ry="27" fill="url(#shadow)"/>
 ${wheel(w1,5+v)}${wheel(w2,5+v)}
 <path d="${outer}" fill="url(#paint)" stroke="#2f353c" stroke-width="2"/>
 <g clip-path="url(#body)">
  <path d="M45 ${btm+21} Q190 ${btm-21} 320 ${btm-9} Q499 ${btm+1} 710 ${btm-20} L715 ${btm+14} Q421 ${btm+37} 45 ${btm+42}Z" fill="#fff" opacity=".17"/>
  <path d="M57 ${nose+39} Q358 ${nose+23} 719 ${nose+11} L719 ${lower+13} Q587 ${lower-5} 47 ${lower+7}Z" fill="#172433" opacity=".19"/>
  <path d="M65 ${lower+1} Q323 ${lower+16} 718 ${lower+1}" stroke="#eaf1f4" stroke-opacity=".52" stroke-width="2.5" fill="none"/>
  <path d="M87 ${nose-1} Q287 ${nose-24} ${d} ${y4+14} L${e+6} ${y5+3}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.3"/>
  <path d="M83 ${nose+8} Q181 ${nose-15} ${hood+2} ${nose-25}" stroke="#39424b" opacity=".32" stroke-width="1.6" fill="none"/>
  <path d="M70 ${lower-17} Q398 ${lower-23} 720 ${lower-33}" stroke="#293743" opacity=".45" stroke-width="2" fill="none"/>
 </g>
 <path d="M${hood+8} ${btm-1} L${a} ${y1+19} Q${a+12} ${y1+7} ${a+32} ${y1+9} L${b} ${y2+10} Q${c-17} ${y3+6} ${c-7} ${y3+11} L${d-13} ${y4} Q${split+72} ${btm+16} ${hood+8} ${btm-1}Z" fill="url(#glass)" stroke="#27343e" stroke-width="4" stroke-linejoin="round"/>
 <path d="M${a-5} ${y1+31} Q${split-14} ${y2+16} ${c-17} ${y3+17} L${d-35} ${y4} Q${b+21} ${y4-16} ${a-25} ${btm-16}Z" fill="#e5f2f7" opacity=".19"/>
 <path d="M${a+12} ${y1+16} L${a-32} ${btm+4} M${split} ${y2+11} L${split+4} ${btm+7} M${c-15} ${y3+12} L${c-41} ${btm+4}" stroke="#19252c" stroke-width="${tall?7:6}" fill="none"/>
 ${roofrail?`<path d="M${a+25} ${y1-1} l21 -10 L${c-35} ${y3-9} l19 10" stroke="#43515b" stroke-width="4" fill="none" stroke-linecap="round"/>`:''}
 <path d="M${a-30} ${btm+5} Q${a-25} ${lower-25} ${a-18} ${lower+8} M${split+4} ${btm+7} L${split-4} ${lower+7} M${c-41} ${btm+4} L${w2-29} ${wheelY-r-9}" fill="none" stroke="#27343e" opacity=".57" stroke-width="1.6"/>
 <path d="M${split-41} ${btm+20} h23 M${c-95} ${btm+18} h20" fill="none" stroke="#f5f7fa" opacity=".60" stroke-width="2.9" stroke-linecap="round"/>
 <path d="M${a-43} ${btm+9} q8 -14 24 -11 q10 4 5 10 l-19 4Z" stroke="#243341" stroke-width="1.7" fill="${paint}"/>
 <path d="M${a-35} ${btm+6} l15 -2" stroke="#f4f8fb" opacity=".57" stroke-width="1.3"/>
 <path d="M74 ${nose+11} Q100 ${nose+2} 127 ${nose-4} l22 1 -13 9 -34 11 -23 1Z" fill="#eaedf1" stroke="#434d57" stroke-width="2"/>
 <path d="M79 ${nose+14} L130 ${nose+4}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
 <path d="M${e-35} ${y5+1} q24-1 40 10 l5 9 -35-3 -12-7Z" fill="#a72230" stroke="#45272e" stroke-width="1.5"/>
 <path d="M${e-27} ${y5+8} l34 9" stroke="#ff8590" stroke-width="2.4" stroke-linecap="round"/>
 <path d="M67 ${nose+25} q21 -8 58 -5 l-7 14 -49 5Z" fill="#28313b"/>
 <path d="M77 ${nose+28} l37 -3 m-36 8 32 -3" fill="none" stroke="#83929e" opacity=".8" stroke-width="1.3"/>
 <path d="M${w1-r-10} ${lower+9} Q${w1-r-4} ${wheelY-r-8} ${w1} ${wheelY-r-9} Q${w1+r} ${wheelY-r-11} ${w1+r+12} ${lower+13} M${w2-r-10} ${lower+13} Q${w2-r-1} ${wheelY-r-10} ${w2} ${wheelY-r-12} Q${w2+r} ${wheelY-r-12} ${w2+r+15} ${lower+10}" stroke="${tall?'#303941':'#465360'}" stroke-width="${tall?4:2}" fill="none"/>
 </svg>\n`
}
for(const [i,row] of examples.entries()){
 writeFileSync(new URL(row[0]+'.svg',out),draw(row,i))
}
console.log('Generated '+examples.length+' SVG illustrations')

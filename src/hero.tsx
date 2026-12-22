import {RouteAnchor} from './route-link'
import {useRef,useState} from 'react'
import {catalogHash,initial} from './data'
import type {Filters} from './data'
import './hero.css'

const photo=(name:string)=>'./assets/hero-originals/'+name+'.webp'
const responsiveWidths:Record<string,number>={camry:953,karoq:906,mazda3:674,'rapid-front':1163,rav4:1133,skyline:1200}
const photoSources=(name:string,sizes:string)=>{
 const width=responsiveWidths[name]
 return width?{src:photo(name),srcSet:'./assets/hero-originals/'+name+'-mobile.webp '+(name==='skyline'?800:600)+'w, '+photo(name)+' '+width+'w',sizes}:{src:photo(name)}
}

type Slide = {tag:string;lines:[string,string];subtitle:string;href:string;image:string;rear:string}
const filter=(options:Partial<Filters>)=>catalogHash({...initial,...options})
const slides:Slide[]=[
 {tag:'ABC Auto+',lines:['Найдите свой','автомобиль'],subtitle:'Открыть каталог',href:'#/catalog',image:'rio',rear:'rav4'},
 {tag:'Подборка для города',lines:['Автомобили для','городских поездок'],subtitle:'Посмотреть седаны',href:filter({body:'Седан'}),image:'rio',rear:'rapid-side'},
 {tag:'Подборка для поездок',lines:['Кроссоверы для','дальних маршрутов'],subtitle:'Посмотреть кроссоверы',href:filter({body:'Кроссовер'}),image:'rav4',rear:'karoq'},
 {tag:'В рамках бюджета',lines:['Автомобили до','1,8 млн ₽'],subtitle:'Открыть подборку',href:filter({max:1_800_000}),image:'rapid-front',rear:'rio'},
 {tag:'Модели Toyota',lines:['Toyota Camry','и другие модели'],subtitle:'Перейти к моделям Toyota',href:filter({brand:'Toyota'}),image:'camry',rear:'rav4'},
 {tag:'Твой список',lines:['Сохраните','выбранные модели'],subtitle:'Открыть избранное',href:'#/favorites',image:'mazda3',rear:'camry'},
]
function Chevron({back=false}:{back?:boolean}){
 return <svg aria-hidden="true" viewBox="0 0 24 32" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
 <path d={back?'m16 3-12 13 12 13':'M8 3l12 13L8 29'}/></svg>
}
export function Hero(){
 const [{index,direction},setSlide]=useState<{index:number;direction:'next'|'previous'|null}>({index:0,direction:null})
 const finger=useRef<{id:number;x:number;y:number}|null>(null)
 const slide=slides[index]
 const first=index===0
 const turn=(d:number)=>setSlide(state=>({index:(state.index+d+slides.length)%slides.length,direction:d<0?'previous':'next'}))
 const go=(target:number)=>setSlide(state=>{
  if(state.index===target)return state
  const delta=(target-state.index+slides.length)%slides.length
  return {index:target,direction:delta>slides.length/2?'previous':'next'}
 })
 return <section className={'fig-hero'+(direction?' has-turn':'')} data-direction={direction??undefined} aria-label="Предложения" aria-roledescription="карусель" onKeyDown={e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
  else if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:slides.length-1)}
 }} onPointerDown={e=>{
  if(e.pointerType!=='touch'||!e.isPrimary||(e.target instanceof Element&&e.target.closest('a,button')))return
  finger.current={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)
 }} onPointerCancel={()=>{finger.current=null}} onPointerUp={e=>{
  const f=finger.current;finger.current=null
  if(!f||f.id!==e.pointerId)return
  const dx=e.clientX-f.x,dy=e.clientY-f.y
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)turn(dx<0?1:-1)
 }}>
  <div className="fig-hero-deck" id="hero-viewport">
   <div aria-hidden="true" className={'fig-hero-art'+(first?' original':'')} key={'a'+index}>
    <img className="fig-hero-city" {...photoSources('skyline','(max-width: 600px) 100vw, (max-width: 1050px) 75vw, 65vw')} alt="" fetchPriority={first?'high':'auto'} draggable={false}/>
    {first&&<img className="fig-hero-third" src={photo('rapid-side')} alt="" draggable={false}/>}
    <img className="fig-hero-rear" {...photoSources(slide.rear,'(max-width: 600px) 48vw, (max-width: 1050px) 32vw, 28vw')} alt="" draggable={false}/>
    <img className="fig-hero-front" {...photoSources(slide.image,'(max-width: 600px) 74vw, (max-width: 1050px) 50vw, 42vw')} alt="" fetchPriority={first?'high':'auto'} draggable={false}/>
   </div>
   <div className="fig-hero-copy" key={'s'+index}>
    <p className="fig-hero-tag">{slide.tag}</p>
    <h1><span>{slide.lines[0]}</span>{' '}<span>{slide.lines[1]}</span></h1>
    <RouteAnchor className="fig-hero-caption" href={slide.href}>{slide.subtitle}</RouteAnchor>
   </div>
   <button className="fig-hero-arrow prev" type="button" aria-label="Предыдущий слайд" aria-controls="hero-viewport" onClick={()=>turn(-1)}><Chevron back/></button>
   <button className="fig-hero-arrow next" type="button" aria-label="Следующий слайд" aria-controls="hero-viewport" onClick={()=>turn(1)}><Chevron/></button>
  </div>
  <div className="fig-hero-dots" role="group" aria-label="Выбор слайда">
   {slides.map((s,i)=><button type="button" key={s.tag} aria-label={'Слайд '+(i+1)+': '+s.lines.join(' ')} aria-current={i===index?'true':undefined} aria-controls="hero-viewport" onClick={()=>go(i)}/>)}
  </div>
  <span className="sr" role="status">Слайд {index+1} из {slides.length}. {slide.lines.join(' ')}.</span>
 </section>
}

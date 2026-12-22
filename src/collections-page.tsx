import {RouteAnchor} from './route-link'
import {useRef,useState} from 'react'
import {collectionDirectory,firstCollectionCount} from './collection-directory'
import type {Collection} from './collection-directory'
import './collections-page.css'

export function CollectionTile({entry:c}:{entry:Collection}){
 return <article className={'abc-collection-tile tile-'+c.id}>
  <img src={c.src} alt="" loading="lazy" decoding="async"/>
  <div className="abc-collection-tile-caption"><h2>{'lines' in c&&c.lines?c.lines.join('\n'):c.title}</h2><RouteAnchor href={'#/collections/'+c.id} aria-label={'Посмотреть: '+c.title}>Посмотреть</RouteAnchor></div>
 </article>
}
export function CollectionsPage(){
 const [more,setMore]=useState(false)
 const list=useRef<HTMLDivElement>(null)
 const visible=more?collectionDirectory:collectionDirectory.slice(0,firstCollectionCount)
 function toggle(){
  setMore(!more)
  if(!more)requestAnimationFrame(()=>list.current?.querySelectorAll<HTMLAnchorElement>('article a')[firstCollectionCount]?.focus())
 }
 return <section className="abc-collections-page" aria-labelledby="collections-title">
  <div className="abc-collections-shell">
   <nav className="abc-collections-crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">›</span><span aria-current="page">Наши подборки</span></nav>
   <h1 id="collections-title">Наши подборки</h1>
   <div className="abc-collections-grid" id="collections-grid" ref={list}>
    {visible.map(c=><CollectionTile entry={c} key={c.id}/>)}
   </div>
   <button className="abc-collections-more" type="button" aria-controls="collections-grid" aria-expanded={more} onClick={toggle}>{more?'Свернуть':'Показать ещё'}</button>
  </div>
 </section>
}

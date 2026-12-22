import {navigateRoute} from './route-mode'
import {RouteAnchor} from './route-link'
import {useEffect,useRef,useState} from 'react'
import type {CSSProperties,FormEvent} from 'react'
import {asset,cssAsset} from './data'
import {blogArticles} from './journal'
import type {Article} from './journal'
import './editorial-pages.css'

const initialCount=12
const countFor=(value:string|null)=>value==='16'?blogArticles.length:value==='14'?14:initialCount
const blogHref=(n:number)=>'#/blog'+(n>initialCount?'?count='+n:'')
const returnBlog=(query:string)=>blogHref(countFor(new URLSearchParams(query).get('from')))
function Crumbs({article=false,back='#/blog'}:{article?:boolean;back?:string}){
 return <nav className="editorial-crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">›</span>{article?<RouteAnchor href={back}>Блог</RouteAnchor>:<span aria-current="page">Блог</span>}</nav>
}
export function EditorialBlog({query}:{query:string}){
 const shown=countFor(new URLSearchParams(query).get('count')),grid=useRef<HTMLDivElement>(null)
 function expand(all:boolean){
  const previous=shown
  navigateRoute(blogHref(all?blogArticles.length:Math.min(blogArticles.length,shown+2)))
  if(shown<blogArticles.length)requestAnimationFrame(()=>grid.current?.querySelectorAll<HTMLAnchorElement>('h2 a')[previous]?.focus({preventScroll:true}))
 }
 return <section className="abc-editorial-blog" aria-labelledby="editorial-blog-title">
  <div className="editorial-shell"><Crumbs/><h1 id="editorial-blog-title">Блог</h1>
   <div className="editorial-grid" id="editorial-articles" ref={grid}>{blogArticles.slice(0,shown).map(a=>{
    const href='#/article/'+a.id+(shown>initialCount?'?from='+shown:'')
    return <article key={a.id} className="editorial-tile">
     <RouteAnchor href={href} tabIndex={-1} aria-hidden="true" className="editorial-tile-picture"><img src={asset(a.image)} alt="" loading="lazy" decoding="async"/></RouteAnchor>
     <p className="editorial-meta">{a.category} <span>·</span> {a.minutes} мин чтения</p>
     <h2><RouteAnchor href={href}>{a.title}</RouteAnchor></h2><p className="editorial-tile-summary">{a.summary}</p>
    </article>
   })}</div>
   <div className="editorial-more">
    {shown<blogArticles.length?<><button type="button" className="button" aria-controls="editorial-articles" onClick={()=>expand(false)}>Показать ещё</button><button type="button" className="button secondary" aria-controls="editorial-articles" onClick={()=>expand(true)}>Показать все</button></>:<RouteAnchor className="button secondary" href={blogHref(initialCount)}>Свернуть список</RouteAnchor>}
   </div>
  </div>
 </section>
}

type LocalComment={id:string;text:string}
type LocalDiscussion={liked:boolean;comments:LocalComment[]}
const localEmpty:LocalDiscussion={liked:false,comments:[]}
function readDiscussion(key:string):LocalDiscussion{
 try{
  const data=JSON.parse(localStorage.getItem(key)??'null')
  if(!data||typeof data!=='object')return localEmpty
  return {liked:data.liked===true,comments:Array.isArray(data.comments)?data.comments.filter((c:LocalComment)=>typeof c?.id==='string'&&typeof c.text==='string'&&c.text.trim()&&c.text.length<=500).slice(0,50):[]}
 }catch{return localEmpty}
}
function Discussion({articleId}:{articleId:string}){
 const key='abc-editorial-discussion-v1:'+articleId
 const [entry,setEntry]=useState(()=>readDiscussion(key)),[text,setText]=useState(''),[status,setStatus]=useState('')
 const count=entry.comments.length,box=useRef<HTMLTextAreaElement>(null)
 function save(next:LocalDiscussion,msg:string){
  setEntry(next)
  try{localStorage.setItem(key,JSON.stringify(next));setStatus(msg)}catch{setStatus(msg+' Изменения доступны до закрытия страницы: сохранение в браузере отключено.')}
 }
 useEffect(()=>{
  const changed=(e:StorageEvent)=>{if(e.key===key||e.key===null)setEntry(readDiscussion(key))}
  window.addEventListener('storage',changed);return()=>window.removeEventListener('storage',changed)
 },[key])
 function submit(e:FormEvent){
  e.preventDefault();const clean=text.trim()
  if(!clean||count>=50)return
  save({...entry,comments:[...entry.comments,{id:globalThis.crypto?.randomUUID?.()??String(Date.now()),text:clean}]},'Комментарий добавлен.')
  setText('');box.current?.focus()
 }
 return <section className="editorial-discussion" aria-labelledby="editorial-comments-title">
  <div className="editorial-discussion-tools"><button type="button" aria-pressed={entry.liked} onClick={()=>save({...entry,liked:!entry.liked},entry.liked?'Отметка снята.':'Отметка сохранена.')}>{entry.liked?'♥':'♡'} <span>Полезно</span></button><RouteAnchor href="#editorial-comments-title" onClick={e=>{e.preventDefault();box.current?.focus()}}>К комментариям</RouteAnchor></div>
  <h2 id="editorial-comments-title">Комментарии <span>{count}</span></h2>
  <p className="editorial-local-note">Комментарии хранятся только в этом браузере и не публикуются.</p>
  <form onSubmit={submit} aria-label="Добавить комментарий">
   <label htmlFor="editorial-comment">Ваш комментарий</label>
   <textarea id="editorial-comment" ref={box} value={text} maxLength={500} rows={2} placeholder="Напишите комментарий" disabled={count>=50} onChange={e=>setText(e.target.value)} />
   <div className="editorial-comment-actions"><span>{text.length}/500</span><button className="button" type="submit" disabled={!text.trim()||count>=50}>Добавить</button></div>
  </form>
  {status&&<p className="editorial-local-note" role="status">{status}</p>}
  {count>0?<ul className="editorial-comment-list">{entry.comments.map(c=><li key={c.id}><div className="editorial-avatar" aria-hidden="true">В</div><div><strong>Вы</strong><p>{c.text}</p></div><button type="button" aria-label="Удалить комментарий" onClick={()=>{save({...entry,comments:entry.comments.filter(x=>x.id!==c.id)},'Комментарий удалён.');if(count>=50)requestAnimationFrame(()=>box.current?.focus());else box.current?.focus()}}>Удалить</button></li>)}</ul>:<p className="editorial-local-note">Пока нет комментариев.</p>}
 </section>
}
export function EditorialArticle({article:a,query}:{article:Article;query:string}){
 const back=returnBlog(query), isScout=a.id==='karoq'
 const extraScout=[
  'Если выбираете такой автомобиль для города, оцените не только длину кузова. В тесном дворе важны обзор по зеркалам, положение передних стоек и место, которое нужно для открытия двери. Удобство лучше проверять с настроенным под себя сиденьем, а не по фотографии.',
  'Сравните предполагаемую комплектацию с конкретной машиной: одинаковые названия в карточках разных лет не гарантируют одинаковый набор оборудования. Уточните, есть ли нужные вам системы помощи при парковке и как они работают при манёвре.',
  'Для поездки за город сначала подумайте, кто поедет вместе с вами и что обычно лежит в багажнике. Проверьте крепления вещей, доступ к багажу при занятых сиденьях и удобство посадки сзади. Если рассчитываете на определённый привод, сверьте его с документами выбранной версии.',
 ]
 return <div className="abc-editorial-article" data-article={a.id}>
  <div className="editorial-shell"><Crumbs article back={back}/>
   <article className="editorial-story" aria-labelledby="editorial-article-title">
    <header><h1 id="editorial-article-title">{a.title}</h1><p className="editorial-meta">{a.category} <span>·</span> {a.minutes} мин чтения</p></header>
    <figure><img src={asset(a.image)} alt={a.alt} className="editorial-article-cover" decoding="async" fetchPriority="high"/></figure>
    <div className="editorial-story-copy"><p className="editorial-intro">{a.summary}</p>
     {a.sections.map((section,i)=><section key={section.heading}>
      {i===a.sections.length-1&&<figure><img src={asset(isScout?'fig-family':a.image)} alt="" className="editorial-article-cover" loading="lazy" decoding="async"/></figure>}
      <h2>{section.heading}</h2><p>{section.text}</p>
      {isScout&&i===0&&<><p>{extraScout[0]}</p><p>{extraScout[1]}</p></>}
      {isScout&&i===1&&<p>{extraScout[2]}</p>}
     </section>)}
    </div>
    <Discussion key={a.id} articleId={a.id}/>
    <aside className="editorial-question" style={{'--editorial-banner':cssAsset('selection-banner')} as CSSProperties} aria-labelledby="editorial-question-title">
     <h2 id="editorial-question-title">Остались вопросы?</h2><p>Посмотрите контакты или вернитесь к другим материалам.</p><div><RouteAnchor className="button" href="#/contacts">Открыть контакты</RouteAnchor><RouteAnchor className="button secondary" href={back}>К статьям</RouteAnchor></div>
    </aside>
   </article>
  </div>
 </div>
}

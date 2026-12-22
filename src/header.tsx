import {routeHashFromAnchor} from './route-mode'
import {readRouteHash} from './route-mode'
import {navigateRoute} from './route-mode'
import {RouteAnchor} from './route-link'
import {useCallback,useEffect,useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'
import {carImage,carTitle,price} from './data'
import type {FormEvent,MouseEvent,ReactNode,Ref} from 'react'
import './header.css'
import './header-navigation.css'
import {CatalogDirectory,MenuCards,MenuOverview,menuNames} from './header-navigation'
import type {MenuType} from './header-navigation'
import {searchCars} from './car-search'
import type {CompareTab} from './comparison-data'
import {VehicleCompare} from './vehicle-compare'
import {revisitHome,useOnRouteChange} from './site-navigation'

type Glyph = 'burger'|'close'|'pin'|'clock'|'chat'|'phone'|'chevron'|'heart'|'compare'|'search'|'arrow'
const glyphs:Record<Glyph,ReactNode>={
 burger:<path d="M3 5h18M3 12h18M3 19h18"/>,close:<path d="m5 5 14 14M19 5 5 19"/>,
 pin:<><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/></>,
 clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
 chat:<><path d="M20 11.5c0 4.8-3.9 8.5-8.7 8.5-1.4 0-2.6-.3-3.7-.9L4 20l.9-3.4A8.5 8.5 0 1 1 20 11.5Z"/><path d="M9 8.4c-.7.3-.6 1.2 0 2.3 1.1 2 2.9 3.2 4.8 3.5.8.1 1.4-.4 1.5-1l-2-.9-1 .8c-.9-.4-1.9-1.4-2.2-2.2l.7-.9L10 8.3Z"/></>,
 phone:<path d="M7 3 4.5 4.5c-1.1.7-.5 3.8 1.4 6.8 2 3.2 5 6.1 8.2 7.7 2.6 1.2 4.7 1.5 5.4.5l1.5-2.4-4.3-2.5-1.6 1.2a15 15 0 0 1-6.8-6.7l1.2-1.7L7 3Z"/>,
 chevron:<path d="m5 8 7 7 7-7"/>,
 heart:<path d="M12 21.3 3.9 13a5.2 5.2 0 0 1 7.35-7.35L12 6.4l.75-.75A5.2 5.2 0 0 1 20.1 13L12 21.3Z"/>,
 compare:<><rect x="4" y="3" width="6" height="18" rx="2"/><rect x="14" y="8" width="6" height="13" rx="2"/></>,
 search:<><circle cx="10.5" cy="10.5" r="6.7"/><path d="m15.4 15.4 5.2 5.2"/></>,arrow:<path d="M4 12h16m-6-6 6 6-6 6"/>,
}
function GlyphIcon({name,size=20}:{name:Glyph;size?:number}){
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name==='burger'?2.7:1.65} strokeLinecap="round" strokeLinejoin="round">{glyphs[name]}</svg>
}
import {useFigmaPopup} from './figma-popups'
type Panel='search'|'compare'|'callback'|'contacts'|'chat'|'used'|'credit'
const title:Record<Panel,string>={search:'Поиск автомобиля',compare:'Сравнение автомобилей',callback:'Обратный звонок',contacts:'Контакты',chat:'WhatsApp',used:'Авто с пробегом',credit:'Кредит и рассрочка'}
const note:Record<Exclude<Panel,'search'|'compare'>,string>={
 callback:'Обратный звонок пока недоступен.',
 contacts:'Адрес, телефон и часы работы пока не опубликованы.',
 chat:'Связь через мессенджер пока недоступна.',
 used:'Каталог автомобилей с пробегом пока недоступен.',
 credit:'Условия кредита и рассрочки не подключены. Сайт не рассчитывает ставку и не отправляет финансовые заявки.',
}
type HeaderSection='selection'|'about'|'techcenter'|'reviews'|'contacts'|'catalog'|'used'|'credit'|'offers'|'taxi'|'insurance'|'compare'|'favorites'|'blog'
function headerSection(path:string,query:string):HeaderSection|undefined{
 const matches=(base:string)=>path===base||path.startsWith(base+'/')
 if(matches('/selection'))return 'selection'
 if(matches('/catalog')||matches('/car')||matches('/trim')||matches('/collections'))return 'catalog'
 if(matches('/used'))return 'used'
 if(matches('/credit'))return 'credit'
 if(matches('/offers'))return 'offers'
 if(matches('/taxi'))return 'taxi'
 if(matches('/article')||matches('/blog'))return 'blog'
 for(const section of ['about','techcenter','reviews','contacts','insurance','compare','favorites'] as const){
  if(path==='/'+section)return section
 }
 if(path==='/'){
  const section=new URLSearchParams(query).get('section')
  switch(section){
   case 'quick':return 'selection'
   case 'journal':return 'blog'
   case 'autocredit':return 'credit'
   case 'dealer':case 'offers':return 'offers'
   case 'about':case 'reviews':case 'contacts':return section
  }
 }
}
export type HeaderControls={openCompare:(opener:HTMLElement)=>void}
export function Header({path,query,count,compare,toggleCompare,compareTab,compareHref,controlsRef}:{path:string;query:string;count:number;compare:string[];toggleCompare:(id:string)=>void;compareTab:CompareTab;compareHref:string;controlsRef:Ref<HeaderControls>}){
 const [menu,setMenu]=useState<MenuType|null>(null)
 // Retain the most recent panel while the hidden-state transition completes.
 const lastMenu=useRef<MenuType|null>(null)
 useLayoutEffect(()=>{if(menu)lastMenu.current=menu},[menu])
 const shownMenu=menu??lastMenu.current
 const [menuQuery,setMenuQuery]=useState('')
 const [panel,setPanel]=useState<Panel|null>(null)
 const [search,setSearch]=useState('')
 const showPopup=useFigmaPopup()
 const [logoError,setLogoError]=useState(false)
 const opener=useRef<HTMLElement|null>(null)
 const dropdown=useRef<HTMLElement|null>(null)
 const usedReturn=useRef('#/')
 const menuNav=useRef<HTMLElement>(null)
 const menuReturn=useRef<MenuType|null>(null)
 const fromMain=useRef(false)
 const burgerRef=useRef<HTMLButtonElement>(null)
 const dialog=useRef<HTMLDialogElement>(null)
 const compareTrigger=useRef<HTMLButtonElement>(null)
 useOnRouteChange(()=>{
  if(readRouteHash().split('?')[0]!=='#/used')usedReturn.current='#/'
  opener.current=null;fromMain.current=false;setMenu(null);setPanel(null)
 })
 useEffect(()=>{
  const el=dialog.current
  if(panel&&!el?.open){
   el?.showModal()
   if(panel==='search')el?.querySelector<HTMLInputElement>('input[type=search]')?.focus({preventScroll:true})
  }
  if(!panel&&el?.open)el.close()
 },[panel])
 const backMenu=useCallback(()=>{
  if(fromMain.current){
   menuReturn.current=menu;fromMain.current=false;setMenu('main')
  }else{
   setMenu(null)
   const trigger=dropdown.current
   if(trigger?.getClientRects().length)trigger.focus({preventScroll:true})
   else burgerRef.current?.focus({preventScroll:true})
  }
 },[menu])
 const toggleMenu=(kind:MenuType,e:MouseEvent<HTMLButtonElement>)=>{
  const nested=!!e.currentTarget.closest('.menu-mobile-links')
  if(!nested)dropdown.current=e.currentTarget
  fromMain.current=nested
  if(kind==='main')setMenuQuery('')
  setPanel(null);setMenu(menu===kind?null:kind)
 }
 useEffect(()=>{
  if(!menu)return
  const target=menuReturn.current&&menu==='main'?menuNav.current?.querySelector<HTMLElement>('[data-menu-target="'+menuReturn.current+'"]'):menuNav.current
  menuReturn.current=null
  target?.focus({preventScroll:true})
  const handler=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!document.querySelector('.fig-popup[open]')){e.preventDefault();backMenu()}}
  const outside=(e:PointerEvent)=>{if(e.target instanceof Element&&!e.target.closest('#source-dropdown,[aria-controls="source-dropdown"],[data-used-catalog],.fig-popup')){fromMain.current=false;setMenu(null)}}
  document.addEventListener('keydown',handler);document.addEventListener('pointerdown',outside)
  return()=>{document.removeEventListener('keydown',handler);document.removeEventListener('pointerdown',outside)}
 },[menu,backMenu])
 const follow=(e:MouseEvent<HTMLAnchorElement>)=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return
  e.preventDefault()
  const hash=routeHashFromAnchor(e.currentTarget)
  if(!hash)return
  if(readRouteHash()!==hash)navigateRoute(hash)
  else revisitHome(hash)
  setMenu(null);setPanel(null)
 }
 const open=useCallback((kind:Panel,target:HTMLElement,query='')=>{opener.current=target.closest('#source-dropdown')?dropdown.current:target;fromMain.current=false;setMenu(null);if(kind==='search')setSearch(query);setPanel(kind)},[])
 const submitMenuSearch=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();open('search',e.currentTarget,menuQuery)}
 useImperativeHandle(controlsRef,()=>({openCompare:target=>open('compare',target)}),[open])
 const close=()=>{
  setPanel(null)
  const trigger=opener.current
  opener.current=null
  if(!trigger)return
  if(trigger.isConnected&&trigger.getClientRects().length)trigger.focus({preventScroll:true})
  else if(trigger.matches('.mobile-compare-shortcut,.showcase-compare-open'))compareTrigger.current?.focus()
  else burgerRef.current?.focus({preventScroll:true})
 }
 const matching=panel==='search'&&search.trim()?searchCars(search):[]
 const section=headerSection(path,query)
 const current=(name:HeaderSection)=>section===name?'page' as const:undefined
 const usedActive=path==='/used'
 const categoryOpen=menu!==null&&menu!=='main'
 const usedOpen=usedActive&&!categoryOpen
 const usedHref=usedActive?(categoryOpen?'#/used'+(query?'?'+query:''):usedReturn.current):'#/used'
 const followUsed=(e:MouseEvent<HTMLAnchorElement>)=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return
  if(usedActive&&categoryOpen){e.preventDefault();setMenu(null);return}
  if(!usedActive){
   const source=readRouteHash()
   usedReturn.current=source.startsWith('#/')&&source.split('?')[0]!=='#/used'?source:'#/'
  }
  follow(e)
 }
 return <header className="source-header" data-category-open={categoryOpen}>
  <div className="source-utility"><div className="source-wrap utility-grid">
   <span className="utility-address"><GlyphIcon name="pin" size={16}/>ABC Auto+</span>
   <span className="utility-time"><GlyphIcon name="clock" size={16}/>Каталог автомобилей</span>
   <RouteAnchor className="utility-chat plain" aria-current={current('blog')} href="#/?section=journal" onClick={follow}>Блог</RouteAnchor>
   <button type="button" className="utility-phone plain" onClick={e=>open('contacts',e.currentTarget)}>Контакты</button>
   <button type="button" className="utility-callback plain" onClick={e=>showPopup('callback',e.currentTarget)}>Обратный звонок</button>
  </div></div>
  <div className="source-wrap source-main">
   <button ref={burgerRef} className="header-control plain source-burger" type="button" aria-label={menu==='main'?'Закрыть меню':'Открыть меню'} aria-expanded={menu==='main'} aria-controls="source-dropdown" onClick={e=>toggleMenu('main',e)}><GlyphIcon name={menu==='main'?'close':'burger'} size={29}/></button>
   <RouteAnchor className="source-logo" href="#/" aria-label="ABC Auto, главная" onClick={follow}>
    {logoError?<strong>ABC AUTO</strong>:<img src="./assets/abc-auto-logo.png" width="198" height="58" alt="ABC AUTO" onError={()=>setLogoError(true)}/>}
   </RouteAnchor>
   <span className="source-divider"/>
   <div className="source-anniversary"><span>Подбор авто</span><br/> под ваши задачи</div>
   <nav className="source-small" aria-label="Информация">
    <RouteAnchor href="#/selection/new" aria-current={current('selection')} onClick={follow}>Подбор авто</RouteAnchor>
    <RouteAnchor href="#/about" aria-current={current('about')} onClick={follow}>О компании</RouteAnchor><RouteAnchor className="plain" href="#/techcenter" aria-current={current('techcenter')} onClick={follow}>Техцентр</RouteAnchor>
    <RouteAnchor href="#/reviews" aria-current={current('reviews')} onClick={follow}>Отзывы</RouteAnchor>
    <RouteAnchor href="#/contacts" aria-current={current('contacts')} onClick={follow}>Контакты</RouteAnchor>
   </nav>
   <button className="source-phone plain" type="button" onClick={e=>open('contacts',e.currentTarget)} title="Контактная информация">
    <span className="phone-disc"><GlyphIcon name="phone" size={17}/></span><span><strong>Контакты</strong><small>Как связаться</small></span>
   </button>
   <button type="button" className="source-callback plain" onClick={e=>showPopup('callback',e.currentTarget)}>Обратный звонок</button>
  </div>
  <div className="source-wrap source-low">
   <nav className="source-categories" aria-label="Разделы каталога">
    <button type="button" className="plain" aria-current={current('catalog')} aria-expanded={menu==='catalog'} aria-controls="source-dropdown" onClick={e=>toggleMenu('catalog',e)}>Каталог авто <GlyphIcon name="chevron" size={15}/></button>
    <RouteAnchor className="plain" data-used-catalog="" aria-current={current('used')} data-used-open={usedOpen} aria-label={usedOpen?'Закрыть каталог «Авто с пробегом»':undefined} href={usedHref} onClick={followUsed}>Авто с пробегом <GlyphIcon name="chevron" size={15}/></RouteAnchor>
    <button type="button" className="plain" aria-controls="source-dropdown" aria-current={current('credit')} aria-expanded={menu==='credit'} onClick={e=>toggleMenu('credit',e)}>Кредит и рассрочка <GlyphIcon name="chevron" size={15}/></button>
    <button type="button" className="plain" aria-controls="source-dropdown" aria-current={current('offers')} aria-expanded={menu==='offers'} onClick={e=>toggleMenu('offers',e)}>Спецпредложения <GlyphIcon name="chevron" size={15}/></button>
    <RouteAnchor className="plain" href="#/taxi" aria-current={current('taxi')} onClick={follow}>Такси в кредит</RouteAnchor>
   </nav>
   <div className="source-icons" aria-label="Инструменты">
    <RouteAnchor className="header-control count-control" href="#/favorites" aria-label={'Избранное: '+count} aria-current={current('favorites')} onClick={follow}><GlyphIcon name="heart" size={24}/><span>{count}</span></RouteAnchor>
    <button ref={compareTrigger} aria-current={current('compare')} type="button" className="header-control count-control plain" aria-controls="header-dialog" aria-haspopup="dialog" aria-label={'Сравнение: '+compare.length} onClick={e=>{if(compareTab==='taxi')navigateRoute(compareHref);else open('compare',e.currentTarget)}}><GlyphIcon name="compare" size={23}/><span>{compare.length}</span></button>
    <button type="button" className="header-control plain" aria-label="Поиск автомобиля" onClick={e=>open('search',e.currentTarget)}><GlyphIcon name="search" size={24}/></button>
   </div>
  </div>
  <nav id="source-dropdown" ref={menuNav} tabIndex={-1} aria-label={menu?menuNames[menu]:undefined} className="source-dropdown mega-menu" data-view={shownMenu??undefined} hidden={!menu} inert={!menu}>
   {shownMenu&&<div key={shownMenu} className="source-wrap mega-menu-inner">
    {shownMenu==='main'?<>
     <form className="menu-inline-search" role="search" onSubmit={submitMenuSearch}><GlyphIcon name="search" size={22}/><input type="search" aria-label="Поиск автомобилей в меню" placeholder="Поиск" value={menuQuery} onChange={e=>setMenuQuery(e.target.value)}/><button type="submit">Найти</button></form>
     <MenuOverview follow={follow}/>
     <div className="menu-mobile-links">
      <div className="menu-mobile-primary">
       <button type="button" data-menu-target="catalog" aria-current={current('catalog')} onClick={e=>toggleMenu('catalog',e)}>Каталог авто</button>
       <RouteAnchor data-used-catalog="" aria-current={current('used')} data-used-open={usedOpen} aria-label={usedOpen?'Закрыть каталог «Авто с пробегом»':undefined} href={usedHref} onClick={followUsed}>Авто с пробегом</RouteAnchor>
       <button type="button" data-menu-target="credit" aria-current={current('credit')} onClick={e=>toggleMenu('credit',e)}>Кредит и рассрочка</button>
       <button type="button" data-menu-target="offers" aria-current={current('offers')} onClick={e=>toggleMenu('offers',e)}>Спецпредложения</button>
       <RouteAnchor href="#/taxi" aria-current={current('taxi')} onClick={follow}>Такси в кредит</RouteAnchor>
      </div>
      <div className="menu-mobile-secondary">
       <RouteAnchor href="#/insurance" aria-current={current('insurance')} onClick={follow}>Страхование</RouteAnchor>
       <RouteAnchor href="#/selection/new" aria-current={current('selection')} onClick={follow}>Подбор авто</RouteAnchor><RouteAnchor href="#/about" aria-current={current('about')} onClick={follow}>О компании</RouteAnchor>
       <RouteAnchor href="#/techcenter" aria-current={current('techcenter')} onClick={follow}>Техцентр</RouteAnchor><RouteAnchor href={compareHref} aria-current={current('compare')} onClick={follow}>Сравнение</RouteAnchor>
       <RouteAnchor href="#/reviews" aria-current={current('reviews')} onClick={follow}>Отзывы</RouteAnchor><RouteAnchor href="#/contacts" aria-current={current('contacts')} onClick={follow}>Контакты</RouteAnchor>
      </div>
      <div className="menu-contact-note"><GlyphIcon name="pin" size={20}/><div><strong>Контакты</strong><p>Адрес, телефон и часы работы пока не опубликованы.</p><RouteAnchor href="#/contacts" onClick={follow}>Открыть раздел</RouteAnchor> <button type="button" className="fig-popup-text" onClick={e=>showPopup('callback',e.currentTarget)}>Обратный звонок</button></div></div>
     </div>
    </>:<>
     <div className="menu-section-title">
      <button type="button" aria-label={fromMain.current?'Назад в меню':'Закрыть меню раздела'} onClick={backMenu}><GlyphIcon name="arrow"/></button>
      <h2>{shownMenu==='catalog'?'Каталог авто':menuNames[shownMenu]}</h2>
     </div>
     {shownMenu==='catalog'?<CatalogDirectory follow={follow}/>:<MenuCards kind={shownMenu} follow={follow}/>}
    </>}
   </div>}
  </nav>
  <dialog id="header-dialog" ref={dialog} className={'source-dialog'+(panel==='compare'?' is-compare':panel==='search'?' is-search':'')} aria-labelledby="header-dialog-title" onClose={close} onKeyDownCapture={e=>{
   if(panel==='search'&&e.key==='Escape'&&!e.nativeEvent.isComposing){
    e.preventDefault();e.stopPropagation();e.currentTarget.close()
   }
  }} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)setPanel(null)}}}>
   {panel&&<>
    {panel==='search'?<>
     <h2 id="header-dialog-title" className="sr">{title.search}</h2>
     <div className="menu-search-heading"><button type="button" className="header-control plain menu-search-back" aria-label="Закрыть поиск" onClick={()=>setPanel(null)}><GlyphIcon name="arrow"/></button>
     <label className="source-search"><span className="sr">Марка или модель</span><input type="search" value={search} placeholder="Поиск автомобилей" onChange={e=>setSearch(e.target.value)} autoFocus /></label></div>
     {search.trim()&&<p className={matching.length?"dialog-note menu-search-count":"dialog-note"} aria-live="polite">{matching.length?'Найдено: '+matching.length:'Ничего не найдено'}</p>}
     <div className="source-search-results">{matching.map(c=><RouteAnchor href={'#/car/'+c.id} key={c.id} onClick={follow}>
      <img src={carImage(c)} alt="" loading="lazy" decoding="async" />
      <span className="menu-result-copy"><strong>{carTitle(c)}</strong><small>{c.trim}{c.catalogPhoto?.kind==='generated'?' · ИИ-визуализация':''}</small><span className="menu-result-body">{c.body} · {c.year} г.</span><span className="menu-result-price">от {price(c.price)}</span></span>
      <span className="menu-result-detail">Подробнее <GlyphIcon name="arrow" size={17}/></span>
     </RouteAnchor>)}</div>
    </>:<>
     <div className="dialog-title"><h2 id="header-dialog-title">{title[panel]}</h2><button type="button" className="header-control plain" aria-label="Закрыть окно" onClick={()=>setPanel(null)}><GlyphIcon name="close"/></button></div>
     {panel==='compare'?<><RouteAnchor className="button secondary compare-full-link" href={compareHref} onClick={follow}>Открыть страницу сравнения</RouteAnchor><VehicleCompare ids={compare} toggle={toggleCompare}/></>:<p className="dialog-note">{note[panel]}</p>}
    </>}

   </>}
  </dialog>
 </header>
}

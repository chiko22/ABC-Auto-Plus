import {RouteAnchor} from './route-link'
import {useState} from 'react'
import {asset,carImage,carTitle} from './data'
import type {Car} from './data'
import {extraPhotos} from './garage-photos'
import type {GalleryPhoto} from './garage-photos'
type Frame={src:string;label:string;thumb?:string;credit?:GalleryPhoto}

export function CarPhotoGallery({car}:{car:Car}){
 const [position,setPosition]=useState(0)
 const name=carTitle(car)
 const extras=extraPhotos[car.id]??[]
 const basic={src:carImage(car),label:car.illustration?'Иллюстрация':'Фото из макета'}
 const frames:Frame[]=[basic,...(car.id==='toyota-camry'?[{src:asset('model-camry-side'),label:'Вид сбоку из макета'}]:[]),...extras.map(x=>({...x,credit:x}))]
 const shot=frames[position]
 if(car.catalogPhoto){
  const media=car.catalogPhoto
  const real=media.kind==='photo'
  return <div className="detail-gallery">
   <div className="detail-art detail-art-photo">
    <span className="car-badge">{real?'Фото модели':'ИИ-визуализация'}</span>
    <img src={media.src} alt={name+(real?' · фото модели':' · ИИ-визуализация')} fetchPriority="high"/>
   </div>
   <p className="detail-photo-caption">{media.detail} {real?'Цвет, год и комплектация могут отличаться.':'Не фотография реального автомобиля.'}</p>
   <p className="detail-photo-caption">{real?<><RouteAnchor href={media.source} target="_blank" rel="noopener noreferrer" title={media.title}>Фото: {media.author}</RouteAnchor> · <RouteAnchor href={media.licenseUrl} target="_blank" rel="noopener noreferrer">{media.license}</RouteAnchor> · {media.cropped?'кадрировано, ':''}уменьшено, WebP</>:<RouteAnchor href={media.reference} target="_blank" rel="noopener noreferrer">Референс модели</RouteAnchor>}</p>
  </div>
 }
 return <div className="detail-gallery">
  <div className={'detail-art'+(position?' detail-art-photo':'')}>
   <span className="car-badge">{position?'Пример модели':car.badge||(car.illustration?'Иллюстрация':'Пример автомобиля')}</span>
   {frames.length>1&&<div className="model-gallery-arrows"><button type="button" aria-label="Предыдущее фото" onClick={()=>setPosition(p=>(p-1+frames.length)%frames.length)}>←</button><button type="button" aria-label="Следующее фото" onClick={()=>setPosition(p=>(p+1)%frames.length)}>→</button></div>}
   <img src={shot.src} alt={car.illustration?'Схематичная иллюстрация: '+car.body:name+' · '+shot.label} fetchPriority="high"/>
  </div>
  {frames.length>1&&<>
   <div className="detail-thumbnails" role="group" aria-label="Фото автомобиля">
    {frames.map((frame,i)=><button type="button" key={frame.src} aria-label={frame.label} aria-pressed={position===i} onClick={()=>setPosition(i)}><img src={frame.thumb??frame.src} alt="" width={74} height={49} loading="lazy" decoding="async"/></button>)}
   </div>
   <p className="detail-photo-caption" aria-live="polite">{position?shot.label+' · Цвет, год и комплектация могут отличаться от карточки.':'Фото из исходного макета.'}</p>
   {position>0&&shot.credit&&<p className="detail-photo-caption"><RouteAnchor href={shot.credit.source} target="_blank" rel="noopener noreferrer">Фото: {shot.credit.author}</RouteAnchor> · <RouteAnchor href={shot.credit.licenseUrl} target="_blank" rel="noopener noreferrer">{shot.credit.license}</RouteAnchor> · уменьшено, WebP</p>}
  </>}
 </div>
}

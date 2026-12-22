import {useState} from 'react'
import {carImage,cars,carTitle,price} from './data'
import type {Car} from './data'

import {compareLimit} from './comparison-data'
export {compareLimit} from './comparison-data'
const fields:readonly [string,(c:Car)=>string][]=[
 ['Цена',c=>price(c.price)],['Двигатель',c=>c.engine],['Мощность',c=>c.hp+' л. с.'],['Коробка передач',c=>c.gear],
 ['Комплектация',c=>c.trim],['Привод',c=>c.drive],['Кузов',c=>c.body],['Год',c=>String(c.year)],['Цвет',c=>c.color],
]
const ordered=[...cars].sort((a,b)=>carTitle(a).localeCompare(carTitle(b),'ru'))

export function VehicleCompare({ids,toggle}:{ids:string[];toggle:(id:string)=>void}){
 const selected=ids.flatMap(id=>{const c=cars.find(x=>x.id===id);return c?[c]:[]})
 const [differences,setDifferences]=useState(false)
 const [search,setSearch]=useState('')
 const effective=differences&&selected.length>=2
 const rows=fields.map(([name,get])=>({name,values:selected.map(get)})).filter(row=>!effective||new Set(row.values).size>1)
 const matched=ordered.filter(c=>carTitle(c).toLocaleLowerCase('ru').includes(search.trim().toLocaleLowerCase('ru')))
 return <>
  <div className="compare-toolbar">
   <p className="dialog-note" aria-live="polite">Выбрано: {selected.length} из {compareLimit}. Цена и комплектация могут отличаться.</p>
   <label><input type="checkbox" checked={effective} disabled={selected.length<2} onChange={e=>setDifferences(e.target.checked)}/> Только различия</label>
  </div>
  {selected.length>0&&<>
   <p className="compare-hint" id="compare-instructions">Если столбцы не помещаются, прокрути таблицу вбок.</p>
   <div className="compare-results" tabIndex={0} role="region" aria-label="Таблица сравнения" aria-describedby="compare-instructions">
    <table><caption className="sr">{effective?'Различия автомобилей':'Характеристики автомобилей'}</caption>
     <thead><tr><th scope="col">Параметр</th>{selected.map(c=><th scope="col" key={c.id}><img src={carImage(c)} alt="" width={75} height={32}/>{carTitle(c)}{c.catalogPhoto?.kind==='generated'&&<small className="compare-media-note">ИИ-визуализация</small>}</th>)}</tr></thead>
     <tbody>{rows.map(({name,values})=><tr key={name}><th scope="row">{name}</th>{values.map((value,i)=><td key={selected[i].id}>{value}</td>)}</tr>)}</tbody>
    </table>
    {!rows.length&&<p className="compare-hint">У выбранных моделей нет различий по этим характеристикам.</p>}
   </div>
  </>}
  <label className="source-search compare-search">Изменить список <input type="search" value={search} placeholder="Найти марку или модель" onChange={e=>setSearch(e.target.value)} /></label>
  <div className="compare-options" role="group" aria-label="Выбор автомобилей">
   {matched.map(c=><label key={c.id}><input type="checkbox" checked={ids.includes(c.id)} disabled={ids.length>=compareLimit&&!ids.includes(c.id)} onChange={()=>{if(ids.length<2||ids.length===2&&ids.includes(c.id))setDifferences(false);toggle(c.id)}}/> {carTitle(c)}</label>)}
  </div>
  {!matched.length&&<p className="compare-hint" role="status">Нет моделей с таким названием.</p>}
 </>
}

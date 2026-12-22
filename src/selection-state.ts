import {useSyncExternalStore} from 'react'
import {compareChoices,compareLimit,comparisonKey,readCompareLists} from './comparison-data'
import type {CompareTab} from './comparison-data'
import {cars} from './data'
import {readTaxiFavorites,taxiModels,taxiStorageKey} from './taxi-favorites'
import {readUsedFavorites,usedStorageKey} from './used-favorites'

const newFavoritesKey='abc-auto-favorites-v1'
const carIds=new Set(cars.map(c=>c.id))
const taxiIds=new Set(taxiModels.map(c=>c.id))

function readNewFavorites(){
 try{
  const raw:unknown=JSON.parse(localStorage.getItem(newFavoritesKey)??'[]')
  return Array.isArray(raw)?[...new Set(raw.filter((id):id is string=>typeof id==='string'&&carIds.has(id)))]:[]
 }catch{return []}
}

// Storage is written only for local user actions. Cross-tab updates and clear()
// refresh the snapshot without writing it back or turning missing keys into [].
function persistentStore<T>(key:string,read:()=>T){
 let snapshot:T
 let serialized:string|undefined
 const listeners=new Set<()=>void>()
 const getSnapshot=()=>{
  if(serialized===undefined){snapshot=read();serialized=JSON.stringify(snapshot)}
  return snapshot
 }
 function replace(value:T,persist:boolean){
  const next=JSON.stringify(value)
  if(next===serialized)return
  snapshot=value
  serialized=next
  if(persist){try{localStorage.setItem(key,next)}catch{/* Keep this tab usable when storage fails. */}}
  listeners.forEach(notify=>notify())
 }
 function onStorage(event:StorageEvent){
  if(event.key!==key&&event.key!==null)return
  if(event.storageArea&&event.storageArea!==window.localStorage)return
  replace(read(),false)
 }
 return {
  getSnapshot,
  subscribe(notify:()=>void){
   if(listeners.size===0)window.addEventListener('storage',onStorage)
   listeners.add(notify)
   return ()=>{
    listeners.delete(notify)
    if(listeners.size===0){window.removeEventListener('storage',onStorage);serialized=undefined}
   }
  },
  update(updater:(current:T)=>T){replace(updater(getSnapshot()),true)},
 }
}

const stores={
 new:persistentStore(newFavoritesKey,readNewFavorites),
 used:persistentStore(usedStorageKey,readUsedFavorites),
 taxi:persistentStore(taxiStorageKey,readTaxiFavorites),
}
const comparison=persistentStore(comparisonKey,readCompareLists)
const toggle=(items:string[],id:string)=>items.includes(id)?items.filter(item=>item!==id):[...items,id]
function toggleFavorite(tab:CompareTab,id:string){
 if(!(tab==='taxi'?taxiIds:carIds).has(id))return
 stores[tab].update(items=>toggle(items,id))
}
function toggleComparison(tab:CompareTab,id:string){
 if(!compareChoices(tab).some(c=>c.id===id))return
 comparison.update(lists=>{
  const current=lists[tab]
  if(current.length>=compareLimit&&!current.includes(id))return lists
  return {...lists,[tab]:toggle(current,id)}
 })
}
function selectionActions(tab:CompareTab){
 return {toggle:(id:string)=>toggleFavorite(tab,id),toggleCompare:(id:string)=>toggleComparison(tab,id)}
}
const actions={new:selectionActions('new'),used:selectionActions('used'),taxi:selectionActions('taxi')}

export function useSelections(){
 const saved=useSyncExternalStore(stores.new.subscribe,stores.new.getSnapshot)
 const usedSaved=useSyncExternalStore(stores.used.subscribe,stores.used.getSnapshot)
 const taxiSaved=useSyncExternalStore(stores.taxi.subscribe,stores.taxi.getSnapshot)
 const comparisons=useSyncExternalStore(comparison.subscribe,comparison.getSnapshot)
 return {
  comparisons,
  favorites:{new:saved,used:usedSaved,taxi:taxiSaved},
  toggleFavorite,
  toggleComparison,
  new:{saved,compare:comparisons.new,...actions.new},
  used:{saved:usedSaved,compare:comparisons.used,...actions.used},
  taxi:{saved:taxiSaved,compare:comparisons.taxi,...actions.taxi},
 }
}

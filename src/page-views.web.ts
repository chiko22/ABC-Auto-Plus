// Web entry points are loaded only when their route is visited.
import {createElement,lazy} from 'react'
import type {ComponentType,ComponentProps} from 'react'

// Lazy navigation stays lazy; only the initial route is resolved before
// replacing the static document, so it never collapses to the loading fallback.
function loadable<T extends ComponentType<any>>(loader:()=>Promise<{default:T}>){
 let pending:ReturnType<typeof loader>|undefined
 let initial:T|undefined
 const load=()=>pending??=loader()
 const Lazy=lazy(load)
 const View=(props:ComponentProps<T>)=>createElement((initial??Lazy) as ComponentType<ComponentProps<T>>,props)
 return Object.assign(View,{preload:async()=>{initial=(await load()).default}})
}
export const ModelPage=loadable(()=>import('./model-page').then(m=>({default:m.ModelPage})))
export const TrimPage=loadable(()=>import('./trim-page').then(m=>({default:m.TrimPage})))
export const InsurancePage=loadable(()=>import('./insurance-page').then(m=>({default:m.InsurancePage})))
export const ExpressCredit=loadable(()=>import('./express-credit').then(m=>({default:m.ExpressCredit})))
export const CollectionsPage=loadable(()=>import('./collections-page').then(m=>({default:m.CollectionsPage})))
export const CollectionDetailPage=loadable(()=>import('./collection-detail-page').then(m=>({default:m.CollectionDetailPage})))
export const EditorialBlog=loadable(()=>import('./editorial-pages').then(m=>({default:m.EditorialBlog})))
export const EditorialArticle=loadable(()=>import('./editorial-pages').then(m=>({default:m.EditorialArticle})))
export const ModelCreditPage=loadable(()=>import('./model-credit-page').then(m=>({default:m.ModelCreditPage})))
export const NotFoundPage=loadable(()=>import('./not-found-page').then(m=>({default:m.NotFoundPage})))
export const NewSelectionPage=loadable(()=>import('./new-selection-page').then(m=>({default:m.NewSelectionPage})))
export const ContactsPage=loadable(()=>import('./contacts-page').then(m=>({default:m.ContactsPage})))
export const CustomerReviewsPage=loadable(()=>import('./customer-reviews-page').then(m=>({default:m.CustomerReviewsPage})))
export const TechcenterPage=loadable(()=>import('./techcenter-page').then(m=>({default:m.TechcenterPage})))
export const AboutPage=loadable(()=>import('./about-page').then(m=>({default:m.AboutPage})))
export const CreditPage=loadable(()=>import('./credit-page').then(m=>({default:m.CreditPage})))
export const UsedCatalogPage=loadable(()=>import('./used-catalog-page').then(m=>({default:m.UsedCatalogPage})))
export const UsedDetailPage=loadable(()=>import('./used-detail-page').then(m=>({default:m.UsedDetailPage})))
export const ComparePage=loadable(()=>import('./compare-page').then(m=>({default:m.ComparePage})))
export const TaxiDetailPage=loadable(()=>import('./taxi-detail-page').then(m=>({default:m.TaxiDetailPage})))
export const TaxiCreditPage=loadable(()=>import('./taxi-credit-page').then(m=>({default:m.TaxiCreditPage})))

const routeViews:Record<string,{preload:()=>Promise<void>}>={car:ModelPage,trim:TrimPage,insurance:InsurancePage,'credit-program':ExpressCredit,collections:CollectionsPage,collection:CollectionDetailPage,blog:EditorialBlog,article:EditorialArticle,'model-credit':ModelCreditPage,'not-found':NotFoundPage,selection:NewSelectionPage,contacts:ContactsPage,reviews:CustomerReviewsPage,techcenter:TechcenterPage,about:AboutPage,credit:CreditPage,used:UsedCatalogPage,'used-detail':UsedDetailPage,compare:ComparePage,'taxi-detail':TaxiDetailPage,taxi:TaxiCreditPage}
export const prepareInitialPage=(kind:string)=>Object.hasOwn(routeViews,kind)?routeViews[kind].preload():Promise.resolve()

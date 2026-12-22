import type {ComponentProps} from 'react'
import {routeHref} from './route-mode'
// Remains a genuine HTML anchor; modified clicks and copied URLs work normally.
export function RouteAnchor({href,...props}:ComponentProps<'a'>){
 return <a {...props} href={routeHref(href)}/>
}

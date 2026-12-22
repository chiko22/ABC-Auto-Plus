// Measured vehicle bounds as percentages of each original raster (with wheel clearance).
// Only the card preview is framed. Original image bytes and detail-page photos are unchanged.
type PhotoBounds=readonly [width:number,height:number,left:number,top:number,right:number,bottom:number]
export const photoBounds:Readonly<Partial<Record<string,PhotoBounds>>> = {
 'skoda-octavia':[294,165,3,0,95,91],
 'kia-rio':[835,414,0,0,97,93],
 'toyota-camry':[600,333,0,7,100,92],
 'toyota-rav4':[920,459,8,0,93,89],
 'mazda-3':[674,347,4,0,99,89],
 'skoda-karoq':[891,339,12,0,90,94],
 'brilliance-v5':[1280,960,4,16,94,88],
 'citroen-c4':[1280,950,8,28,94,82],
 'ford-focus':[1280,580,0,5,98,96],
 'haima-7':[1280,960,12,15,94,85],
 'lifan-x60':[1280,960,14,10,94,88],
 'peugeot-408':[1280,1013,4,19,93,87],
 'uaz-patriot':[1280,868,0,0,99,100],
 'hyundai-solaris':[1280,812,0,5,100,99],
 'changan-cs35-plus':[1280,960,1,23,99,94],
 'datsun-mi-do':[1280,786,1,5,98,97],
 'foton-tunland':[1280,771,5,6,98,97],
 'haval-jolion':[1280,720,4,10,96,99],
 'ravon-nexia-r3':[1280,599,0,7,100,99],
 'zotye-t600':[1280,753,5,8,97,96],
 'chery-tiggo-4-pro':[1280,846,5,12,93,95],
 'dongfeng-ax7':[1280,855,1,5,98,99],
 'gac-gs8':[1280,756,0,5,95,100],
 'honda-cr-v':[1280,862,2,5,97,96],
 'mitsubishi-outlander':[1280,680,1,8,98,100],
 'renault-duster':[1280,928,9,17,92,95],
 'volkswagen-polo':[1280,823,0,24,99,85],
 'cheryexeed-txl':[1280,960,0,20,97,100],
 'dw-hower-h3':[1280,853,4,15,96,86],
 'geely-coolray':[1280,832,16,6,97,98],
 'jac-s3':[1280,720,0,18,99,99],
 'nissan-qashqai':[1280,801,4,20,100,85],
 'ssangyong-actyon':[1280,854,17,18,75,94],
 'chevrolet-cobalt':[1280,960,0,23,82,80],
 'faw-besturn-x80':[1280,961,9,16,99,91],
 'great-wall-hover-h5':[1280,960,12,0,84,91],
 'lada-vesta-sw':[1280,627,0,0,99,100],
 'opel-zafira':[1280,960,2,29,100,90],
 'suzuki-swift':[1280,852,2,13,99,92],
}

export const catalogueAspect=1.82
export function frameVehicle(id:string){
 const bounds=photoBounds[id]
 if(!bounds)return undefined
 const [width,height,left,top,right,bottom]=bounds
 const aspect=width/height
 // Limit both axes by the car, not by the image edges. This preserves the wheels,
 // avoids distortion, and reserves working room above the car for the badge.
 const w=Math.min(86/(right-left),72*aspect/(catalogueAspect*(bottom-top)))
 const h=w*catalogueAspect/aspect
 const pct=(x:number)=>x.toFixed(3)+'%'
 return {width:pct(100*w),height:pct(100*h),left:pct(50-w*(left+right)/2),top:pct(56-h*(top+bottom)/2)}
}

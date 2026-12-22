// Brand directory order from the five columns in the ABC Auto+ desktop frame.
export const brandColumns = [
 ['Kia','Brilliance','Citroen','Ford','Haima','Lifan','Peugeot','UAZ'],
 ['Hyundai','Changan','Datsun','Foton','Haval','Mazda','Ravon','Zotye'],
 ['Škoda','Chery','Dongfeng','GAC','Honda','Mitsubishi','Renault'],
 ['Volkswagen','CheryExeed','DW Hower','Geely','JAC','Nissan','SsangYong'],
 ['Toyota','Chevrolet','FAW','Great Wall','Lada','Opel','Suzuki'],
] as const
export type Brand = (typeof brandColumns)[number][number]
export const brands: Brand[] = [...brandColumns.flat()]
export const brandLogo=(column:number,row:number)=>'./assets/brands/brand-'+column+'-'+row+'.svg'

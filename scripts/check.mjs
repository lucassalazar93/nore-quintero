import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {products,catalog} from '../dist/src/content/products.js';
import {siteConfig} from '../dist/src/config/site.js';
import {calendar,pairings,corporate} from '../dist/src/content/funnel.js';
import {seasons} from '../dist/src/content/season.js';
const root=resolve('dist');
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(resolve(dir,e.name)):[resolve(dir,e.name)]);}
let count=0;
for(const file of walk(resolve(root,'src')).filter(f=>f.endsWith('.js'))){
 execFileSync(process.execPath,['--check',file]);
 const source=readFileSync(file,'utf8');
 const normalizedFile=file.replaceAll('\\','/');
 for(const m of source.matchAll(/from\s+['"]([^'"]+)['"]/g)){
  const target=resolve(dirname(file),m[1]);if(!existsSync(target))throw Error('Missing import: '+target);
  const normalizedTarget=target.replaceAll('\\','/');
  if(normalizedFile.includes('/domain/')&&!normalizedTarget.includes('/domain/'))throw Error('Domain dependency violation');
  if(normalizedFile.includes('/application/')&&!/\/(domain|application)\//.test(normalizedTarget))throw Error('Application dependency violation');
 }
 if(/\/(domain|application)\//.test(normalizedFile)&&/\b(document|window|localStorage|navigator)\b/.test(source))throw Error('Browser API in core');
 count++;
}
const html=readFileSync(resolve(root,'index.html'),'utf8');
for(const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)){if(/^(https?:|mailto:|tel:)/.test(m[1]))continue;if(!existsSync(resolve(root,m[1])))throw Error('Missing asset '+m[1]);}
console.log(`${count} modules checked: syntax, local references and dependency direction.`);
for(const product of products){
 for(const file of [product.image,...product.gallery].filter(Boolean)){
  if(!/^[a-zA-Z0-9_./-]+\.(png|jpe?g|webp|avif)$/i.test(file) || file.includes('..') || !existsSync(resolve(root,'assets',file)))throw Error('Foto inválida o inexistente: '+product.id+' → '+file);
 }
 if(product.gallery.length&&!product.image)throw Error('La galería necesita una foto principal: '+product.id);
 const whole=value=>Number.isInteger(value)&&value>0;
 if(product.price!==null&&!whole(product.price))throw Error('Precio inválido (entero en pesos, sin puntos) en '+product.id);
 if(product.price!==null&&product.presentations.length)throw Error('Usa `price` o `presentations`, no ambos: '+product.id);
 if(product.min!==null&&!whole(product.min))throw Error('Pedido mínimo inválido en '+product.id);
 if(!Array.isArray(product.includes)||product.includes.some(item=>typeof item!=='string'||!item.trim()))throw Error('«Incluye» debe ser una lista de textos: '+product.id);
 if(product.highlight!==null&&(typeof product.highlight!=='string'||!product.highlight.trim()))throw Error('`highlight` debe ser el texto del sello: '+product.id);
 if(product.steps&&(!product.steps.title||!Array.isArray(product.steps.items)||!product.steps.items.length))throw Error('Instrucciones incompletas en '+product.id);
 const labels=new Set();
 for(const item of product.presentations){
  if(!item.label||typeof item.label!=='string')throw Error('Presentación sin nombre en '+product.id);
  if(labels.has(item.label))throw Error('Presentación repetida en '+product.id+': '+item.label);
  labels.add(item.label);
  if(item.price!==undefined&&item.price!==null&&(!Number.isInteger(item.price)||item.price<=0))throw Error('Precio inválido (entero en pesos, sin puntos) en '+product.id+' → '+item.label);
  if(item.min!==undefined&&!whole(item.min))throw Error('Pedido mínimo inválido en '+product.id+' → '+item.label);
 }
}
if(siteConfig.whatsappNumber && !/^\d{7,15}$/.test(siteConfig.whatsappNumber))throw Error('WhatsApp debe contener de 7 a 15 dígitos, sin + ni espacios.');
const seen=new Set();
for(const section of catalog){
 if(!section.section||!Array.isArray(section.items)||!section.items.length)throw Error('Sección vacía o sin nombre en products.js');
 for(const item of section.items){
  for(const field of ['id','name','tag','description','detail'])if(!item[field])throw Error('Falta "'+field+'" en un producto de la sección '+section.section);
  if(!/^[a-z0-9-]+$/.test(item.id))throw Error('Id inválido (usa minúsculas, números y guiones): '+item.id);
  if(seen.has(item.id))throw Error('Id repetido en el catálogo: '+item.id);
  seen.add(item.id);
 }
}
const highlighted=products.filter(p=>p.highlight).map(p=>p.id);
if(highlighted.length>1)throw Error('Solo un producto puede llevar `highlight` (si todo brilla, nada destaca): '+highlighted.join(', '));
console.log(`Catálogo: ${catalog.length} secciones, ${products.length} productos, ids únicos.${highlighted.length?' Producto insignia: '+highlighted[0]+'.':''}`);

const ids=new Set(products.map(p=>p.id)),sections=new Set(products.map(p=>p.category));
for(const c of calendar)if(!sections.has(c.section))throw Error('Fecha especial con sección inexistente: '+c.id);
for(const [section,list] of Object.entries(pairings.bySection)){if(!sections.has(section))throw Error('Combinación con sección inexistente: '+section);for(const id of list)if(!ids.has(id))throw Error('Combinación con producto inexistente: '+id);}
for(const service of corporate){for(const id of service.options)if(!ids.has(id))throw Error('Servicio para empresas con producto inexistente: '+service.id+' → '+id);for(const id of service.prompt??[])if(!service.options.includes(id))throw Error('Aviso de empresas fuera de las opciones del servicio: '+service.id+' → '+id);}
console.log(`Embudo: ${calendar.length} fechas especiales, combinaciones por sección y ${corporate.length} servicios para empresas verificados.`);
const page=readFileSync(resolve(root,'index.html'),'utf8');
// Temporada: fechas válidas en la meta de index.html, contenido para esa temporada y una guía sin ids rotos ni repetidos.
const seasonMeta=(page.match(/<meta name="nore-season" content="([^"]*)"/)||[])[1];
let seasonNote='sin temporada configurada';
if(seasonMeta!==undefined){
 const [name,from,to]=seasonMeta.split(' '),date=/^\d{4}-\d{2}-\d{2}$/;
 if(!name||!date.test(from||'')||!date.test(to||'')||from>to)throw Error('<meta name="nore-season"> debe ser «nombre AAAA-MM-DD AAAA-MM-DD», con la fecha inicial antes de la final');
 const season=seasons[name];if(!season)throw Error('La temporada «'+name+'» de index.html no está en content/season.js');
 const used=new Set();
 for(const group of season.groups){if(!group.title||!group.items?.length)throw Error('Grupo de temporada sin título o vacío en '+name);if(group.cover&&!group.items.includes(group.cover))throw Error('La portada del grupo «'+group.title+'» no está en el grupo: '+group.cover);for(const id of group.items){if(!ids.has(id))throw Error('Guía de temporada con producto inexistente: '+id);if(used.has(id))throw Error('Producto repetido en la guía de temporada: '+id);used.add(id);}}
 if(!page.includes('class="is-'+name)&&!page.includes(' is-'+name))throw Error('index.html no tiene textos de temporada (.is-'+name+')');
 // Encargos de temporada: fotos presentes (grande y de 560 px), textos y mensaje completos, disparadores de la guía.
 const promoIds=new Set(),groupsCount=season.groups.length+((season.promos??[]).length?1:0);
 for(const promo of season.promos??[]){
  if(!promo.id||promoIds.has(promo.id))throw Error('Encargo sin id o repetido: '+promo.id);promoIds.add(promo.id);
  for(const field of ['kicker','title','text','cta','message','image'])if(!promo[field])throw Error('Falta "'+field+'" en el encargo '+promo.id);
  if(!promo.card?.title||!promo.card?.text||!promo.card?.image)throw Error('Falta la tarjeta (card) del encargo '+promo.id);
  const files=[promo.image,promo.card.image,...(promo.options??[]).map(o=>o.image)];
  for(const file of files)for(const dir of ['navidad','navidad/sm'])if(!existsSync(resolve(root,'assets',dir,file)))throw Error('Falta la foto '+dir+'/'+file+' del encargo '+promo.id);
  if(promo.options){if(!promo.message.includes('{items}'))throw Error('El mensaje del encargo '+promo.id+' necesita {items}');for(const o of promo.options)if(!o.name||!o.text||!o.label)throw Error('Opción incompleta en el encargo '+promo.id);}
  if(promo.product&&!ids.has(promo.product))throw Error('El encargo '+promo.id+' apunta a un producto inexistente: '+promo.product);
  if(promo.trigger&&!/^guia-\d+$/.test(promo.trigger))throw Error('Disparador inválido en el encargo '+promo.id+': usa guia-1, guia-2…');
  if(promo.trigger&&Number(promo.trigger.slice(5))>groupsCount)throw Error('El encargo '+promo.id+' apunta a un grupo que no existe: '+promo.trigger);
 }
 if(promoIds.size&&!page.includes('id="promo-dialog"'))throw Error('Faltan el diálogo de encargos (#promo-dialog) en index.html');
 seasonNote=`${name} del ${from} al ${to}, ${used.size} productos en la guía y ${promoIds.size} encargos`;
}
console.log('Temporada: '+seasonNote+'.');
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(siteConfig.email))throw Error('Correo de la tienda inválido en config/site.js');
if(!page.includes('mailto:'+siteConfig.email))throw Error('El correo del pie de página no coincide con config/site.js');
// Vista previa al compartir: dirección absoluta del sitio publicado e imagen presente y liviana.
const share=(page.match(/property="og:image" content="([^"]+)"/)||[])[1];
if(!/^https:\/\/[^/]+$/.test(siteConfig.url))throw Error('`url` en config/site.js debe ser la dirección pública, con https y sin barra final');
if(!share||!share.startsWith(siteConfig.url+'/'))throw Error('og:image debe ser una dirección absoluta que empiece por '+siteConfig.url);
for(const tag of ['rel="canonical" href="','property="og:url" content="'])if(!page.includes(tag+siteConfig.url+'/"'))throw Error('La dirección del sitio en index.html no coincide con config/site.js: '+tag);
const shareFile=resolve(root,share.slice(siteConfig.url.length+1));
if(!existsSync(shareFile))throw Error('Falta la imagen para compartir: '+share);
if(readFileSync(shareFile).length>300*1024)throw Error('La imagen para compartir pesa más de 300 KB: WhatsApp puede no mostrarla');
const pending=products.filter(p=>!p.image).length,unpriced=products.filter(p=>!p.presentations.length&&p.price===null).length,minimums=products.filter(p=>p.min||p.presentations.some(item=>item.min)).length;
console.log(`Publicable como sitio estático. Pendientes de contenido: ${pending} fotos de catálogo; ${unpriced} productos sin precio (se cotizan); ${minimums} con pedido mínimo; WhatsApp ${siteConfig.whatsappNumber?'configurado':'sin configurar'}. Revisar LISTO-PARA-PUBLICAR.md.`);

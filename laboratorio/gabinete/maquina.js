// Tres cuadernillos independientes de papel. El único estado es la selección de cada hoja.
import {indice,codigo,tecnica,limites} from './memoria.js'

export const rotulos=[['Pera','Flor','Pájaro'],tecnica,limites]
export const secciones=['Objeto','Técnica','Restricción']
export function combinar(hojas,columna){
  if(columna===undefined)return codigo((indice(hojas)+13)%27)
  return hojas.map((n,i)=>i===columna?(n+1)%3:n)
}
const signos=[
 [
  '<path d="M79 59C77 44 72 35 65 29M77 48Q84 7 129 10Q124 47 77 48Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M80 56C45 56 56 89 31 119C-9 170 39 211 80 211C122 211 169 170 129 118C107 89 115 56 80 56Z"/>',
  '<g transform="translate(80 82)">'+Array.from({length:8},(_,i)=>'<ellipse rx="21" ry="39" cy="-33" transform="rotate('+i*45+')"/>').join('')+'<circle r="18" fill="#fcf4e5"/></g><path d="M81 203Q62 161 84 130M76 189Q83 152 139 147Q116 180 76 189M75 180Q65 153 25 151Q45 176 75 180" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
  '<path d="M11 148Q48 161 63 120Q85 45 132 64L153 86L130 90Q128 151 84 159Q53 169 5 191L34 163Z"/><path class="lk-ala" transform-origin="90 100" d="M81 121Q31 117 12 37C36 67 86 60 98 92Z"/><circle cx="116" cy="78" r="6" fill="#fff7eb"/><path d="M100 104Q85 155 42 144" stroke="#fff7eb" stroke-width="4" fill="none"/>'
 ],
 [
  '<path d="M78 117L61 145A27 27 0 1 1 45 135Q51 135 56 123L69 102L15 16Q12 49 77 130L81 126L98 146A27 27 0 1 0 115 135Q108 135 104 125L21 18L77 115ZM142 19Q150 43 99 110L85 92Z" fill-rule="evenodd"/><path d="M73 128C60 98 12 53 20 18L104 123L120 153L100 155Z"/><circle cx="45" cy="162" r="15.6" fill="#fcf3e3"/><circle cx="115" cy="162" r="15.6" fill="#fcf3e3"/><circle cx="80" cy="113" r="4.6" fill="#fcf3e3"/>',
  '<path d="M9 172C25 118 137 39 130 81S57 156 43 96S121 19 120 47S8 154 47 173S150 98 146 136S119 189 67 200" stroke="currentColor" stroke-width="9" stroke-linecap="round" fill="none"/>',
  Array.from({length:5},(_,i)=>Array.from({length:4},(_,j)=>'<circle cx="'+(26+36*j)+'" cy="'+(38+36*i)+'" r="'+(6+(i+j)%4*2.8)+'"/>').join('')).join('')
 ],
 [
  '<circle cx="58" cy="82" r="52" fill="#0b3097"/><circle cx="104" cy="135" r="52" fill="#be0025" class="lk-multiplicar"/>',
  '<circle cx="47" cy="64" r="39"/><rect x="75" y="73" width="76" height="76" fill="#be0025"/><path d="M10 192L65 101L118 192Z" fill="#dd972a" class="lk-multiplicar"/>',
  '<path d="M9 69Q40 18 88 51Q120 76 150 41V79Q125 108 76 84Q45 63 9 110Z"/><path d="M9 125Q42 77 87 108Q114 130 150 99V134Q116 165 76 138Q47 117 9 165Z" fill="#be0025"/><path d="M9 178Q33 138 82 162Q127 188 150 151V178Q132 211 82 193Q37 167 9 211Z" fill="#df9724"/>'
 ]
]
export function pagina(i,v){
  return `<span class="lm-hoja" aria-hidden="true"><svg class="lm-tinta" viewBox="0 0 160 220" fill="currentColor">${signos[i][v]}</svg><span>${rotulos[i][v]}</span></span>`
}
export function libro(hojas){
  const espiral='<span class="lm-espiral" aria-hidden="true">'+
    '<span><i></i><i></i></span>'.repeat(5)+'</span>'
  return `<div class="lm-libro" role="group" aria-label="Libro de tres solapas. Tocá cada hoja para cambiarla.">
    ${hojas.map((v,i)=>`<button class="lm-solapa" type="button" aria-label="${etiqueta(i,v)}">${pagina(i,v)}${espiral}</button>`).join('')}
  </div>`
}
export const etiqueta=(i,v)=>secciones[i]+', '+rotulos[i][v]+'. Pasar hoja'

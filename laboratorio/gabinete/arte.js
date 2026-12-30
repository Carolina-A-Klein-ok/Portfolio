import {marca} from './marca.js'
const brillo='M0-17 Q1-1 12 0Q1 1 0 17Q-1 1-12 0Q-1-1 0-17Z'
const chispa=(x,y,s=1,c='#b51020',r=0)=>`<g class="lk-estrella" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path class="lk-chispa" fill="${c}" d="${brillo}"/></g>`
export function oro(x,y,s=1,r=0){return chispa(x,y,s,'#c09142',r)}
// Tres matrices de tinta para cartas y sello. Los calados dejan pasar el papel.
export const ave=`<g fill="#1235a5">
  <g class="lk-ala" transform-origin="154 148">
    <path d="M111 174C90 158 60 125 50 73C86 99 130 96 169 117L176 145Z"/>
    <path fill="#fcf6e7" d="M67 102Q81 117 105 113Q86 112 67 102M70 117Q91 134 112 130Q84 126 70 117M82 134Q102 151 125 146Q104 144 82 134"/>
  </g>
  <path d="M6 172q33 18 61 20l44-18Q135 135 169 117C189 103 226 108 237 136C261 193 197 237 128 209L77 207 18 239 44 201Z"/>
  <path fill="#fcf6e7" d="M135 201Q198 223 231 154C226 214 165 223 135 201"/>
  <g class="lk-aleta" transform-origin="177 164">
    <path fill="#fcf6e7" d="M92 183Q149 183 174 151C209 154 184 194 140 196Q115 196 92 183"/>
    <path d="M94 183Q141 191 174 156Q158 192 94 183M123 192Q165 184 178 159Q165 190 123 192"/>
  </g>
  <circle cx="206" cy="141" r="11" fill="#fff4da"/><circle cx="209" cy="141" r="6" fill="#132063"/>
  <path fill="#be0025" d="M237 134L274 148 240 165Z"/><path fill="#810019" d="M240 165L274 148 241 150Z"/>
  <path d="M186 162l2-5m4 5 2-5" stroke="#be0025" stroke-width="2.9" stroke-linecap="round"/>
</g>`
export const flor=`<g fill="#be0025">
 <path d="M121 252Q101 196 140 96Q111 209 126 251ZM115 201Q69 172 60 129Q106 154 115 201M120 234Q147 170 216 169Q142 203 120 234"/>
 <path fill="none" stroke="#fcf1d6" stroke-width="1.3" d="M76 152Q106 186 116 213M117 235Q146 197 197 178"/>
 <g transform="translate(148 89)">
 ${Array.from({length:10},(_,i)=>`<g transform="rotate(${36*i}) scale(${.9+(i%3)*.055} ${.89+(i*2%5)*.04})"><path d="M-3 4C-13-7-45-68-18-77C-7-94 6-83 9-73C43-74 16-15 3-5Z" fill="${['#be0025','#be091e','#a50921'][i%3]}" stroke="#fcf2df" stroke-width=".76"/><path d="M-6-8Q-16-28-10-68Q-13-39-6-8M1-8Q12-30 10-59Q10-28 1-8" fill="#f08f79"/></g>`).join('')}
 <circle r="13" fill="#f1c873"/>${Array.from({length:15},(_,i)=>`<circle r="1.9" fill="#8d001a" cy="${-4-i%3*3.6}" transform="rotate(${137*i})"/>`).join('')}</g></g>`
export const pera=`<g fill="#19255e">
 <path d="M97 119C130 100 120 67 153 64C183 57 180 112 194 144C223 210 188 250 123 244C47 241 20 173 97 119Z"/>
 <path d="M151 70Q153 44 178 24" fill="none" stroke="#19255e" stroke-width="6" stroke-linecap="round"/>
 <path d="M158 51Q180 13 250 20Q223 78 158 51"/>
 <path fill="none" stroke="#f7ebce" stroke-width="1.45" d="M161 49L241 24M183 42L189 26M202 36L217 20M182 41L211 54M203 36L228 44"/>
 ${Array.from({length:95},(_,i)=>{const a=i*2.39,r=Math.sqrt((i+.5)/95),x=(123+62*Math.cos(a)*r+Math.sin(i*.45)*4),y=(183+52*Math.sin(a)*r+Math.sin(i*.78)*4);return `<path d="M0 0q-3 -7 2 -10q3 5 -2 10" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round(2+(123-x)*.44)}) scale(${(.5+(x<120?.7:.15)*Math.abs(Math.sin(i))).toFixed(1)})" fill="${i%3?'#efe2bd':'#e9c68c'}" opacity="${x>148?.58:.96}"/>`}).join('')}
 <path stroke="#fff3cc" stroke-width="2.6" fill="none" stroke-linecap="round" d="M134 101l3-12m-4 35 6-14m2-9 4-16m-3 35 6-14m4 4 1-14m-27 34 4-12m-12 14 4-8m31-2 1-6"/>
 </g>`
export const motivos=[ave,flor,pera]
export function ilustracion(n){
  if(n===0)return `<g transform="translate(11 -25) scale(1.11)">${ave}
    <path class="lk-hilo" transform-origin="266 152" d="M266 152C282 216 352 268 388 210S340 88 317 156S403 281 512 188" stroke="#be0025" fill="none" stroke-width="7.4" stroke-linecap="round"/>
    <path class="lk-plumita" transform-origin="465 105" fill="#11308b" d="M428 123Q453 73 507 91Q491 121 472 116Q470 124 440 123L426 128ZM435 122Q462 101 486 96Q466 104 435 122" fill-rule="evenodd"/>
    ${chispa(303,96,1.3)}${chispa(333,78,.74)}</g>`
  const pieza=motivos[n]
  return `<g transform="translate(149 2)">${pieza}</g>
    ${chispa(140,97,1.18)}${oro(429,61,1.2,11)}${oro(168,186,.78,-10)}
    <path d="M20 208Q126 144 68 114C30 96 56 220 207 216M352 202C464 248 496 111 447 139C414 168 512 232 573 146" stroke="${n===1?'#19255e':'#be0025'}" stroke-width="4" fill="none" stroke-linecap="round"/>`
}
export function definiciones(){
  return `<svg aria-hidden="true" class="g-defs" width="0" height="0"><defs>
    <symbol id="lk-marca" viewBox="0 0 100 100"><path d="${marca}"/></symbol>
    <pattern id="lk-papel" patternUnits="userSpaceOnUse" width="180" height="180"><image href="/laboratorio/gabinete/grano.jpg" width="180" height="180"/></pattern>
    <linearGradient id="lk-oro" x2=".9" y2=".5"><stop stop-color="#784416"/><stop offset=".25" stop-color="#ddaa5f"/><stop offset=".43" stop-color="#f8e6b5"/><stop offset=".67" stop-color="#a06b23"/><stop offset=".82" stop-color="#ddb468"/><stop offset="1" stop-color="#ab6e22"/></linearGradient>
  </defs></svg>`
}
export const insignia=`<svg class="g-insignia" aria-hidden="true" viewBox="0 0 100 100"><use href="#lk-marca" fill="url(#lk-oro)"/></svg>`
export function cromo(n){
  const transform=['translate(11 22) scale(.565)','translate(5 34) scale(.59)','translate(0 30) scale(.63)'][n]
  return `<g><rect width="176" height="246" rx="13" fill="#fff3de" stroke="#fffbed" stroke-width="2"/>
    <path fill="none" stroke="#b17a2c" stroke-width="1.2" d="M11 24Q22 24 24 11H152Q153 22 165 24V222Q153 223 152 235H24Q22 222 11 222Z"/>
    <g transform="${transform}">${motivos[n]}</g>${oro(n===0?133:33,40,1.04,-7)}${oro(n===0?66:135,206,.84,5)}
    <rect width="176" height="246" rx="13" fill="url(#lk-papel)" opacity=".125" class="g-grano"/></g>`
}

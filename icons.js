// Inlaid controls and printer's marks are SVG paths so the menu stays sharp at every scale.
const shapes={
 echo:'<path d="M3 9a9 9 0 1 1 2.4 9.1M3 3v6h6M16.5 4l-7 10 5-2-5 8"/>',
 shear:'<path d="M3 21 21 3M5 8h6V2m2 20v-6h6"/>',
 orbit:'<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-27 12 12)"/><circle cx="12" cy="12" r="8"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
 muted:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6"/>',
 settings:'<circle cx="12" cy="12" r="3.5"/><path d="m10 2 4 0 .6 2.45 2.35 1.07 2.24-1.11 2.3 3.27-1.72 1.94.25 2.6L22 14l-1.52 3.52-2.52-.07-2.08 1.6-.4 2.33-4.1.62-1.05-2.35-2.45-.9-2.04 1.15-2.67-2.8 1.43-2.07-.69-2.42L2 11.02l.84-3.68 2.55-.38 1.78-1.89.13-2.14z" transform="translate(0 0)"/>',
 full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
 play:'<path d="m7 4 12 8L7 20z" fill="currentColor" stroke="none"/>',
 film:'<path d="M4 5h16v14H4zM7 5v14m10-14v14M4 9h3m-3 6h3m10-6h3m-3 6h3"/><path d="m10.5 9.5 4 2.5-4 2.5z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="2.5"/>',
 close:'<path d="m5 5 14 14m0-14L5 19"/>',
 lab:'<path d="m12 2 8.6 5v10L12 22l-8.6-5V7zM3.4 7l8.6 5 8.6-5M12 12v10m-4.5-12.5L16 4.4"/>',
 exit:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 rotate:'<path d="M20.5 12a8.5 8.5 0 1 1-3-6.5L20 8M20 3v5h-5"/>',
 camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4.25"/>',
 scope:'<circle cx="12" cy="12" r="7"/><path d="M1 12h6m10 0h6M12 1v6m0 10v6"/>',
 pulse:'<circle cx="12" cy="12" r="8"/><path d="m12 1 2.5 8.5L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-2.5z"/>',
 dash:'<path d="m4 6 6 6-6 6m9-12 6 6-6 6"/>',
 wing:'<path d="M2 5l20-2-4 6-6 .5 5 2-4 3-4-.5 3 2-4 5zM2 5l15 1"/>',
 left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',
 armour:'<path d="M12 2 3 6l3 11 6 5 6-5 3-11zM12 6l-4 5 4 7 4-7z"/>',
 bell:'<path d="M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zM10 19q2 5 4 0M12 4V2"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 5v7l5 3M5 12H3m18 0h-2m-7 7v2"/>',
}
export const ico=(name,cls='')=>`<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]||''}</svg>`
const pinion=`<path d="M79 40 51 20 9 10l15 14 17 2 18 10-28-7 12 10 18 3-10 3 14 4 13 3M78 34 47 15 24 8M57 33l16 12"/><path fill="currentColor" opacity=".8" d="M16 14l34 8 15 9-28-9-11 0zM37 32l25 7-16-2z"/>`
export const emblem=`<svg aria-hidden="true" class="emblem" viewBox="0 0 176 78" stroke="currentColor" stroke-width="1.08" fill="none"><g>${pinion}</g><g transform="translate(176 0) scale(-1 1)">${pinion}</g><circle cx="88" cy="34" r="22.4" stroke-dasharray="31 4.18"/><circle cx="88" cy="34" r="19.4" stroke-width=".58"/><path d="M88 2 81 31l-9-9 5 15 7 7 4 30 4-30 7-7 5-15-9 9z"/><path fill="currentColor" d="M88 8v22l-4 5 4 19 4-19-4-5z"/><path d="m88 24 8 12-8 12-8-12z" fill="#121114"/><path d="m88 29 4 7-4 6-4-6z" fill="#b24028" stroke="#dc895f"/></svg>`
export const fillet=`<svg class="fillet" aria-hidden="true" viewBox="0 0 226 13" fill="none" stroke="currentColor" stroke-width="1"><path d="M1 6.5h97l7-3m-7 3 7 3m16-6 7 3h96m-103 3 7-3M107 6.5l6-5 6 5-6 5z"/><path d="M113 4v5" stroke-width="2"/></svg>`
export const runes=`<svg class="runes" viewBox="0 0 320 66" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 33 12 20V6h15l6-4h254l6 4h15v14l11 13-11 13v14h-15l-6 4H33l-6-4H12V46z"/><path opacity=".6" d="M7 33 16 21V10h13l6-4h250l6 4h13v11l9 12-9 12v11h-13l-6 4H35l-6-4H16V45z" stroke-width=".65"/><path d="m22 33 8-5 8 5-8 5zM282 33l8-5 8 5-8 5z"/></svg>`


// Original lettering. The V and the ligature share the angle of the open jaw.
export const wordmark=`<svg class="nameplate" aria-hidden="true" viewBox="0 -6 610 160" fill="none" xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="tusk" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#947054"/><stop offset=".22" stop-color="#ede0c6"/><stop offset=".43" stop-color="#fff5df"/><stop offset=".7" stop-color="#c5a178"/><stop offset="1" stop-color="#80614b"/></linearGradient>
 <linearGradient id="wire"><stop stop-color="#8d6948" stop-opacity="0"/><stop offset=".5" stop-color="#f6deac"/><stop offset="1" stop-color="#b99866" stop-opacity="0"/></linearGradient>
</defs>
<path d="M37 9H245M342 9H568M2 135H266M352 135H608" stroke="url(#wire)" stroke-width="1"/>
<g fill="url(#tusk)" fill-rule="evenodd" stroke="#f8d69e" stroke-width=".58">
<path d="M1 0Q15 12 23 14L51 20 38 23 69 105 102 26 90 19H130L113 26 62 148 15 18Z"/>
<path d="M91 124 105 117 163 18 153 13 171 14H241L241 35 231 21 187 21 187 66 217 66 224 54 223 85 217 73 187 73 187 116 231 116 245 98 239 124 157 124 170 117 170 81 135 81 115 117 127 124ZM139 74H170V22Z"/>
<path d="M255 16H302C328 16 344 27 344 46Q344 70 317 77L346 114Q354 124 370 135C348 133 340 129 330 118L296 77 310 73Q326 65 326 46Q326 22 302 22H284V117L296 124H255L267 117V23Z"/>
<path d="M361 16H405L392 23V72L444 23 434 16H469L455 22 408 66 455 117 470 124H437L394 76 392 79V117L406 124H361L375 117V23Z"/>
<path d="M476 15 518 15 506 22 506 65 568 65 568 21 556 18 586 12 609 0 585 23 585 116 597 123 586 124 568 144 568 72 506 72 506 117 518 124 476 124 489 117 489 23Z"/>
</g>
<g stroke="#fff1d2" stroke-width=".89" opacity=".66"><path d="M25 21 65 126 78 93M174 116V18H224M272 24V117M380 25V117M399 71 444 120M494 24V116M573 22V127"/></g>
<g stroke="#ae8558" stroke-width=".73"><path d="M265 8H345M0 68H26M599 68H610M177 129 173 140M576 133 569 150M312 129V151M229 140H296L307 136M409 140H326L317 136"/></g>
<path d="M312 132 317 140 312 149 307 140Z" fill="#932817" stroke="#efb377" stroke-width=".85"/>
</svg>`

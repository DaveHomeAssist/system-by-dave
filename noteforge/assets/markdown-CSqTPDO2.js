import{I as e,N as t,P as n,T as r,j as i}from"./shared-D3OdNYUw.js";import{n as a,t as o}from"./inline-C7RaobMt.js";import{i as s,t as c}from"./blocks-CNrnybG1.js";var l=[`note`,`tip`,`info`,`important`,`warning`,`caution`],u=/^\[!(\w+)\]([ \t]*\n?)/,d=/^(<details(?:\s[^>]*)?>[ \t]*\n[ \t]*<summary>)([^<\n]*)(<\/summary>[ \t]*)(?:\n([\s\S]*))?\n([ \t]*<\/details>[ \t]*)$/i,f=/^:::[ \t]*columns[ \t]*$/,p=/^:::[ \t]*column[ \t]*$/,m=/^:::[ \t]*$/,h=/^```/,g=e=>{let t=s(e);return t.length===1&&t[0].type===`paragraph`&&!t[0].meta?.blockId};function _(e){let t=0,n=!1,r=!1;return x(e,e=>(/^\s*<details(?:\s[^>]*)?>\s*$/i.test(e)?t+=1:/^\s*<\/details>\s*$/i.test(e)?--t:n||=t<=0,r||=t<0,e)),t||r?`broken`:n?`paired`:`whole`}var v=e=>_(e)===`broken`?x(e,e=>e.replace(/^(\s*)<(?=\/?details)/i,`$1&lt;`)):e;function y(e){let t=e.replace(/^(?:[ \t]*\n)+/,``).replace(/(?:\n[ \t]*)+$/,``);if(!t.trim())return{lead:`
`,inner:``,tail:`

`};let n=e.indexOf(t);return{lead:e.slice(0,n),inner:t,tail:e.slice(n+t.length)}}var b=(e,t)=>v(e).replace(/^(?=[^\n])/gm,` `.repeat(t));function x(e,t){let n=!1;return e.split(`
`).map(e=>{if(h.test(e))n=!n;else if(!n)return t(e);return e}).join(`
`)}function S(e){let t=e.split(`
`);if(!f.test(t[0])||!m.test(t.at(-1)))return null;let n=[],r=!1;for(let e of t.slice(1,-1)){if(h.test(e)&&(r=!r),!r&&m.test(e))return null;if(!r&&p.test(e))n.push({marker:e,lines:[]});else if(n.length)n.at(-1).lines.push(e);else if(e.trim())return null}return r||!n.length?null:n}function ee(e,t){if(!f.test(e[t]))return null;let n=!1;for(let r=t+1;r<e.length;r+=1){if(h.test(e[r])&&(n=!n),n||!m.test(e[r]))continue;let i=S(e.slice(t,r+1).join(`
`));return i&&{parts:i.map(e=>e.lines),end:r+1}}return null}var te=(e,t=`note`)=>`[!${t}]${g(e)?` `:`
`}${e}`,ne=(e,t=``,n=!1)=>`<details${n?` open`:``}>
<summary>${w(e)}</summary>

${t}

</details>`,C=e=>`::: columns

${e.map(e=>`::: column

${e}

`).join(``)}:::`,w=e=>e.replace(/\s+/g,` `).replace(/&(?=#?\w+;)/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),re=e=>e.replace(/&lt;/g,`<`).replace(/&gt;/g,`>`).replace(/&amp;/g,`&`),T=e=>/^ */.exec(e)[0].length;function ie(e,t,n=1){let r=e.meta?.indent||0,i=r*2+(e.type===`numbered`?String(n).length+2:2);return{type:`raw`,text:b(t,i),meta:{under:i,of:r}}}function ae(e){let{type:t,text:n}=e,r=E.get(e);if(r?.type===t&&r.text===n)return r.nest;let i=oe(e);if(E.set(e,{type:t,text:n,nest:i}),!i)return null;let a=i.build,o=e=>e.length===i.parts.length&&e.every((e,t)=>e===i.parts[t]);return i.build=(e,t)=>!t&&o(e)?n:a(e,t),i}var E=new WeakMap;function oe(e){let{type:t,text:n=``}=e;if(t===`quote`){let e=u.exec(n),t=e?.[1].toLowerCase();return e&&l.includes(t)?{kind:`callout`,callout:t,parts:[n.slice(e[0].length)],build([n],{callout:r}={}){return`[!${r&&r!==t?r:e[1]}]${e[2].includes(`
`)||!n||g(n)?e[2]||` `:`
`}${n}`}}:g(n)||!n?null:{kind:`quote`,parts:[n],build:([e])=>e}}if(t!==`raw`)return null;if(e.meta?.under!==void 0){let t=e.meta.under;return{kind:`under`,parts:[n.replace(RegExp(`^ {1,${t}}`,`gm`),``)],build:([e])=>b(e,t)}}let r=d.exec(n);if(r&&_(n)===`whole`){let{lead:e,inner:t,tail:n}=y(`${r[4]??``}
`);return{kind:`toggle`,title:re(r[2]),open:/^<details[^>]*\sopen\b/i.test(r[1]),parts:[t],build([t],{title:i}={}){let a=i===void 0?r[2]:w(i);return`${r[1]}${a}${r[3]}
${e}${v(t)}${n}${r[5]}`}}}let i=f.test(n.split(`
`,1)[0])?S(n):null;if(!i)return null;let a=i.map(({marker:e,lines:t})=>({marker:e,...y(`${t.join(`
`)}
`)})),o=n.split(`
`),s=`${o.slice(0,o.findIndex(e=>p.test(e))).join(`
`)}
`;return{kind:`columns`,parts:a.map(e=>e.inner),build:e=>s+e.map((e,t)=>{let{marker:n,lead:r,tail:i}=a[t]??{marker:`::: column`,lead:`
`,tail:`

`};return`${n}
${r}${x(v(e),e=>/^:::/.test(e)?`\\${e}`:e)}${i}`}).join(``)+o.at(-1)}}function se(e,t){if(!f.test(e[t].split(`
`,1)[0]))return-1;let n=!1,r=0;for(let i=t;i<e.length;i+=1){let a=e[i].split(`
`);for(let[e,o]of a.entries())if(h.test(o))n=!n;else if(!n){if(p.test(o))r+=1;else if(m.test(o))return r&&e===a.length-1?i:-1;else if(!r&&o.trim()&&(i!==t||e))return-1}}return-1}function ce(e,t,n){let r=0,i=-1,a=!1;for(let o=n;o<e.length&&(a||!c.has(e[o].type));o+=1){let e=t[o].split(`
`).filter(e=>e.trim());if((r||=T(e[0]??``))<2||!e.every(e=>T(e)>=r))break;for(let t of e)h.test(t.slice(r))&&(a=!a);a||(i=o)}return{end:i,base:r}}function le(e,t,n){let r=t.map(e=>e.text.replace(/\r\n?/g,`
`)),i=[],a=(e,r,a)=>{let o=t.slice(e,r+1).map((e,t)=>(t?e.gap:``)+e.text).join(``);return i.push(n({type:`raw`,text:o.replace(/\r\n?/g,`
`),meta:a},e,o)),r},o=[];for(let t=0;t<e.length;t+=1){let n=e[t];if(c.has(n.type)){let e=n.meta?.indent||0;o=[...o.filter(t=>t<e),e],i.push(n);continue}if(o.length){let{end:n,base:i}=ce(e,r,t),s=o.filter(e=>e*2+2<=i).at(-1);if(n>=t&&s!==void 0){o=o.filter(e=>e<=s),t=a(t,n,{under:i,of:s});continue}o=[]}let s=n.type===`paragraph`?se(r,t):-1;s>=0?t=a(t,s,{}):i.push(n)}return i}function ue(e,t){let{of:n}=e[t].meta;for(let r=t-1;r>=0;--r){let{type:t,meta:i}=e[r];if(c.has(t)){if((i?.indent||0)<=n)return e[r]}else if(i?.under===void 0)return null}return null}var de=e=>/^(?:::: *columns| {2,}\S)/m.test(e);function et(e){let t=new Map,n=[];for(let r of e){if(r.meta?.under!==void 0)continue;if(!c.has(r.type)){n=[];continue}let e=r.meta?.indent||0;if(n.length=Math.min(n.length,e+1),r.type!==`numbered`){n[e]=0;continue}let i=Number(/^\s*(\d+)\./.exec(r.origin?.raw??``)?.[1]),a=(n[e]||0)+1;n[e]=r.meta?.blankBefore&&i!==a?1:a,t.set(r.id,n[e])}return t}var D=e=>{try{return encodeURI(e).replace(/%25/g,`%`)}catch{return null}},O=(e,t)=>t?` ${e}="${n(t)}"`:``,k=(e,t)=>e.map(e=>e.children?k(e.children,t):a(e,t)).join(``),tt=/^\[((?:\\.|[^\\\]])*)\]\((https?:\/\/[^\s()]+) "bookmark"\)(?:\n([\s\S]*))?$/,nt=/^\$\$([\s\S]+?)\$\$$/;function A(e,{math:t=null}={}){let r=t&&nt.exec(e);if(r)return t(r[1].trim());let i=tt.exec(e);if(!i)return null;let[,a,s,c=``]=i,l=s.replace(/^https?:\/\/(?:www\.)?/,``).replace(/\/.*$/,``);return`<a class="bookmark" href="${n(D(s)??``)}"><strong>${n(k(o(a),a)||l)}</strong>${c&&`<span>${n(k(o(c),c))}</span>`}<small>${n(l)}</small></a>`}function j(e,t,r={}){return e.map(e=>{let i=()=>j(e.children,t,r),o=t.slice(e.from,e.to);switch(e.type){case`strong`:case`em`:case`del`:case`mark`:return`<${e.type}>${i()}</${e.type}>`;case`tag`:return`<${e.tag}>${i()}</${e.tag}>`;case`code`:{let e=o.replace(/\n/g,` `);return`<code>${n(/^ .*\S.* $/s.test(e)?e.slice(1,-1):e)}</code>`}case`wiki`:return r.wiki?.(e.link)??n(a(e,t));case`url`:case`link`:{let t=e.children?i():n(o),r=D(e.href);return r===null?t:`<a href="${n(r)}"${O(`title`,e.title)}>${t}</a>`}case`image`:{let r=D(e.href),i=k(e.children,t);return r===null?n(i):`<img src="${n(r)}" alt="${n(i)}"${O(`title`,e.title)}>`}case`br`:return`<br>`;case`html`:case`entity`:return o;default:return n(o)}}).join(``)}var M=/^ {0,3}<(?:\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?:\s|\/?>|$)|\/?[a-z][\w-]*(?:\s[^<>]*)?\/?>\s*$)/i,N=/^ {0,3}<(?:(script|pre|style|textarea)(?:\s|>|$)|(!--)|(\?)|(!\[CDATA\[)|(![a-z]))/i,rt=[/<\/(?:script|pre|style|textarea)>/i,/-->/,/\?>/,/\]\]>/,/>/],P=/^( {0,3})(`{3,}(?=[^`]*$)|~{3,})(.*)$/,F=/^ {0,3}(?:(?:- *){3,}|(?:_ *){3,}|(?:\* *){3,})$/,I=/^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,L=/^( {0,3})([-+*]|\d{1,9}[.)])(?=[ \t]|$)/,R=/^ {0,3}> ?/,z=/^ {0,3}\[((?:\\.|[^\\[\]])+)\]:\s*(?:<([^<>\n]*)>|(\S+))(?:\s+(?:"((?:\\.|[^\\"])*)"|'((?:\\.|[^\\'])*)'|\(((?:\\.|[^\\()])*)\)))?\s*$/,it=/^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/,B=e=>!e.trim(),V=e=>/^[ \t]*/.exec(e)[0].replace(/\t/g,`    `).length,H=(e,t)=>{let n=0,r=0;for(;n<e.length&&r<t&&(e[n]===` `||e[n]===`	`);)r+=e[n++]===`	`?4-r%4:1;return` `.repeat(Math.max(0,r-t))+e.slice(n)};function U(e){let t=e.trim().replace(/^\|/,``),n=[``];for(let e=0;e<t.length;e+=1)t[e]===`\\`&&t[e+1]===`|`?(n[n.length-1]+=`|`,e+=1):t[e]===`|`?n.push(``):n[n.length-1]+=t[e];return n.length>1&&!n.at(-1).trim()&&n.pop(),n.map(e=>e.trim())}var W=e=>P.test(e)||F.test(e)||I.test(e)||R.test(e)||M.test(e)&&!/^ {0,3}<\/?[a-z][\w-]*(?:\s[^<>]*)?\/?>\s*$/i.test(e)||/^ {0,3}<\/?(?:details|summary|div|p|table|ul|ol|li|section|aside|h[1-6])\b/i.test(e)||N.test(e)||/^ {0,3}(?:[-+*]|1[.)])[ \t]+\S/.test(e);function G(e,t){if(!e[t].includes(`|`)||!it.test(e[t+1]??``))return null;let n=U(e[t]),r=U(e[t+1]);if(n.length!==r.length)return null;let i=r.map(e=>/^:.*:$/.test(e)?`center`:e.endsWith(`:`)?`right`:e[0]===`:`?`left`:``),a=[],o=t+2;for(;o<e.length&&!B(e[o])&&(!W(e[o])||e[o].trim().startsWith(`|`));)a.push(U(e[o++]));return{head:n,align:i,rows:a,end:o}}function K(e,t,{tight:r=!1}={}){let i=e=>j(o(e,{refs:t.refs}),e,t),a=``,s=0;for(;s<e.length;){let o=e[s];if(B(o)){s+=1;continue}if(V(o)>=4){let t=[];for(;s<e.length&&(B(e[s])||V(e[s])>=4);)t.push(H(e[s++],4));for(;B(t.at(-1));)t.pop();a+=`<pre><code>${n(t.join(`
`))}
</code></pre>
`;continue}let c=P.exec(o);if(c){let r=RegExp(`^ {0,3}${c[2][0]}{${c[2].length},}\\s*$`),i=[];for(s+=1;s<e.length&&!r.test(e[s]);)i.push(H(e[s++],c[1].length));s+=1;let o=c[3].trim().split(/\s/)[0],l=i.join(`
`);if(o===`math`&&t.math){a+=`${t.math(l)}
`;continue}a+=`<pre><code${O(`class`,o&&`language-${o}`)}>${n(l)}${l?`
`:``}</code></pre>
`;continue}let l=ee(e,s);if(l){let e=l.parts.map(e=>`<div>
${K(e,t)}</div>
`).join(``);a+=`<div class="columns">
${e}</div>
`,s=l.end;continue}if(F.test(o)){a+=`<hr>
`,s+=1;continue}let u=I.exec(o);if(u){a+=`<h${u[1].length}>${i((u[2]??``).trim())}</h${u[1].length}>
`,s+=1;continue}if(R.test(o)){let n=[];for(;s<e.length&&(R.test(e[s])||!B(e[s])&&!B(n.at(-1))&&!L.test(e[s])&&!W(e[s]));)n.push(e[s++].replace(R,``));a+=`<blockquote>
${K(n,t)}</blockquote>
`;continue}if(L.test(o)){let[n,r]=at(e,s,t);a+=n,s=r;continue}let d=N.exec(o);if(d||M.test(o)){let t=[];if(d){let n=rt[d.slice(1).findIndex(Boolean)];do t.push(e[s]);while(!n.test(e[s++])&&s<e.length)}else for(;s<e.length&&!B(e[s]);)t.push(e[s++]);a+=t.join(`
`)+(s<e.length?`
`:``);continue}let f=G(e,s);if(f){let e=(e,t)=>`<tr>
${f.head.map((n,r)=>`<${t}${O(`align`,f.align[r])}>${i(e[r]??``)}</${t}>
`).join(``)}</tr>
`;a+=`<table>
<thead>
${e(f.head,`th`)}</thead>
`,f.rows.length&&(a+=`<tbody>${f.rows.map(t=>e(t,`td`)).join(``)}</tbody>`),a+=`</table>
`,s=f.end;continue}if(z.test(o)){s+=1;continue}let p=[o.replace(/^ {0,3}/,``)],m=0;for(s+=1;s<e.length&&!B(e[s]);s+=1){let t=/^ {0,3}(=+|-+)[ \t]*$/.exec(e[s]);if(t){m=t[1][0]===`=`?1:2,s+=1;break}if(W(e[s])||G(e,s))break;p.push(e[s].replace(/^[ \t]+/,``))}let h=!m&&A(p.join(`
`).trimEnd(),t);if(h){a+=`${h}
`;continue}let g=i(p.join(`
`).trimEnd());a+=m?`<h${m}>${g}</h${m}>
`:r?g:`<p>${g}</p>
`}return a}function at(e,t,n){let r=e=>/\d/.test(e)?e.at(-1):e,i=L.exec(e[t])[2],a=[],o=!1,s=t;for(;s<e.length;){let t=L.exec(e[s]);if(!t||r(t[2])!==r(i)||a.length&&F.test(e[s]))break;let n=e[s].slice(t[0].length),c=B(n)||V(n)>4?1:V(n),l=t[1].length+t[2].length+c,u=[H(n,c)],d=null,f=!1;for(s+=1;s<e.length;s+=1){let n=e[s];if(B(n)){if(u.length===1&&B(u[0]))break;f=!0,u.push(``)}else if(V(n)>=l){let e=H(n,l),t=u.filter(e=>!B(e)&&!/^\s/.test(e)).at(-1)??``;f&&!d&&!(L.test(t)&&(/^\s/.test(e)||L.test(e)))&&(o=!0);let r=P.exec(e);r&&(d=d?null:r[2]),f=!1,u.push(e)}else if(L.test(n)&&V(n)>=2&&V(n)>t[1].length+1)for(f=!1,u.push(n.trimStart());s+1<e.length&&!B(e[s+1])&&V(e[s+1])>=2;s+=1)u.push(H(e[s+1],V(n)));else{if(L.test(n)||f||W(n))break;u.push(n.trimStart())}}for(;u.length>1&&B(u.at(-1));)u.pop();a.push(u),f&&s<e.length&&L.test(e[s])&&r(L.exec(e[s])[2])===r(i)&&(o=!0)}let c=/\d/.test(i),l=Number.parseInt(i,10),u=a.map(e=>{let t=/^\[([ xX])\][ \t]+(?=\S)/.exec(e[0]);t&&(e[0]=e[0].slice(t[0].length));let r=t?`<input ${t[1]===` `?``:`checked="" `}disabled="" type="checkbox"> `:``,i=K(e,n,{tight:!o});return r&&(i=o&&i.startsWith(`<p>`)?`<p>${r}${i.slice(3)}`:r+i),`<li>${i}</li>
`}).join(``),d=c?`ol`:`ul`;return[`<${d}${c&&l!==1?` start="${l}"`:``}>
${u}</${d}>
`,s]}function ot(e,t={}){let n=e.replace(/\r\n?/g,`
`).split(`
`),r=new Map;if(e.includes(`]:`))for(let e of n){let t=z.exec(e),n=t?.[1].trim().replace(/\s+/g,` `).toLowerCase();t&&!r.has(n)&&r.set(n,{href:t[2]??t[3],title:t[4]??t[5]??t[6]??null})}return K(n,{...t,refs:r.size?r:null})}var q=new Set,J=[],Y=null;function st(e){Y=typeof e==`function`?e:null}var X=null;function ct(e){X=e}function lt(t){q=new Set(Array.from(t,e))}function Z(r){return r.embedded&&r.fragment?.startsWith(`^`)?Y?.(r,J.at(-1))||`<aside class="transclusion transclusion--unavailable" role="note" contenteditable="false">Embedded block ${n(r.target)}#${n(r.fragment)}</aside>`:`<a href="#" class="${q.has(e(r.target))?`wikilink`:`wikilink wikilink--missing`}" data-wikilink="${t(r.target)}"${r.fragment?` data-fragment="${t(r.fragment)}"`:``}>${n(a({type:`wiki`,link:r}))}</a>`}var Q,ut=null;function dt(){return ut??=r(()=>import(`./purify.es-D0l3hBMH.js`).then(e=>{Q=e.default,en()}),[])}function en(){typeof Q.addHook==`function`&&Q.addHook(`afterSanitizeAttributes`,e=>{e.tagName===`A`&&e.getAttribute(`data-wikilink`)!==null&&e.setAttribute(`href`,`#`),e.tagName===`A`&&/^https?:\/\//i.test(e.getAttribute(`href`)||``)&&(e.setAttribute(`target`,`_blank`),e.setAttribute(`rel`,`noopener noreferrer`))})}var tn={ADD_TAGS:[`details`,`summary`,`aside`],ADD_ATTR:[`data-wikilink`,`data-fragment`,`target`,`rel`,`open`,`contenteditable`,`role`,`aria-label`],FORBID_ATTR:[`style`]};function $(e,t){J.push({resolveNote:e.resolveNote||null,sourceNoteId:e.sourceNoteId||null,maxDepth:Number.isInteger(e.maxDepth)?Math.max(1,Math.min(e.maxDepth,5)):5,depth:Number.isInteger(e.depth)?e.depth:0,chain:Array.isArray(e.chain)?e.chain:[],budget:e.budget||{used:0,max:50}});try{return Q.sanitize(t(),tn)}finally{J.pop()}}var nn=(e,t={})=>$(t,()=>ot(i(e).body||``,{wiki:Z,math:X})),rn=(e,t={})=>$(t,()=>A(e,{math:X})??j(o(e),e,{wiki:Z}));export{ct as a,le as c,C as d,ne as f,ue as g,ae as h,lt as i,et as l,de as m,rn as n,st as o,ie as p,nn as r,l as s,dt as t,te as u};
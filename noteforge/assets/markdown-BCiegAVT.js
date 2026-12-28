import{E as te,F,L,M as re,P as i}from"./shared-ByGa9JsY.js";import{n as a,t as o}from"./inline-8zcSoWd-.js";import{i as s,t as c}from"./blocks-B_d6061R.js";var l=[`note`,`tip`,`info`,`important`,`warning`,`caution`],u=/^\[!(\w+)\]([ \t]*\n?)/,d=/^(<details(?:\s[^>]*)?>[ \t]*\n[ \t]*<summary>)([^<\n]*)(<\/summary>[ \t]*)(?:\n([\s\S]*))?\n([ \t]*<\/details>[ \t]*)$/i,f=/^:::[ \t]*columns[ \t]*$/,p=/^:::[ \t]*column[ \t]*$/,m=/^:::[ \t]*$/,h=/^```/,g=e=>{let t=s(e);return t.length===1&&t[0].type===`paragraph`&&!t[0].meta?.blockId};function _(e){let t=0,n=!1,r=!1;return x(e,e=>(/^\s*<details(?:\s[^>]*)?>\s*$/i.test(e)?t+=1:/^\s*<\/details>\s*$/i.test(e)?--t:n||=t<=0,r||=t<0,e)),t||r?`broken`:n?`paired`:`whole`}var v=e=>_(e)===`broken`?x(e,e=>e.replace(/^(\s*)<(?=\/?details)/i,`$1&lt;`)):e;function y(e){let t=e.replace(/^(?:[ \t]*\n)+/,``).replace(/(?:\n[ \t]*)+$/,``);if(!t.trim())return{lead:`
`,inner:``,tail:`

`};let n=e.indexOf(t);return{lead:e.slice(0,n),inner:t,tail:e.slice(n+t.length)}}var b=(e,t)=>v(e).replace(/^(?=[^\n])/gm,` `.repeat(t));function x(e,t){let n=!1;return e.split(`
`).map(e=>{if(h.test(e))n=!n;else if(!n)return t(e);return e}).join(`
`)}function S(e){let t=e.split(`
`);if(!f.test(t[0])||!m.test(t.at(-1)))return null;let n=[],r=!1;for(let e of t.slice(1,-1)){if(h.test(e)&&(r=!r),!r&&m.test(e))return null;if(!r&&p.test(e))n.push({marker:e,lines:[]});else if(n.length)n.at(-1).lines.push(e);else if(e.trim())return null}return r||!n.length?null:n}function ee(e,t){if(!f.test(e[t]))return null;let n=!1;for(let r=t+1;r<e.length;r+=1){if(h.test(e[r])&&(n=!n),n||!m.test(e[r]))continue;let i=S(e.slice(t,r+1).join(`
`));return i&&{parts:i.map(e=>e.lines),end:r+1}}return null}var e=(e,t=`note`)=>`[!${t}]${g(e)?` `:`
`}${e}`,t=(e,t=``,n=!1)=>`<details${n?` open`:``}>
<summary>${T(e)}</summary>

${t}

</details>`,n=e=>`::: columns

${e.map(e=>`::: column

${e}

`).join(``)}:::`,T=e=>e.replace(/\s+/g,` `).replace(/&(?=#?\w+;)/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),ne=e=>e.replace(/&lt;/g,`<`).replace(/&gt;/g,`>`).replace(/&amp;/g,`&`),E=e=>/^ */.exec(e)[0].length;function r(e,t,n=1){let r=e.meta?.indent||0,i=r*2+(e.type===`numbered`?String(n).length+2:2);return{type:`raw`,text:b(t,i),meta:{under:i,of:r}}}function ie(e){let{type:t,text:n}=e,r=D.get(e);if(r?.type===t&&r.text===n)return r.nest;let i=function(e){let{type:t,text:n=``}=e;if(t===`quote`){let e=u.exec(n),t=e?.[1].toLowerCase();return e&&l.includes(t)?{kind:`callout`,callout:t,parts:[n.slice(e[0].length)],build([n],{callout:r}={}){return`[!${r&&r!==t?r:e[1]}]${e[2].includes(`
`)||!n||g(n)?e[2]||` `:`
`}${n}`}}:g(n)||!n?null:{kind:`quote`,parts:[n],build:([e])=>e}}if(t!==`raw`)return null;if(e.meta?.under!==void 0){let t=e.meta.under;return{kind:`under`,parts:[n.replace(RegExp(`^ {1,${t}}`,`gm`),``)],build:([e])=>b(e,t)}}let r=d.exec(n);if(r&&_(n)===`whole`){let{lead:e,inner:t,tail:n}=y(`${r[4]??``}
`);return{kind:`toggle`,title:ne(r[2]),open:/^<details[^>]*\sopen\b/i.test(r[1]),parts:[t],build([t],{title:i}={}){let a=i===void 0?r[2]:T(i);return`${r[1]}${a}${r[3]}
${e}${v(t)}${n}${r[5]}`}}}let i=f.test(n.split(`
`,1)[0])?S(n):null;if(!i)return null;let a=i.map(({marker:e,lines:t})=>({marker:e,...y(`${t.join(`
`)}
`)})),o=n.split(`
`),s=`${o.slice(0,o.findIndex(e=>p.test(e))).join(`
`)}
`;return{kind:`columns`,parts:a.map(e=>e.inner),build:e=>s+e.map((e,t)=>{let{marker:n,lead:r,tail:i}=a[t]??{marker:`::: column`,lead:`
`,tail:`

`};return`${n}
${r}${x(v(e),e=>/^:::/.test(e)?`\\${e}`:e)}${i}`}).join(``)+o.at(-1)}}(e);if(D.set(e,{type:t,text:n,nest:i}),!i)return null;let a=i.build;return i.build=(e,t)=>!t&&e.length===i.parts.length&&e.every((e,t)=>e===i.parts[t])?n:a(e,t),i}var D=new WeakMap;function ae(e,t){if(!f.test(e[t].split(`
`,1)[0]))return-1;let n=!1,r=0;for(let i=t;i<e.length;i+=1){let a=e[i].split(`
`);for(let[e,o]of a.entries())if(h.test(o))n=!n;else if(!n){if(p.test(o))r+=1;else if(m.test(o))return r&&e===a.length-1?i:-1;else if(!r&&o.trim()&&(i!==t||e))return-1}}return-1}function oe(e,t,n){let r=0,i=-1,a=!1;for(let o=n;o<e.length&&(a||!c.has(e[o].type));o+=1){let e=t[o].split(`
`).filter(e=>e.trim());if((r||=E(e[0]??``))<2||!e.every(e=>E(e)>=r))break;for(let t of e)h.test(t.slice(r))&&(a=!a);a||(i=o)}return{end:i,base:r}}function se(e,t,n){let r=t.map(e=>e.text.replace(/\r\n?/g,`
`)),i=[],a=(e,r,a)=>{let o=t.slice(e,r+1).map((e,t)=>(t?e.gap:``)+e.text).join(``);return i.push(n({type:`raw`,text:o.replace(/\r\n?/g,`
`),meta:a},e,o)),r},o=[];for(let t=0;t<e.length;t+=1){let n=e[t];if(c.has(n.type)){let e=n.meta?.indent||0;o=[...o.filter(t=>t<e),e],i.push(n);continue}if(o.length){let{end:n,base:i}=oe(e,r,t),s=o.filter(e=>e*2+2<=i).at(-1);if(n>=t&&s!==void 0){o=o.filter(e=>e<=s),t=a(t,n,{under:i,of:s});continue}o=[]}let s=n.type===`paragraph`?ae(r,t):-1;s>=0?t=a(t,s,{}):i.push(n)}return i}function ce(e,t){let{of:n}=e[t].meta;for(let r=t-1;r>=0;--r){let{type:t,meta:i}=e[r];if(c.has(t)){if((i?.indent||0)<=n)return e[r]}else if(i?.under===void 0)return null}return null}var le=e=>/^(?:::: *columns| {2,}\S)/m.test(e);function ue(e){let t=new Map,n=[];for(let r of e){if(r.meta?.under!==void 0)continue;if(!c.has(r.type)){n=[];continue}let e=r.meta?.indent||0;if(n.length=Math.min(n.length,e+1),r.type!==`numbered`){n[e]=0;continue}let i=Number(/^\s*(\d+)\./.exec(r.origin?.raw??``)?.[1]),a=(n[e]||0)+1;n[e]=r.meta?.blankBefore&&i!==a?1:a,t.set(r.id,n[e])}return t}var O=e=>{try{return encodeURI(e).replace(/%25/g,`%`)}catch{return null}},k=(e,t)=>t?` ${e}="${F(t)}"`:``,A=(e,t)=>e.map(e=>e.children?A(e.children,t):a(e,t)).join(``),de=/^\[((?:\\.|[^\\\]])*)\]\((https?:\/\/[^\s()]+) "bookmark"\)(?:\n([\s\S]*))?$/,et=/^\$\$([\s\S]+?)\$\$$/;function j(e,{math:t=null}={}){let n=t&&et.exec(e);if(n)return t(n[1].trim());let r=de.exec(e);if(!r)return null;let[,i,a,s=``]=r,c=a.replace(/^https?:\/\/(?:www\.)?/,``).replace(/\/.*$/,``);return`<a class="bookmark" href="${F(O(a)??``)}"><strong>${F(A(o(i),i)||c)}</strong>${s&&`<span>${F(A(o(s),s))}</span>`}<small>${F(c)}</small></a>`}function M(e,t,n={}){return e.map(e=>{let r=()=>M(e.children,t,n),i=t.slice(e.from,e.to);switch(e.type){case`strong`:case`em`:case`del`:case`mark`:return`<${e.type}>${r()}</${e.type}>`;case`tag`:return`<${e.tag}>${r()}</${e.tag}>`;case`code`:{let e=i.replace(/\n/g,` `);return`<code>${F(/^ .*\S.* $/s.test(e)?e.slice(1,-1):e)}</code>`}case`wiki`:return n.wiki?.(e.link)??F(a(e,t));case`url`:case`link`:{let t=e.children?r():F(i),n=O(e.href);return n===null?t:`<a href="${F(n)}"${k(`title`,e.title)}>${t}</a>`}case`image`:{let n=O(e.href),r=A(e.children,t);return n===null?F(r):`<img src="${F(n)}" alt="${F(r)}"${k(`title`,e.title)}>`}case`br`:return`<br>`;case`html`:case`entity`:return i;default:return F(i)}}).join(``)}var N=/^ {0,3}<(?:\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?:\s|\/?>|$)|\/?[a-z][\w-]*(?:\s[^<>]*)?\/?>\s*$)/i,P=/^ {0,3}<(?:(script|pre|style|textarea)(?:\s|>|$)|(!--)|(\?)|(!\[CDATA\[)|(![a-z]))/i,tt=[/<\/(?:script|pre|style|textarea)>/i,/-->/,/\?>/,/\]\]>/,/>/],C=/^( {0,3})(`{3,}(?=[^`]*$)|~{3,})(.*)$/,I=/^ {0,3}(?:(?:- *){3,}|(?:_ *){3,}|(?:\* *){3,})$/,w=/^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,R=/^( {0,3})([-+*]|\d{1,9}[.)])(?=[ \t]|$)/,z=/^ {0,3}> ?/,B=/^ {0,3}\[((?:\\.|[^\\[\]])+)\]:\s*(?:<([^<>\n]*)>|(\S+))(?:\s+(?:"((?:\\.|[^\\"])*)"|'((?:\\.|[^\\'])*)'|\(((?:\\.|[^\\()])*)\)))?\s*$/,nt=/^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/,V=e=>!e.trim(),H=e=>/^[ \t]*/.exec(e)[0].replace(/\t/g,`    `).length,U=(e,t)=>{let n=0,r=0;for(;n<e.length&&r<t&&(e[n]===` `||e[n]===`	`);)r+=e[n++]===`	`?4-r%4:1;return` `.repeat(Math.max(0,r-t))+e.slice(n)};function W(e){let t=e.trim().replace(/^\|/,``),n=[``];for(let e=0;e<t.length;e+=1)t[e]===`\\`&&t[e+1]===`|`?(n[n.length-1]+=`|`,e+=1):t[e]===`|`?n.push(``):n[n.length-1]+=t[e];return n.length>1&&!n.at(-1).trim()&&n.pop(),n.map(e=>e.trim())}var G=e=>C.test(e)||I.test(e)||w.test(e)||z.test(e)||N.test(e)&&!/^ {0,3}<\/?[a-z][\w-]*(?:\s[^<>]*)?\/?>\s*$/i.test(e)||/^ {0,3}<\/?(?:details|summary|div|p|table|ul|ol|li|section|aside|h[1-6])\b/i.test(e)||P.test(e)||/^ {0,3}(?:[-+*]|1[.)])[ \t]+\S/.test(e);function K(e,t){if(!e[t].includes(`|`)||!nt.test(e[t+1]??``))return null;let n=W(e[t]),r=W(e[t+1]);if(n.length!==r.length)return null;let i=r.map(e=>/^:.*:$/.test(e)?`center`:e.endsWith(`:`)?`right`:e[0]===`:`?`left`:``),a=[],o=t+2;for(;o<e.length&&!V(e[o])&&(!G(e[o])||e[o].trim().startsWith(`|`));)a.push(W(e[o++]));return{head:n,align:i,rows:a,end:o}}function q(e,t,{tight:n=!1}={}){let r=e=>M(o(e,{refs:t.refs}),e,t),i=``,a=0;for(;a<e.length;){let o=e[a];if(V(o)){a+=1;continue}if(H(o)>=4){let t=[];for(;a<e.length&&(V(e[a])||H(e[a])>=4);)t.push(U(e[a++],4));for(;V(t.at(-1));)t.pop();i+=`<pre><code>${F(t.join(`
`))}
</code></pre>
`;continue}let s=C.exec(o);if(s){let n=RegExp(`^ {0,3}${s[2][0]}{${s[2].length},}\\s*$`),r=[];for(a+=1;a<e.length&&!n.test(e[a]);)r.push(U(e[a++],s[1].length));a+=1;let o=s[3].trim().split(/\s/)[0],c=r.join(`
`);if(o===`math`&&t.math){i+=`${t.math(c)}
`;continue}i+=`<pre><code${k(`class`,o&&`language-${o}`)}>${F(c)}${c?`
`:``}</code></pre>
`;continue}let c=ee(e,a);if(c){let e=c.parts.map(e=>`<div>
${q(e,t)}</div>
`).join(``);i+=`<div class="columns">
${e}</div>
`,a=c.end;continue}if(I.test(o)){i+=`<hr>
`,a+=1;continue}let l=w.exec(o);if(l){i+=`<h${l[1].length}>${r((l[2]??``).trim())}</h${l[1].length}>
`,a+=1;continue}if(z.test(o)){let n=[];for(;a<e.length&&(z.test(e[a])||!V(e[a])&&!V(n.at(-1))&&!R.test(e[a])&&!G(e[a]));)n.push(e[a++].replace(z,``));i+=`<blockquote>
${q(n,t)}</blockquote>
`;continue}if(R.test(o)){let[n,r]=rt(e,a,t);i+=n,a=r;continue}let u=P.exec(o);if(u||N.test(o)){let t=[];if(u){let n=tt[u.slice(1).findIndex(Boolean)];do t.push(e[a]);while(!n.test(e[a++])&&a<e.length)}else for(;a<e.length&&!V(e[a]);)t.push(e[a++]);i+=t.join(`
`)+(a<e.length?`
`:``);continue}let d=K(e,a);if(d){let e=(e,t)=>`<tr>
${d.head.map((n,i)=>`<${t}${k(`align`,d.align[i])}>${r(e[i]??``)}</${t}>
`).join(``)}</tr>
`;i+=`<table>
<thead>
${e(d.head,`th`)}</thead>
`,d.rows.length&&(i+=`<tbody>${d.rows.map(t=>e(t,`td`)).join(``)}</tbody>`),i+=`</table>
`,a=d.end;continue}if(B.test(o)){a+=1;continue}let f=[o.replace(/^ {0,3}/,``)],p=0;for(a+=1;a<e.length&&!V(e[a]);a+=1){let t=/^ {0,3}(=+|-+)[ \t]*$/.exec(e[a]);if(t){p=t[1][0]===`=`?1:2,a+=1;break}if(G(e[a])||K(e,a))break;f.push(e[a].replace(/^[ \t]+/,``))}let m=!p&&j(f.join(`
`).trimEnd(),t);if(m){i+=`${m}
`;continue}let h=r(f.join(`
`).trimEnd());i+=p?`<h${p}>${h}</h${p}>
`:n?h:`<p>${h}</p>
`}return i}function rt(e,t,n){let r=e=>/\d/.test(e)?e.at(-1):e,i=R.exec(e[t])[2],a=[],o=!1,s=t;for(;s<e.length;){let t=R.exec(e[s]);if(!t||r(t[2])!==r(i)||a.length&&I.test(e[s]))break;let n=e[s].slice(t[0].length),c=V(n)||H(n)>4?1:H(n),l=t[1].length+t[2].length+c,u=[U(n,c)],d=null,f=!1;for(s+=1;s<e.length;s+=1){let n=e[s];if(V(n)){if(u.length===1&&V(u[0]))break;f=!0,u.push(``)}else if(H(n)>=l){let e=U(n,l),t=u.filter(e=>!V(e)&&!/^\s/.test(e)).at(-1)??``;f&&!d&&!(R.test(t)&&(/^\s/.test(e)||R.test(e)))&&(o=!0);let r=C.exec(e);r&&(d=d?null:r[2]),f=!1,u.push(e)}else if(R.test(n)&&H(n)>=2&&H(n)>t[1].length+1)for(f=!1,u.push(n.trimStart());s+1<e.length&&!V(e[s+1])&&H(e[s+1])>=2;s+=1)u.push(U(e[s+1],H(n)));else{if(R.test(n)||f||G(n))break;u.push(n.trimStart())}}for(;u.length>1&&V(u.at(-1));)u.pop();a.push(u),f&&s<e.length&&R.test(e[s])&&r(R.exec(e[s])[2])===r(i)&&(o=!0)}let c=/\d/.test(i),l=Number.parseInt(i,10),u=a.map(e=>{let t=/^\[([ xX])\][ \t]+(?=\S)/.exec(e[0]);t&&(e[0]=e[0].slice(t[0].length));let r=t?`<input ${t[1]===` `?``:`checked="" `}disabled="" type="checkbox"> `:``,i=q(e,n,{tight:!o});return r&&(i=o&&i.startsWith(`<p>`)?`<p>${r}${i.slice(3)}`:r+i),`<li>${i}</li>
`}).join(``),d=c?`ol`:`ul`;return[`<${d}${c&&l!==1?` start="${l}"`:``}>
${u}</${d}>
`,s]}function it(e,t={}){let n=e.replace(/\r\n?/g,`
`).split(`
`),r=new Map;if(e.includes(`]:`))for(let e of n){let t=B.exec(e),n=t?.[1].trim().replace(/\s+/g,` `).toLowerCase();t&&!r.has(n)&&r.set(n,{href:t[2]??t[3],title:t[4]??t[5]??t[6]??null})}return q(n,{...t,refs:r.size?r:null})}var J=new Set,Y=[],X=null;function at(e){X=typeof e==`function`?e:null}var Z=null;function ot(e){Z=e}function st(e){J=new Set(Array.from(e,L))}function Q(e){return e.embedded&&e.fragment?.startsWith(`^`)?X?.(e,Y.at(-1))||`<aside class="transclusion transclusion--unavailable" role="note" contenteditable="false">Embedded block ${F(e.target)}#${F(e.fragment)}</aside>`:`<a href="#" class="${J.has(L(e.target))?`wikilink`:`wikilink wikilink--missing`}" data-wikilink="${i(e.target)}"${e.fragment?` data-fragment="${i(e.fragment)}"`:``}>${F(a({type:`wiki`,link:e}))}</a>`}var $,ct=null;function lt(){return ct??=te(()=>import(`./purify.es-tjoRqKlB.js`).then(e=>()=>{typeof($=e.default).addHook==`function`&&$.addHook(`afterSanitizeAttributes`,e=>{e.tagName===`A`&&e.getAttribute(`data-wikilink`)!==null&&e.setAttribute(`href`,`#`),e.tagName===`A`&&/^https?:\/\//i.test(e.getAttribute(`href`)||``)&&(e.setAttribute(`target`,`_blank`),e.setAttribute(`rel`,`noopener noreferrer`))})}),[])}var ut={ADD_TAGS:[`details`,`summary`,`aside`],ADD_ATTR:[`data-wikilink`,`data-fragment`,`target`,`rel`,`open`,`contenteditable`,`role`,`aria-label`],FORBID_ATTR:[`style`]};function dt(e,t){Y.push({resolveNote:e.resolveNote||null,sourceNoteId:e.sourceNoteId||null,maxDepth:Number.isInteger(e.maxDepth)?Math.max(1,Math.min(e.maxDepth,5)):5,depth:Number.isInteger(e.depth)?e.depth:0,chain:Array.isArray(e.chain)?e.chain:[],budget:e.budget||{used:0,max:50}});try{return $.sanitize(t(),ut)}finally{Y.pop()}}var en=(e,t={})=>dt(t,()=>it(re(e).body||``,{wiki:Q,math:Z})),tn=(e,t={})=>dt(t,()=>j(e,{math:Z})??M(o(e),e,{wiki:Q}));export{ot as a,se as c,n as d,t as f,ce as g,ie as h,st as i,ue as l,le as m,tn as n,at as o,r as p,en as r,l as s,lt as t,e as u};
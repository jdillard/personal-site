import{t as e}from"./http.elHbhZdj.js";import{t}from"./dom.sWEB-hsW.js";import{n}from"./html.bVVZ3e1q.js";function r(e){return n`
<div class="entry">
  ${e.map(e=>n`
  <h2 id="${e.slug}" class="ns:tw-text-2xl tw-text-xl">${e.heading}</h2>
  <ul class="tw-list-none tw-pl-0">
    ${e.data.map(e=>n`
    <li class="tw-py-1 ns:tw-text-xl tw-text-base">
      <a class="ns:tw-flex tw-items-center tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.url}">
        <time class="ns:tw-text-base tw-text-sm tw-text-gray tw-block tw-whitespace-nowrap tw-mr-4">${e.desc}</time>
        <span class="ns:tw-py-0 tw-py-1 tw-leading-normal tw-block">${e.title}</span>
      </a>
    </li>`)}
  </ul>`)}
</div>`}var i=window.location.hash.substring(1),a=t(`resources`),o=[],s=[],c=[];function l(e,t){return e.map(e=>({heading:e,slug:e.replace(` `,`-`),data:o.filter(n=>n[t].includes(e)).map(e=>({title:e.name,url:e.url}))}))}function u(e=`state`){a.innerHTML=``,e===`state`?a.innerHTML=String(r(l(c,`states`))):e===`categories`&&(a.innerHTML=String(r(l(s,`types`))),i&&document.getElementById(i)?.scrollIntoView())}e(`/assets/json/get-involved.json`).then(e=>{o=e,s=[...new Set(e.flatMap(e=>e.types))].sort(),c=[...new Set(e.flatMap(e=>e.states))],u(!i||i.startsWith(`20`)?`state`:`categories`)});for(let e of t(`resource-nav`).getElementsByClassName(`nav-item`))e.onclick=()=>u(e.getAttribute(`data-name`));
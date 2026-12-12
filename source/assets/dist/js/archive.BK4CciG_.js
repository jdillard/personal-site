import{t as e}from"./http.elHbhZdj.js";import{t}from"./dom.sWEB-hsW.js";import{n,t as r}from"./time.Bwl-LLgf.js";import{n as i}from"./html.bVVZ3e1q.js";function a(e){return i`
<div class="entry">
  ${e.map(e=>i`
  <h2 id="${e.slug}" class="ns:tw-text-2xl tw-text-xl">${e.heading}</h2>
  <ul class="tw-list-none tw-pl-0">
    ${e.data.map(e=>i`
    <li class="tw-py-1 ns:tw-text-xl tw-text-base">
      <a class="ns:tw-flex tw-items-center tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.url}">
        <time class="ns:tw-text-base tw-text-sm tw-text-gray tw-block tw-whitespace-nowrap tw-mr-4">${e.date}</time>
        <span class="ns:tw-py-0 tw-py-1 tw-leading-normal tw-block">${e.title}</span>
      </a>
    </li>`)}
  </ul>`)}
</div>`}function o(i){let o=window.location.hash.substring(1),s=t(`archive`),c,l=[],u=e=>({date:r(e.date_published),title:e.title,url:e.url});function d(){c.data.sort((e,t)=>n(t.date_published).getTime()-n(e.date_published).getTime());let e=[],t;for(let r of c.data){let i=n(r.date_published).getFullYear();i!==t&&(t=i,e.push({heading:String(t),slug:String(t),data:[]})),e[e.length-1].data.push(u(r))}return e}function f(){return l.map(e=>({heading:e,slug:e.replace(` `,`-`),data:c.data.filter(t=>t.categories.includes(e)).map(u)}))}function p(e){s.innerHTML=``,e===`date`?s.innerHTML=String(a(d())):e===`categories`&&(s.innerHTML=String(a(f())),o&&document.getElementById(o)?.scrollIntoView())}let m=!o||o.startsWith(`20`)?`date`:`categories`;e(i).then(e=>{c=e,l=[...new Set(e.data.flatMap(e=>e.categories))].sort(),p(m)});for(let e of t(`archive-nav`).getElementsByClassName(`nav-item`))e.onclick=()=>p(e.getAttribute(`data-name`))}export{o as t};
import{t as e}from"./http.elHbhZdj.js";import{n as t,r as n,t as r}from"./related.CPZAdg-B.js";import{n as i}from"./html.bVVZ3e1q.js";var a=i`<hr class="ns:tw-max-w-lg tw-max-w-64 tw-my-0 tw-border-0 tw-border-t-2 tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">`,o=`tw-p-4 tw-text-center tw-max-w-lg tw-mx-auto tw-border tw-border-solid tw-border-light-gray tw-text-black/70 tw-bg-near-white tw-shadow-5`,s=`tw-border-4 tw-border-solid tw-border-white`,c=[{label:`Above`,key:`upper`,rowClass:`tw-bg-near-white`},{label:`Near`,key:`middle`,rowClass:`tw-bg-light-gray`},{label:`Below`,key:`lower`,rowClass:`tw-bg-moon-gray`}],l=e=>i`
${a}
<div class="tw-mt-4 tw-mb-8 ${o}">
  <p class="tw-mt-2 tw-mb-2 tw-text-sm">No current avalanche forecast for this area. See this zone on the <a class="tw-text-light-red" href="${e}">avalanche map</a>.</p>
</div>`;function u({map_url:e,data:t}){return t.offSeason!=0||t.expired?l(e):i`
${a}<div class="tw-mt-4 tw-font-bold ns:tw-text-2xl tw-text-center tw-text-xl tw-text-black/70">Current Avalanche Danger</div>
<p class="tw-mt-2 tw-mb-8 tw-text-sm tw-text-center tw-text-gray tw-leading-normal">Today's forecast for this area, to help plan your own trip.</p>
<table class="ns:tw-text-base tw-text-sm tw-border-collapse tw-border-spacing-0 tw-text-black/70 tw-w-full ns:tw-w-4/5 tw-mx-auto">
  <thead class="tw-text-center">
    <tr>
      <td></td>
      ${t.danger.map(e=>i`<td>${e.relative_day&&i`<span class="tw-block tw-font-bold">${e.relative_day}</span>`}<span class="ns:tw-hidden">${e.short_day}</span><span class="tw-hidden ns:tw-inline">${e.valid_day}</span></td>`)}
    </tr>
  </thead>
  <tbody>
    ${c.map(e=>i`
    <tr class="${e.rowClass}">
      <td class="tw-font-bold ${s} tw-py-4 tw-px-2 tw-text-center">${e.label}<span class="tw-block ns:tw-inline"> Treeline</span></td>
      ${t.danger.map(n=>i`
      <td class="tw-text-center ${s} tw-py-4 tw-px-1 ns:tw-px-4">
        <span class="tw-block">${n[`${e.key}_name`]}</span>
        <a href="${t.url}"><img class="tw-align-middle tw-w-12 ns:tw-w-auto" src="/assets/images/svg/avalanche-ratings/NAPADS_${n[`${e.key}_num`]}.svg" /></a>
      </td>`)}
    </tr>`)}
  </tbody>
</table>
<div class="tw-mt-8 tw-flex tw-flex-wrap tw-justify-center tw-gap-5">
  <a href="${e}" class="brutal-button">Map Layers</a>
  <a href="${t.url}" class="brutal-button brutal-button-secondary">Full Forecast</a>
</div>
<p class="tw-mt-8 tw-text-black/70 tw-text-sm tw-text-center tw-leading-normal"><span class="tw-block ns:tw-inline"><strong>Issued:</strong> ${t.published}</span> <span class="tw-block ns:tw-inline"><strong>Expires:</strong> ${t.expires}</span> <span class="tw-block ns:tw-inline"><strong>Provided By:</strong> <a class="tw-no-underline fancy-link tw-relative tw-text-light-red hover:tw-text-light-red focus-visible:tw-text-light-red" href="${t.url}">${t.name}</a></span></p>`}function d(e){return i`
<ul class="tw-list-none tw-pl-0">
  ${e.map(e=>i`
  <li class="tw-py-2 tw-text-base">
    <a class="ns:tw-flex tw-items-center tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.url}">
      <span class="ns:tw-py-0 tw-py-1 tw-block tw-mr-4">${e.title}</span>
      <time class="tw-text-sm tw-text-gray tw-block tw-truncate tw-min-w-0"> ${e.desc}...</time>
    </a>
  </li>`)}
</ul>`}function f(e,t){if(typeof e!=`string`)return``;let n=``;for(let r of e.split(/\s+/)){let e=n?n+` `+r:r;if(e.length>t)break;n=e}return n+(n.length<e.length?`…`:``)}var p=`related-top-nav tw-text-sm tw-no-underline tw-transition-[color,background-color,border-color,opacity] hover:tw-opacity-50 focus-visible:tw-opacity-50 active:tw-opacity-80 tw-rounded tw-py-1 tw-px-2 tw-mb-2 tw-mx-1 tw-inline-block tw-text-white`,m=`tw-rounded-full tw-font-bold tw-text-light-red hover:tw-text-white focus-visible:tw-text-white hover:tw-bg-light-red focus-visible:tw-bg-light-red tw-no-underline tw-border tw-border-solid tw-transition-transform tw-duration-[250ms] tw-ease-out hover:tw-scale-105 focus-visible:tw-scale-105 active:tw-scale-90 tw-py-1 tw-px-4 tw-inline-block tw-inline-flex tw-items-center tw-my-4`;function h({types:e,trips:t,trip_info:n}){return i`
<div class="tw-text-center tw-my-4">
  ${e.map(e=>i`<span data-type="${e.type}" class="${p} ${e.bg_class} tw-cursor-pointer">${e.type}</span>`)}
  <a href="/trips" class="${p} tw-bg-silver tw-cursor-pointer">all trips</a>
</div>
${n?i`
<div class="tw-float-left ns:tw-w-[45%] tw-w-full">
  <ul class="tw-list-none tw-pl-0 tw-mb-8">
    ${t.map(e=>i`
    <li data-trip="${e.title}" class="related-side-nav tw-cursor-pointer tw-py-2 tw-px-2 ${e.text_class} hover:tw-text-light-red tw-border-0 tw-border-l-4 tw-border-solid ${e.border_class} hover:tw-border-light-red tw-transition-colors tw-duration-100 tw-text-base">
      ${e.title}
    </li>`)}
  </ul>
</div>
<div class="ns:tw-w-[55%] tw-w-full tw-float-right tw-px-2 tw-py-4">
  <div class="tw-px-4 l:tw-px-0 tw-flex">
    <a href="${n.url}">
      <img src="${n.image}" class="tw-float-left tw-transition-transform tw-duration-[250ms] tw-ease-out hover:tw-scale-105 focus-visible:tw-scale-105 active:tw-scale-90 tw-block tw-shadow-4" alt="${n.title}" loading="lazy">
    </a>
    <footer class="tw-text-gray tw-text-sm tw-w-3/5 tw-text-center tw-font-normal tw-px-4 tw-py-8">
      <time class="tw-my-2" datetime="2022-04-16">${n.date_published}</time>
      <br />
      <a class="${m}" href="${n.url}">
        Read More
        <svg class="tw-w-4" data-icon="chevronRight" viewBox="0 0 32 32" style="fill:currentcolor">
          <title>chevronRight icon</title>
          <path d="M12 1 L26 16 L12 31 L8 27 L18 16 L8 5 z"></path>
        </svg>
      </a>
    </footer>
  </div>
  <section class="tw-clear-both tw-text-base tw-font-light tw-mb-4 tw-leading-normal tw-text-mid-gray">
    <p>${f(n.summary,120)}</p>
  </section>
</div>`:i`
<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">No Related Trips. Try A Different Category.</div>`}
<div class="tw-clear-both"></div>`}n();var g=document.getElementById(`resources`);g&&e(`/assets/json/get-involved.json`).then(e=>{let{state:t,type:n}=g.dataset,r=e.filter(e=>(e.states.includes(t??``)||e.states.includes(`All`))&&e.types.includes(n??``)).map(e=>({title:e.name,url:e.url,desc:e.desc.split(` `).slice(0,8).join(` `)}));g.innerHTML=String(d(r))}).catch(e=>console.log(e));var _=document.getElementById(`avalanche-report`);if(_){let{center:t,zone:n,region:r,lat:i,long:a}=_.dataset,o=t!==``,s=o?`${t}-${n}`:`${i}-${a}`,c=o?`/avy/${r}.html#zone-${t}-${n}`:`/avy`;e(`/assets/json/avalanche-reports/${s}.json`).then(e=>{e?.area_id&&(c=`/avy/canada.html#zone-${e.area_id}`),e?.expires_at&&(e.expired=new Date(e.expires_at)<=new Date);let t=e=>{let t=new Date;return t.setDate(t.getDate()+e),t.toLocaleDateString(`en-US`,{weekday:`long`})},n={[t(0)]:`Today`,[t(1)]:`Tomorrow`};for(let t of e?.danger||[]){let e=/^(\w+), (\w+) (\d+), \d{4}$/.exec(t.valid_day||``);t.short_day=e?`${e[1].slice(0,3)}, ${e[2].slice(0,3)} ${Number(e[3])}`:t.valid_day,t.relative_day=n[(t.valid_day||``).split(`,`)[0]]}_.innerHTML=String(u({map_url:c,data:e}))}).catch(e=>console.log(e))}var v=document.getElementById(`trips`);function y(t){v&&e(`/assets/json/trips.json`).then(e=>{let{types:n,list:i,info:a}=r(e.data,v.dataset.trip,t,v.dataset.type);v.innerHTML=String(h({types:n,trips:i.slice(0,5),trip_info:a}))}).catch(e=>console.log(e))}y(),v?.addEventListener(`click`,e=>{let t=e.target,n=t.closest(`.related-top-nav`);if(n){v.dataset.type=n.dataset.type,y();return}let r=t.closest(`.related-side-nav`);r&&y(r.dataset.trip)}),t();
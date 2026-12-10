import{t as e}from"./http.DgCs5zAe.js";import{n as t}from"./time._YCl5eiV.js";import{n}from"./html.UFuGl8rE.js";var r=n`<hr class="ns:tw-max-w-lg tw-max-w-64 tw-my-0 tw-border-0 tw-border-t-2 tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">`,i=`tw-p-4 tw-text-center tw-max-w-lg tw-mx-auto tw-border tw-border-solid tw-border-light-gray tw-text-black/70 tw-bg-near-white tw-shadow-5`,a=`tw-border-4 tw-border-solid tw-border-white`,o=[{label:`Above Treeline`,key:`upper`,rowClass:`tw-bg-near-white`},{label:`Near Treeline`,key:`middle`,rowClass:`tw-bg-light-gray`},{label:`Below Treeline`,key:`lower`,rowClass:`tw-bg-moon-gray`}],s=e=>n`
${r}
<div class="tw-mt-4 tw-mb-8 ${i}">
  <p class="tw-mt-2 tw-mb-2 tw-text-sm">See the <a class="tw-text-light-red" href="${e}">avalanche map</a> for zones, forecasts, and CalTopo layers.</p>
</div>`;function c({map_url:e,data:t}){return t.offSeason!=0||t.expired?s(e):n`
${r}<div class="tw-mt-4 tw-mb-8 tw-font-bold ns:tw-text-2xl tw-text-center tw-text-xl tw-text-black/70">Avalanche Danger <a href="${t.url}"><img style="width: 15px;" src="/assets/images/svg/info-icon.svg"/></a></div>
<table class="ns:tw-text-base tw-text-sm tw-border-collapse tw-border-spacing-0 tw-text-black/70 ns:tw-w-4/5 tw-mx-auto">
  <thead class="tw-text-center">
    <tr>
      <td></td>
      ${t.danger.map(e=>n`<td><span class="ns:tw-hidden">${e.short_day}</span><span class="tw-hidden ns:tw-inline">${e.valid_day}</span></td>`)}
    </tr>
  </thead>
  <tbody>
    ${o.map(e=>n`
    <tr class="${e.rowClass}">
      <td class="tw-font-bold ${a} tw-py-4 tw-px-2 tw-text-center">${e.label}</td>
      ${t.danger.map(r=>n`
      <td class="tw-text-center ${a} tw-py-4 tw-px-1 ns:tw-px-4">
        <span class="tw-block">${r[e.key+`_name`]}</span>
        <a href="${t.url}"><img class="tw-align-middle tw-w-12 ns:tw-w-auto" src="/assets/images/svg/avalanche-ratings/NAPADS_${r[e.key+`_num`]}.svg" /></a>
      </td>`)}
    </tr>`)}
  </tbody>
</table>
<p class="tw-text-black/70 tw-text-sm tw-text-center tw-leading-normal"><span class="tw-block ns:tw-inline"><strong>Issued:</strong> ${t.published}</span> <span class="tw-block ns:tw-inline"><strong>Expires:</strong> ${t.expires}</span> <span class="tw-block ns:tw-inline"><strong>Provided By:</strong> <a class="tw-no-underline fancy-link tw-relative tw-text-light-red hover:tw-text-light-red focus-visible:tw-text-light-red" href="${t.url}">${t.name}</a></span></p>
<div class="${i} tw-mt-8">
  <a href="${e}" class="tw-font-bold tw-text-mid-gray">View CalTopo Avalanche Layers</a>
</div>`}function l(e){return n`
<ul class="tw-list-none tw-pl-0">
  ${e.map(e=>n`
  <li class="tw-py-2 tw-text-base">
    <a class="ns:tw-flex tw-items-center tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.url}">
      <span class="ns:tw-py-0 tw-py-1 tw-block tw-mr-4">${e.title}</span>
      <time class="tw-text-sm tw-text-gray tw-block tw-truncate tw-min-w-0"> ${e.desc}...</time>
    </a>
  </li>`)}
</ul>`}function u(e,t){if(typeof e!=`string`)return``;let n=``;for(let r of e.split(/\s+/)){let e=n?n+` `+r:r;if(e.length>t)break;n=e}return n+(n.length<e.length?`…`:``)}var d=`related-top-nav tw-text-sm tw-no-underline tw-transition-[color,background-color,border-color,opacity] hover:tw-opacity-50 focus-visible:tw-opacity-50 active:tw-opacity-80 tw-rounded tw-py-1 tw-px-2 tw-mb-2 tw-mx-1 tw-inline-block tw-text-white`,f=`tw-rounded-full tw-font-bold tw-text-light-red hover:tw-text-white focus-visible:tw-text-white hover:tw-bg-light-red focus-visible:tw-bg-light-red tw-no-underline tw-border tw-border-solid tw-transition-transform tw-duration-[250ms] tw-ease-out hover:tw-scale-105 focus-visible:tw-scale-105 active:tw-scale-90 tw-py-1 tw-px-4 tw-inline-block tw-inline-flex tw-items-center tw-my-4`;function p({types:e,trips:t,trip_info:r}){return n`
<div class="tw-text-center tw-my-4">
  ${e.map(e=>n`<span data-type="${e.type}" class="${d} ${e.bg_class} tw-cursor-pointer">${e.type}</span>`)}
  <a href="/trips" class="${d} tw-bg-silver tw-cursor-pointer">all trips</a>
</div>
${r?n`
<div class="tw-float-left ns:tw-w-[45%] tw-w-full">
  <ul class="tw-list-none tw-pl-0 tw-mb-8">
    ${t.map(e=>n`
    <li data-trip="${e.title}" class="related-side-nav tw-cursor-pointer tw-py-2 tw-px-2 ${e.text_class} hover:tw-text-light-red tw-border-0 tw-border-l-4 tw-border-solid ${e.border_class} hover:tw-border-light-red tw-transition-colors tw-duration-100 tw-text-base">
      ${e.title}
    </li>`)}
  </ul>
</div>
<div class="ns:tw-w-[55%] tw-w-full tw-float-right tw-px-2 tw-py-4">
  <div class="tw-px-4 l:tw-px-0 tw-flex">
    <a href="${r.url}">
      <img src="${r.image}" class="tw-float-left tw-transition-transform tw-duration-[250ms] tw-ease-out hover:tw-scale-105 focus-visible:tw-scale-105 active:tw-scale-90 tw-block tw-shadow-4" alt="${r.title}" loading="lazy">
    </a>
    <footer class="tw-text-gray tw-text-sm tw-w-3/5 tw-text-center tw-font-normal tw-px-4 tw-py-8">
      <time class="tw-my-2" datetime="2022-04-16">${r.date_published}</time>
      <br />
      <a class="${f}" href="${r.url}">
        Read More
        <svg class="tw-w-4" data-icon="chevronRight" viewBox="0 0 32 32" style="fill:currentcolor">
          <title>chevronRight icon</title>
          <path d="M12 1 L26 16 L12 31 L8 27 L18 16 L8 5 z"></path>
        </svg>
      </a>
    </footer>
  </div>
  <section class="tw-clear-both tw-text-base tw-font-light tw-mb-4 tw-leading-normal tw-text-mid-gray">
    <p>${u(r.summary,120)}</p>
  </section>
</div>`:n`
<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">No Related Trips. Try A Different Category.</div>`}
<div class="tw-clear-both"></div>`}var m=document.getElementById(`ParallaxImage`),h;window.addEventListener(`scroll`,()=>{h=window.pageYOffset||document.documentElement.scrollTop,m.style.transform=`translate3d(0, `+h/4+`px, 0)`}),(async()=>{try{g(await e(`/assets/json/get-involved.json`))}catch(e){console.log(e)}})();function g(e=[]){let t=document.getElementById(`resources`);t.innerHTML=l(e.filter(e=>(e.states.includes(t.dataset.state)||e.states.includes(`All`))&&e.types.includes(t.dataset.type)).map(e=>({title:e.name,url:e.url,desc:e.desc.split(` `).slice(0,8).join(` `)})))}var _=document.getElementById(`avalanche-report`);if(_){let t=``,n=``,r=``;_.dataset.center==``?(t=_.dataset.lat,n=_.dataset.long,r=`/avy`):(t=_.dataset.center,n=_.dataset.zone,r=`/avy/${_.dataset.region}.html#zone-${t}-${n}`),(async()=>{try{let i=await e(`/assets/json/avalanche-reports/${t}-${n}.json`);i&&i.area_id&&(r=`/avy/canada.html#zone-${i.area_id}`),i&&i.expires_at&&(i.expired=new Date(i.expires_at)<=new Date),(i&&i.danger||[]).forEach(e=>{let t=/^(\w+), (\w+) (\d+), \d{4}$/.exec(e.valid_day||``);e.short_day=t?`${t[1].slice(0,3)}, ${t[2].slice(0,3)} ${Number(t[3])}`:e.valid_day}),_.innerHTML=c({map_url:r,data:i})}catch(e){console.log(e)}})()}(async()=>{try{let t=await e(`/assets/json/trips.json`),n=document.getElementById(`trips`);v(t,n.dataset.trip,!1,n.dataset.type)}catch(e){console.log(e)}})();function v(e=[],n,r,i){let a=[];e.data.forEach(e=>{a.some(t=>t.type===e.type)||(e.type===i?a.push({bg_class:`tw-bg-light-red`,type:e.type}):a.push({bg_class:`tw-bg-silver`,type:e.type}))});let o=e.data.reduce((e,a)=>(a.type==i&&a.title!=n&&(r&&r==a.title||!r&&e.length==0?(a.border_class=`tw-border-light-red`,a.text_class=`tw-text-light-red`):(a.border_class=`tw-border-white`,a.text_class=`tw-text-black/70`),a.date_published=t(a.date_published).toLocaleDateString(`en-US`,{year:`numeric`,month:`long`,day:`numeric`}),e.push(a)),e),[]),s;s=r?o.find(e=>e.title===r):o[0];let c={types:a,trips:o.slice(0,5),trip_info:s},l=document.getElementById(`trips`);l.innerHTML=p(c)}var y=async()=>{try{return await e(`/assets/json/trips.json`)}catch(e){throw console.log(e),e}},b=document.getElementById(`trips`);b?.addEventListener(`click`,async e=>{let t=e.target.closest(`.related-top-nav`);if(t)try{let e=await y();b.dataset.type=t.dataset.type,v(e,b.dataset.trip,!1,t.dataset.type)}catch(e){console.log(e)}}),b?.addEventListener(`click`,async e=>{let t=e.target.closest(`.related-side-nav`);if(t)try{v(await y(),b.dataset.trip,t.dataset.trip,b.dataset.type)}catch(e){console.log(e)}});var x=document.querySelector(`h1`),S=x.cloneNode(!0);if(S.innerHTML=`A`,x.after(S),S.clientHeight<x.clientHeight){let e=x.innerHTML.split(` `),t=e.slice(0,Math.round(e.length/2)),n=e.slice(Math.round(e.length/2));x.innerHTML=t.join(` `)+`<br />`+n.join(` `)}S.remove();
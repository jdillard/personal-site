import{t as e}from"./http.DgCs5zAe.js";import{n as t}from"./html.UFuGl8rE.js";var n=({weekday:e,date:n,lowtides:r})=>t`
<div class="tw-flex tw-flex-col ns:tw-flex-row tw-items-center tw-py-4 tw-max-w-64 tw-mx-auto">
  <div class="tw-w-2/5 tw-font-bold tw-text-center tw-float-left">
    <div class="tw-text-4xl">${e}</div>
    <div class="tw-text-2xl">${n}</div>
  </div>
  <div class="tw-w-3/5 tw-text-xl tw-font-bold tw-float-right">
    ${r.map(e=>t`<div class="tw-bg-lightest-blue tw-p-1 tw-my-1 tw-text-center">${e.streak}</div>`)}
  </div>
  <div class="tw-clear-both"></div>
</div>`;function r({thisweek:e,nextweek:r}){return t`
<div class="tw-w-full ns:tw-w-1/2 tw-float-left">
  <h2 class="tw-text-center">This Week</h2>
  ${e.map(n)}
</div>
<div class="tw-w-full ns:tw-w-1/2 tw-float-right">
  <h2 class="tw-text-center">Next Week</h2>
  ${r.map(n)}
</div>
<div class="tw-clear-both"></div>`}var i=4,a=6,o=21;async function s(){try{let t=await e(`https://api.github.com/repos/jdillard/personal-site/issues`,{params:{labels:`taylor`,state:`open`}}),n=document.getElementById(`issues`);n.innerHTML=t.length?t.map(e=>`<div class="tw-my-2">
                  <a class="tw-no-underline tw-relative tw-text-sm tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.html_url}">
                    ${e.title}
                  </a>
                </div>`).join(``):`<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">No Issues Found.</div>`}catch(e){console.error(`Error fetching GitHub issues:`,e),document.getElementById(`issues`).innerHTML=`<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">Unable to load issues. Please try again later.</div>`}}function c(e){return`${e.getFullYear()}${String(e.getMonth()+1).padStart(2,`0`)}${String(e.getDate()).padStart(2,`0`)}`}async function l(){try{let t=new Date,n=new Date(t);n.setDate(t.getDate()+13);let i=c(t),a=c(n),o=(await e(`https://api.tidesandcurrents.noaa.gov/api/prod/datagetter`,{params:{product:`predictions`,application:`NOS.COOPS.TAC.WL`,begin_date:i,end_date:a,datum:`MLLW`,station:`9449424`,time_zone:`lst_ldt`,units:`english`,interval:`h`,format:`json`}})).predictions;if(!o||!Array.isArray(o))throw Error(`Invalid predictions data`);let s=f(d(u(o)));document.getElementById(`dates`).innerHTML=r(s)}catch(e){console.error(`Error fetching tide predictions:`,e),document.getElementById(`dates`).innerHTML=`<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">Error loading tide data.</div>`}}function u(e){return e.map(e=>{let t=/(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(e.t);if(!t)return null;let[n,r,i,a,o,s]=t;return{t:new Date(parseInt(r),parseInt(i)-1,parseInt(a),parseInt(o),parseInt(s)),v:parseFloat(e.v)}}).filter(e=>e!==null&&e.v<i&&e.t.getHours()>=a&&e.t.getHours()<=o)}function d(e){let t={},n={};return e.forEach((r,i)=>{let a=new Date(r.t),o=i<e.length-1?e[i+1]:null,s=o?new Date(o.t):null;if(s&&a.getDate()===s.getDate()&&s.getHours()-a.getHours()===1)Object.keys(n).length>0?n.end=a:n.start=a;else{Object.keys(n).length===0?(n.start=a,n.end=a):n.end||(n.end=a);let e=a.toLocaleDateString(`en-US`);t[e]=t[e]||[],t[e].push({...n}),n={}}}),t}function f(e){let t={thisweek:[],nextweek:[]},n=Object.values(e)[0]?.[0]?.start;if(!n)return t;let r=new Date(n);return r.setHours(0),r.setDate(r.getDate()+7),Object.entries(e).forEach(([e,n])=>{if(!n.length)return;let i=n.map(e=>{if(!e.start||!e.end)return null;let t=new Date(e.start),n=new Date(e.end);return{streak:`${t.toLocaleString(`en-US`,{hour:`numeric`,hour12:!0})} - ${n.toLocaleString(`en-US`,{hour:`numeric`,hour12:!0})}`}}).filter(Boolean),a=new Date(n[0].start);t[a<r?`thisweek`:`nextweek`].push({weekday:a.toLocaleString(`en-US`,{weekday:`short`}).toUpperCase(),date:`${a.getMonth()+1}/${a.getDate()}`,lowtides:i})}),t}document.addEventListener(`DOMContentLoaded`,l),document.getElementById(`issues-toggle`)?.addEventListener(`click`,function(){let e=document.getElementById(`issues`);e.classList.contains(`open`)?(e.classList.remove(`open`),this.textContent=`Show Known Issues`,e.innerHTML=``):(e.classList.add(`open`),this.textContent=`Hide Known Issues`,s())});
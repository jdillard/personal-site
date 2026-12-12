import{t as e}from"./http.elHbhZdj.js";import{t}from"./dom.sWEB-hsW.js";import{n}from"./html.bVVZ3e1q.js";var r=({weekday:e,date:t,lowtides:r})=>n`
<div class="tw-flex tw-flex-col ns:tw-flex-row tw-items-center tw-py-4 tw-max-w-64 tw-mx-auto">
  <div class="tw-w-2/5 tw-font-bold tw-text-center tw-float-left">
    <div class="tw-text-4xl">${e}</div>
    <div class="tw-text-2xl">${t}</div>
  </div>
  <div class="tw-w-3/5 tw-text-xl tw-font-bold tw-float-right">
    ${r.map(e=>n`<div class="tw-bg-lightest-blue tw-p-1 tw-my-1 tw-text-center">${e.streak}</div>`)}
  </div>
  <div class="tw-clear-both"></div>
</div>`;function i({thisweek:e,nextweek:t}){return n`
<div class="tw-w-full ns:tw-w-1/2 tw-float-left">
  <h2 class="tw-text-center">This Week</h2>
  ${e.map(r)}
</div>
<div class="tw-w-full ns:tw-w-1/2 tw-float-right">
  <h2 class="tw-text-center">Next Week</h2>
  ${t.map(r)}
</div>
<div class="tw-clear-both"></div>`}var a=4,o=6,s=21;async function c(){try{let r=await e(`https://api.github.com/repos/jdillard/personal-site/issues`,{params:{labels:`taylor`,state:`open`}}),i=t(`issues`);if(r.length){let e=n`${r.map(e=>n`<div class="tw-my-2">
                  <a class="tw-no-underline tw-relative tw-text-sm tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.html_url}">
                    ${e.title}
                  </a>
                </div>`)}`;i.innerHTML=String(e)}else i.innerHTML=`<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">No Issues Found.</div>`}catch(e){console.error(`Error fetching GitHub issues:`,e),t(`issues`).innerHTML=`<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">Unable to load issues. Please try again later.</div>`}}function l(e){return`${e.getFullYear()}${String(e.getMonth()+1).padStart(2,`0`)}${String(e.getDate()).padStart(2,`0`)}`}async function u(){try{let n=new Date,r=new Date(n);r.setDate(n.getDate()+13);let a=l(n),o=l(r),s=(await e(`https://api.tidesandcurrents.noaa.gov/api/prod/datagetter`,{params:{product:`predictions`,application:`NOS.COOPS.TAC.WL`,begin_date:a,end_date:o,datum:`MLLW`,station:`9449424`,time_zone:`lst_ldt`,units:`english`,interval:`h`,format:`json`}})).predictions;if(!s||!Array.isArray(s))throw Error(`Invalid predictions data`);let c=p(f(d(s)));t(`dates`).innerHTML=String(i(c))}catch(e){console.error(`Error fetching tide predictions:`,e),t(`dates`).innerHTML=`<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">Error loading tide data.</div>`}}function d(e){return e.map(e=>{let t=/(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(e.t);if(!t)return null;let[,n,r,i,a,o]=t;return{t:new Date(parseInt(n),parseInt(r)-1,parseInt(i),parseInt(a),parseInt(o)),v:parseFloat(e.v)}}).filter(e=>e!==null&&e.v<a&&e.t.getHours()>=o&&e.t.getHours()<=s)}function f(e){let t={},n={};return e.forEach((r,i)=>{let a=new Date(r.t),o=i<e.length-1?e[i+1]:null,s=o?new Date(o.t):null;if(s&&a.getDate()===s.getDate()&&s.getHours()-a.getHours()===1)Object.keys(n).length>0?n.end=a:n.start=a;else{Object.keys(n).length===0?(n.start=a,n.end=a):n.end||(n.end=a);let e=a.toLocaleDateString(`en-US`);t[e]=t[e]||[],t[e].push({...n}),n={}}}),t}function p(e){let t={thisweek:[],nextweek:[]},n=Object.values(e)[0]?.[0]?.start;if(!n)return t;let r=new Date(n);return r.setHours(0),r.setDate(r.getDate()+7),Object.values(e).forEach(e=>{if(!e.length)return;let n=e.flatMap(e=>{if(!e.start||!e.end)return[];let t=new Date(e.start),n=new Date(e.end);return[{streak:`${t.toLocaleString(`en-US`,{hour:`numeric`,hour12:!0})} - ${n.toLocaleString(`en-US`,{hour:`numeric`,hour12:!0})}`}]}),i=new Date(e[0].start),a=i<r?`thisweek`:`nextweek`,o={weekday:i.toLocaleString(`en-US`,{weekday:`short`}).toUpperCase(),date:`${i.getMonth()+1}/${i.getDate()}`,lowtides:n};t[a].push(o)}),t}document.addEventListener(`DOMContentLoaded`,u),document.getElementById(`issues-toggle`)?.addEventListener(`click`,function(){let e=t(`issues`);e.classList.contains(`open`)?(e.classList.remove(`open`),this.textContent=`Show Known Issues`,e.innerHTML=``):(e.classList.add(`open`),this.textContent=`Hide Known Issues`,c())});
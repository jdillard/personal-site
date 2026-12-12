import{t as e}from"./http.elHbhZdj.js";import{n as t,r as n,t as r}from"./related.CPZAdg-B.js";import{n as i}from"./html.bVVZ3e1q.js";var a=`related-top-nav tw-text-sm tw-no-underline tw-transition-[color,background-color,border-color,opacity] hover:tw-opacity-50 focus-visible:tw-opacity-50 active:tw-opacity-80 tw-rounded tw-py-1 tw-px-2 tw-mb-2 tw-mx-1 tw-inline-block tw-text-white`,o=`tw-rounded-full tw-font-bold tw-text-light-red hover:tw-text-white focus-visible:tw-text-white hover:tw-bg-light-red focus-visible:tw-bg-light-red tw-no-underline tw-border tw-border-solid tw-transition-transform tw-duration-[250ms] tw-ease-out hover:tw-scale-105 focus-visible:tw-scale-105 active:tw-scale-90 tw-py-1 tw-px-4 tw-inline-block tw-inline-flex tw-items-center tw-my-4`;function s({types:e,items:t,item_info:n}){return i`
<div class="tw-text-center tw-my-4">
  ${e.map(e=>i`<span data-type="${e.type}" class="${a} ${e.bg_class} tw-cursor-pointer">${e.type}</span>`)}
  <a href="/blog" class="${a} tw-bg-silver tw-cursor-pointer">all articles</a>
</div>
${n?i`
<ul style="width: 45%;" class="tw-float-left tw-w-2/5 tw-list-none tw-pl-0">
  ${t.map(e=>i`
  <li data-article="${e.title}" class="related-side-nav tw-cursor-pointer tw-py-2 tw-px-2 ${e.text_class} hover:tw-text-light-red tw-border-0 tw-border-l-4 tw-border-solid ${e.border_class} hover:tw-border-light-red tw-transition-colors tw-duration-100 tw-text-base">
    ${e.title}
  </li>`)}
</ul>
<article style="width: 55%" class="tw-float-right tw-px-2 tw-py-4">
  <div class="tw-my-2 tw-text-center tw-text-gray tw-text-sm tw-w-full tw-font-normal">${n.date_published}</div>
  <section class="tw-clear-both tw-text-base tw-font-light tw-mb-4 tw-leading-normal tw-text-mid-gray">
    <p>${n.summary}</p>
  </section>
  <footer class="tw-text-center tw-text-gray tw-text-sm tw-font-normal">
    <a class="${o}" href="${n.url}">
      Read More
      <svg class="tw-w-4" data-icon="chevronRight" viewBox="0 0 32 32" style="fill:currentcolor">
        <title>chevronRight icon</title>
        <path d="M12 1 L26 16 L12 31 L8 27 L18 16 L8 5 z"></path>
      </svg>
    </a>
  </footer>
</article>`:i`
<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">No Related Articles. Try A Different Category.</div>`}
<div class="tw-clear-both"></div>`}n();var c=document.getElementById(`articles`);function l(t){c&&e(`/assets/json/articles.json`).then(e=>{let{types:n,list:i,info:a}=r(e.data,c.dataset.article,t,c.dataset.type);c.innerHTML=String(s({types:n,items:i,item_info:a}))}).catch(e=>console.log(e))}l(),c?.addEventListener(`click`,e=>{let t=e.target,n=t.closest(`.related-top-nav`);if(n){c.dataset.type=n.dataset.type,l();return}let r=t.closest(`.related-side-nav`);r&&l(r.dataset.article)}),t();
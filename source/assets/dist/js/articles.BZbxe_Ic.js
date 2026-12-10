import{n as e}from"./html.UFuGl8rE.js";function t(t){return e`
<div class="entry">
  ${t.map(t=>e`
  <h2 id="${t.slug}" class="ns:tw-text-2xl tw-text-xl">${t.heading}</h2>
  <ul class="tw-list-none tw-pl-0">
    ${t.data.map(t=>e`
    <li class="tw-py-1 ns:tw-text-xl tw-text-base">
      <a class="ns:tw-flex tw-items-center tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${t.url}">
        <time class="ns:tw-text-base tw-text-sm tw-text-gray tw-block tw-whitespace-nowrap tw-mr-4">${t.date}</time>
        <span class="ns:tw-py-0 tw-py-1 tw-leading-normal tw-block">${t.title}</span>
      </a>
    </li>`)}
  </ul>`)}
</div>`}export{t};
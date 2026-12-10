import{t as e}from"./http.DgCs5zAe.js";import{n as t}from"./html.UFuGl8rE.js";function n(e){return t`
<div class="entry">
  ${e.map(e=>t`
  <h2 id="${e.slug}" class="ns:tw-text-2xl tw-text-xl">${e.heading}</h2>
  <ul class="tw-list-none tw-pl-0">
    ${e.data.map(e=>t`
    <li class="tw-py-1 ns:tw-text-xl tw-text-base">
      <a class="ns:tw-flex tw-items-center tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.url}">
        <time class="ns:tw-text-base tw-text-sm tw-text-gray tw-block tw-whitespace-nowrap tw-mr-4">${e.desc}</time>
        <span class="ns:tw-py-0 tw-py-1 tw-leading-normal tw-block">${e.title}</span>
      </a>
    </li>`)}
  </ul>`)}
</div>`}var r={},i=[],a=[],o=window.location.hash.substring(1);!o||o.length===0||o.substr(0,2)===`20`?s().then(function(e){r=e;for(let t in e)e[t].types.forEach(function(e){i.indexOf(e)<0&&i.push(e)}),e[t].states.forEach(function(e){a.indexOf(e)<0&&a.push(e)});i.sort(),c()}):s().then(function(e){r=e;for(let t in e)e[t].types.forEach(function(e){i.indexOf(e)<0&&i.push(e)}),e[t].states.forEach(function(e){a.indexOf(e)<0&&a.push(e)});i.sort(),c(`categories`)});async function s(){return await e(`/assets/json/get-involved.json`)}function c(e=`state`){var t=document.getElementById(`resources`),s={};s[0]=[];var c=0;if(t.innerHTML=``,e===`state`){for(let e=0;e<a.length;e++){c=s[0].push({heading:a[e],slug:a[e].replace(` `,`-`),data:[]});for(let t=0;t<r.length;t++)if(r[t].states.indexOf(a[e])>-1){let e={title:r[t].name,url:r[t].url};s[0][c-1].data.push(e)}}t.innerHTML=n(s[0])}else if(e===`categories`){for(let e=0;e<i.length;e++){c=s[0].push({heading:i[e],slug:i[e].replace(` `,`-`),data:[]});for(let t=0;t<r.length;t++){let n=r[t].types;if(new Date(r[t].state),n.indexOf(i[e])>-1){let e={title:r[t].name,url:r[t].url};s[0][c-1].data.push(e)}}}t.innerHTML=n(s[0]),o&&document.getElementById(o).scrollIntoView()}}var l=document.getElementById(`resource-nav`).getElementsByClassName(`nav-item`);for(let e=0;e<l.length;e++)l[e].onclick=function(){c(l[e].getAttribute(`data-name`))};
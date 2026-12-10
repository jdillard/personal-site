import{t as e}from"./http.DgCs5zAe.js";import{n as t,r as n,t as r}from"./html.UFuGl8rE.js";import{r as i,t as a}from"./time._YCl5eiV.js";var o=`tw-shadow-[4px_4px_8px_0_rgba(0,0,0,0.2)]`;function s(e){return t`
<div class="entry tw-mt-8">
  ${e.map(e=>t`
  <div class="tw-mb-4 ${o} ns:tw-mx-2 tw-mx-0 tw-p-4 tw-border tw-border-l-4 tw-border-solid tw-bg-white tw-border-light-gray hover:tw-border-l-light-red tw-rounded-lg">
    <a class="ns:tw-text-xl tw-text-lg tw-font-bold ns:tw-flex tw-items-center tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.url}">
      <span class="ns:tw-py-0 tw-py-1 tw-leading-normal tw-block">${e.title}</span>
    </a>
    <footer class="tw-text-gray tw-text-sm tw-font-normal">
      ${e.categories.map((e,n)=>t`${n>0&&` / `}<a class="tw-text-sm tw-no-underline fancy-link tw-relative tw-text-gray hover:tw-text-light-red focus-visible:tw-text-light-red" href="/blog/archive.html#${e}">${e}</a>`)}
    </footer>
  </div>`)}
</div>
<div class="tw-py-5 tw-px-3 tw-text-center tw-border tw-border-light-gray tw-text-black/70 tw-bg-near-white ${o} tw-mt-6 tw-mb-3">
  <a href="/blog" class="tw-font-bold tw-text-mid-gray">Read More Articles</a>
</div>`}var c=`/assets/json/articles.json`,l=5,u=40;function d(e){let t=document.getElementById(`latest-articles`),n=[...e.data].sort((e,t)=>new Date(t.date_published)-new Date(e.date_published));n.forEach(e=>{e.summary=e.summary.split(` `).slice(0,u).join(` `)}),t.innerHTML=s(n.slice(0,l))}function f(){e(c).then(e=>d(e)).catch(e=>console.log(e))}var p=`tw-shadow-[4px_4px_8px_0_rgba(0,0,0,0.2)]`;function m(e){return t`
<div class="tw-grid tw-grid-cols-3 tw-gap-y-6 tw-justify-items-center tw-mt-8">
  ${e.map(e=>t`
  <a href="${e.url}" class="tw-relative tw-inline-block tw-overflow-hidden tw-rounded-lg ${p} tw-group">
    <img src="${e.image}" class="tw-block tw-p-1 tw-border tw-border-solid tw-border-black/10 tw-transition-all tw-duration-300 group-hover:tw-brightness-50" alt="${e.title}" loading="lazy">
    <div class="tw-absolute tw-inset-0 tw-flex tw-items-center tw-justify-center tw-p-2 tw-opacity-0 group-hover:tw-opacity-100 tw-transition-opacity tw-duration-300">
      <span class="tw-text-white tw-text-center tw-font-bold tw-leading-tight tw-px-2">${e.title}</span>
    </div>
  </a>`)}
</div>
<div class="tw-py-5 tw-px-3 tw-text-center tw-border tw-border-light-gray tw-text-black/70 tw-bg-near-white ${p} tw-mt-6 tw-mb-3 ns:tw-mx-2 tw-mx-0">
  <a href="/trips" class="tw-font-bold tw-text-mid-gray">Read More Trip Reports</a>
</div>`}var h=`/assets/json/trips.json`,g=9;function _(e){let t=document.getElementById(`latest-trips`);t.innerHTML=m([...e.data].sort((e,t)=>new Date(t.date_published)-new Date(e.date_published)).slice(0,g))}function v(){e(h).then(e=>_(e)).catch(e=>console.log(e))}function y(e,t,n=`tw-text-light-red`){for(let r of e){let e=r.getAttribute(`data-name`);r.classList.toggle(n,e===t)}}function b(e,t){for(let n of e)n.onclick=()=>t(n.getAttribute(`data-name`))}function x(e){return e.length?t`
<div class="entry">
  ${e.map(e=>t`
  <div class="tw-my-8 tw-shadow-5 ns:tw-mx-2 tw-mx-0 tw-p-4 tw-border tw-border-solid tw-bg-white tw-border-light-gray tw-rounded-lg">
    <h4 class="tw-mt-1 tw-mb-1">
      <time class="tw-text-sm tw-block tw-mr-4">${e.date}</time>
    </h4>
    ${e.data.map(e=>t`
    <a class="ns:tw-flex tw-items-center tw-no-underline tw-text-sm tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.link}">
      <span class="ns:tw-py-0 tw-ml-4 tw-py-1 tw-leading-normal rslide tw-block">
        ${n(e.action)} <strong>${e.repo.name}</strong>
      </span>
    </a>`)}
  </div>`)}
</div>`:t`
<div class="entry">
  <div class="tw-m-2 tw-p-4 ns:tw-text-xl tw-text-base tw-border tw-border-solid tw-border-light-gray">
    <span class="ns:tw-py-0 tw-py-1 tw-font-bold tw-leading-normal">No recent activity.</span>
  </div>
</div>`}function S(e){return e.length?t`${e.map(e=>t`
<div class="tw-my-8 tw-shadow-5 tw-bg-white ns:tw-mx-2 tw-mx-0 tw-p-4 tw-text-xs tw-border tw-border-solid tw-border-light-gray" style="transform: translateZ(0);">
  <a class="tw-no-underline fancy-link tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.url}">
    <span class="ns:tw-py-0 tw-py-1 tw-font-bold ns:tw-text-xl tw-text-base tw-leading-normal">${e.name}</span>
  </a>
  <p class="tw-leading-normal tw-mt-2 tw-mb-4 tw-text-mid-gray">${e.desc}</p>
  <span class="tw-text-gray">
    <svg aria-label="stargazers" class="tw-align-middle tw-ml-2" height="16" role="img" viewBox="0 0 14 16" width="14">
      <path fill-rule="evenodd" d="M14 6l-4.9-.64L7 1 4.9 5.36 0 6l3.6 3.26L2.67 14 7 11.67 11.33 14l-.93-4.74z"></path>
    </svg>
    ${e.stargazers}
    <svg aria-hidden="true" class="tw-align-middle tw-ml-2 tw-mr-1" height="16" viewBox="0 0 14 16" width="14">
      <path fill-rule="evenodd" d="M7 2.3c3.14 0 5.7 2.56 5.7 5.7s-2.56 5.7-5.7 5.7A5.71 5.71 0 0 1 1.3 8c0-3.14 2.56-5.7 5.7-5.7zM7 1C3.14 1 0 4.14 0 8s3.14 7 7 7 7-3.14 7-7-3.14-7-7-7zm1 3H6v5h2V4zm0 6H6v2h2v-2z"></path>
    </svg>
    ${e.contributors}
    <span class="tw-float-right"><strong>Last Change:</strong> ${e.last_push}</span>
  </span>
</div>`)}`:t`
<div class="tw-m-2 tw-p-4 ns:tw-text-xl tw-text-base tw-border tw-border-solid tw-border-light-gray">
  <span class="ns:tw-py-0 tw-py-1 tw-font-bold tw-leading-normal">There was an error.</span>
</div>`}var C=`https://api.github.com/users/jdillard/events`,w=`https://api.github.com/users/jdillard/repos`,T=`/assets/json/activity.json`,E=`/assets/json/projects.json`;function D(e,t){switch(e){case`WatchEvent`:return t+` watching`;case`PushEvent`:return t>1?`Made `+t+` commits on`:`Made a commit on`;case`IssueCommentEvent`:return t+` on`;case`ForkEvent`:return`Made a `+t+` of`;case`PullRequestEvent`:case`PullRequestReviewEvent`:case`IssuesEvent`:case`DiscussionEvent`:case`DiscussionCommentEvent`:return t+` on`;case`CreateEvent`:return`Created `+t+` on`;case`PullRequestReviewCommentEvent`:return t>1?`Left `+t+` pull request reviews on`:`Left a pull request review on`;case`DeleteEvent`:return`Deleted a `+t+` on`;case`CommitCommentEvent`:return`Made a `+t+` on a commit in`;case`MemberEvent`:return t+` a collaborator to`;case`ReleaseEvent`:return`Released `+t+` for`}}function O(e=[]){let t=document.getElementById(`github`);t.innerHTML=S(e.sort((e,t)=>t.stargazers_count-e.stargazers_count).filter(e=>!e.fork).map(e=>{let t=i(new Date(e.pushed_at))+` ago`;return{name:e.name,full_name:e.full_name,url:e.html_url,desc:e.description,stargazers:e.stargazers_count,contributors:e.open_issues_count,last_push:t}}))}function k(e=[]){let t=document.getElementById(`github`),n=``;e=e.filter(e=>e.type!==`PullRequestEvent`||e.payload?.action!==`labeled`&&e.payload?.action!==`unlabeled`);let i=e.reduce((e,t,i)=>{switch(t.created_at=a(t.created_at),t.type){case`WatchEvent`:t.words=t.payload.action.charAt(0).toUpperCase()+t.payload.action.slice(1),t.link=`https://github.com/`+t.repo.name;break;case`PushEvent`:t.words=t.payload.commits?.length||0,t.link=`https://github.com/`+t.repo.name+`/commits?author=`+t.actor.display_login;break;case`IssueCommentEvent`:t.link=t.payload.comment.html_url;let e=t.link.includes(`pull`)?`pull request`:`issue`;t.words=t.payload.action.charAt(0).toUpperCase()+t.payload.action.slice(1)+` a comment on <strong>`+e+` #`+t.payload.issue.number+`</strong>`;break;case`ForkEvent`:t.words=`clone`,t.link=`https://github.com/`+t.repo.name;break;case`PullRequestEvent`:t.words=t.payload.action.charAt(0).toUpperCase()+t.payload.action.slice(1)+` <strong>pull request #`+t.payload.pull_request.number+`</strong>`,t.link=`https://github.com/`+t.repo.name+`/pull/`+t.payload.pull_request.number;break;case`PullRequestReviewEvent`:{let e=t.payload.review?.state,n;n=e===`approved`?`Approved`:e===`changes_requested`?`Requested changes to`:`Reviewed`,t.words=n+` <strong>pull request #`+t.payload.pull_request.number+`</strong>`,t.link=t.payload.review?.html_url||`https://github.com/`+t.repo.name+`/pull/`+t.payload.pull_request.number;break}case`IssuesEvent`:t.words=t.payload.action.charAt(0).toUpperCase()+t.payload.action.slice(1)+` <strong>issue #`+t.payload.issue.number+`</strong>`,t.link=t.payload.issue.html_url;break;case`DiscussionEvent`:t.words=t.payload.action.charAt(0).toUpperCase()+t.payload.action.slice(1)+` <strong>discussion #`+t.payload.discussion.number+`</strong>`,t.link=t.payload.discussion.html_url;break;case`DiscussionCommentEvent`:t.words=t.payload.action.charAt(0).toUpperCase()+t.payload.action.slice(1)+` a comment on <strong>discussion #`+t.payload.discussion.number+`</strong>`,t.link=t.payload.comment?.html_url||t.payload.discussion.html_url;break;case`CreateEvent`:t.payload.ref_type===`repository`?(t.words=`a <strong>`+r(t.payload.ref_type)+`</strong>`,t.link=`https://github.com/`+t.repo.name):(t.words=`<strong>`+r(t.payload.ref_type+` `+t.payload.ref)+`</strong>`,t.link=`https://github.com/`+t.repo.name);break;case`PullRequestReviewCommentEvent`:t.words=1,t.link=`https://github.com/`+t.repo.name+`/pulls`;break;case`DeleteEvent`:t.words=t.payload.ref_type,t.link=`https://github.com/`+t.repo.name;break;case`CommitCommentEvent`:t.words=`comment`,t.link=`https://github.com/`+t.repo.name;break;case`MemberEvent`:t.words=t.payload.action.charAt(0).toUpperCase()+t.payload.action.slice(1),t.link=`https://github.com/`+t.repo.name;break;case`ReleaseEvent`:t.words=`<strong>`+r(t.payload.release?.name||`a release`)+`</strong>`,t.link=t.payload.release?.html_url||`https://github.com/`+t.repo.name}if(t.created_at!=n){let n=[];n.push(t),e.push({date:t.created_at,data:n})}else e[e.length-1].data.push(t);return n=t.created_at,e},[]);for(let e in i){let t=1;i[e].data.length>1?i[e].data=i[e].data.reduce((e,n,r)=>(r===1&&(e.type===`PushEvent`&&(t=e.words),e.type===`PullRequestReviewCommentEvent`&&(t=e.words),e.action=D(e.type,e.words),e=[e]),e[e.length-1].type===n.type&&e[e.length-1].repo.name===n.repo.name&&n.type===`PushEvent`||e[e.length-1].type===n.type&&e[e.length-1].repo.name===n.repo.name&&n.type===`PullRequestReviewCommentEvent`?(t+=n.words,e[e.length-1].action=D(n.type,t),e):(t=1,n.action=D(n.type,n.words),e.push(n),e))):i[e].data[0].action=D(i[e].data[0].type,i[e].data[0].words)}t.innerHTML=x(i)}function A(t,n,r){e(t).then(e=>r(e)).catch(t=>{console.log(t),e(n).then(e=>r(e)).catch(e=>{r(),console.log(e)})})}function j(e,t){switch(y(e,t),t){case`activity`:A(C,T,k);break;case`projects`:A(w,E,O)}}function M(){let e=document.getElementById(`github-nav`).getElementsByClassName(`nav-item`);j(e,`activity`),b(e,t=>j(e,t))}f(),v(),M();
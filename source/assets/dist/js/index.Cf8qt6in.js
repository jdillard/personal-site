import{t as e}from"./http.elHbhZdj.js";import{t}from"./dom.sWEB-hsW.js";import{n,r,t as i}from"./html.bVVZ3e1q.js";import{r as a,t as o}from"./time.Bwl-LLgf.js";var s=`tw-shadow-[4px_4px_8px_0_rgba(0,0,0,0.2)]`;function c(e){return n`
<div class="entry tw-mt-8">
  ${e.map(e=>n`
  <div class="tw-mb-4 ${s} ns:tw-mx-2 tw-mx-0 tw-p-4 tw-border tw-border-l-4 tw-border-solid tw-bg-white tw-border-light-gray hover:tw-border-l-light-red tw-rounded-lg">
    <a class="ns:tw-text-xl tw-text-lg tw-font-bold ns:tw-flex tw-items-center tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.url}">
      <span class="ns:tw-py-0 tw-py-1 tw-leading-normal tw-block">${e.title}</span>
    </a>
    <footer class="tw-text-gray tw-text-sm tw-font-normal">
      ${e.categories.map((e,t)=>n`${t>0&&` / `}<a class="tw-text-sm tw-no-underline fancy-link tw-relative tw-text-gray hover:tw-text-light-red focus-visible:tw-text-light-red" href="/blog/archive.html#${e}">${e}</a>`)}
    </footer>
  </div>`)}
</div>
<div class="tw-py-5 tw-px-3 tw-text-center tw-border tw-border-light-gray tw-text-black/70 tw-bg-near-white ${s} tw-mt-6 tw-mb-3">
  <a href="/blog" class="tw-font-bold tw-text-mid-gray">Read More Articles</a>
</div>`}var l=`/assets/json/articles.json`,u=5,d=40;function f(e){let n=t(`latest-articles`),r=[...e.data].sort((e,t)=>new Date(t.date_published).getTime()-new Date(e.date_published).getTime());r.forEach(e=>{e.summary=e.summary.split(` `).slice(0,d).join(` `)}),n.innerHTML=String(c(r.slice(0,u)))}function p(){e(l).then(e=>f(e)).catch(e=>console.log(e))}var m=`tw-shadow-[4px_4px_8px_0_rgba(0,0,0,0.2)]`;function h(e){return n`
<div class="tw-grid tw-grid-cols-3 tw-gap-y-6 tw-justify-items-center tw-mt-8">
  ${e.map(e=>n`
  <a href="${e.url}" class="tw-relative tw-inline-block tw-overflow-hidden tw-rounded-lg ${m} tw-group">
    <img src="${e.image}" class="tw-block tw-p-1 tw-border tw-border-solid tw-border-black/10 tw-transition-all tw-duration-300 group-hover:tw-brightness-50" alt="${e.title}" loading="lazy">
    <div class="tw-absolute tw-inset-0 tw-flex tw-items-center tw-justify-center tw-p-2 tw-opacity-0 group-hover:tw-opacity-100 tw-transition-opacity tw-duration-300">
      <span class="tw-text-white tw-text-center tw-font-bold tw-leading-tight tw-px-2">${e.title}</span>
    </div>
  </a>`)}
</div>
<div class="tw-py-5 tw-px-3 tw-text-center tw-border tw-border-light-gray tw-text-black/70 tw-bg-near-white ${m} tw-mt-6 tw-mb-3 ns:tw-mx-2 tw-mx-0">
  <a href="/trips" class="tw-font-bold tw-text-mid-gray">Read More Trip Reports</a>
</div>`}var g=`/assets/json/trips.json`,_=9;function v(e){let n=t(`latest-trips`),r=[...e.data].sort((e,t)=>new Date(t.date_published).getTime()-new Date(e.date_published).getTime());n.innerHTML=String(h(r.slice(0,_)))}function y(){e(g).then(e=>v(e)).catch(e=>console.log(e))}function b(e,t,n=`tw-text-light-red`){for(let r of e){let e=r.getAttribute(`data-name`);r.classList.toggle(n,e===t)}}function x(e,t){for(let n of e)n.onclick=()=>t(n.getAttribute(`data-name`))}function S(e){return e.length?n`
<div class="entry">
  ${e.map(e=>n`
  <div class="tw-my-8 tw-shadow-5 ns:tw-mx-2 tw-mx-0 tw-p-4 tw-border tw-border-solid tw-bg-white tw-border-light-gray tw-rounded-lg">
    <h4 class="tw-mt-1 tw-mb-1">
      <time class="tw-text-sm tw-block tw-mr-4">${e.date}</time>
    </h4>
    ${e.data.map(e=>n`
    <a class="ns:tw-flex tw-items-center tw-no-underline tw-text-sm tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${e.link}">
      <span class="ns:tw-py-0 tw-ml-4 tw-py-1 tw-leading-normal rslide tw-block">
        ${r(e.action)} <strong>${e.repo.name}</strong>
      </span>
    </a>`)}
  </div>`)}
</div>`:n`
<div class="entry">
  <div class="tw-m-2 tw-p-4 ns:tw-text-xl tw-text-base tw-border tw-border-solid tw-border-light-gray">
    <span class="ns:tw-py-0 tw-py-1 tw-font-bold tw-leading-normal">No recent activity.</span>
  </div>
</div>`}function C(e){return e.length?n`${e.map(e=>n`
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
</div>`)}`:n`
<div class="tw-m-2 tw-p-4 ns:tw-text-xl tw-text-base tw-border tw-border-solid tw-border-light-gray">
  <span class="ns:tw-py-0 tw-py-1 tw-font-bold tw-leading-normal">There was an error.</span>
</div>`}var w=`https://api.github.com/users/jdillard/events`,T=`https://api.github.com/users/jdillard/repos`,E=`/assets/json/activity.json`,D=`/assets/json/projects.json`,O=(e=``)=>e.charAt(0).toUpperCase()+e.slice(1),k=new Set([`PushEvent`,`PullRequestReviewCommentEvent`]);function A(e,t){switch(e){case`WatchEvent`:return t+` watching`;case`PushEvent`:return Number(t)>1?`Made `+t+` commits on`:`Made a commit on`;case`IssueCommentEvent`:case`PullRequestEvent`:case`PullRequestReviewEvent`:case`IssuesEvent`:case`DiscussionEvent`:case`DiscussionCommentEvent`:return t+` on`;case`ForkEvent`:return`Made a `+t+` of`;case`CreateEvent`:return`Created `+t+` on`;case`PullRequestReviewCommentEvent`:return Number(t)>1?`Left `+t+` pull request reviews on`:`Left a pull request review on`;case`DeleteEvent`:return`Deleted a `+t+` on`;case`CommitCommentEvent`:return`Made a `+t+` on a commit in`;case`MemberEvent`:return t+` a collaborator to`;case`ReleaseEvent`:return`Released `+t+` for`;default:return``}}function j(e){let t=e.payload,n=`https://github.com/`+e.repo.name;switch(e.type){case`WatchEvent`:case`MemberEvent`:return{words:O(t.action),link:n};case`PushEvent`:return{words:t.commits?.length||0,link:n+`/commits?author=`+e.actor.display_login};case`IssueCommentEvent`:{let e=t.comment.html_url,n=e.includes(`pull`)?`pull request`:`issue`;return{words:O(t.action)+` a comment on <strong>`+n+` #`+t.issue.number+`</strong>`,link:e}}case`ForkEvent`:return{words:`clone`,link:n};case`PullRequestEvent`:return{words:O(t.action)+` <strong>pull request #`+t.pull_request.number+`</strong>`,link:n+`/pull/`+t.pull_request.number};case`PullRequestReviewEvent`:{let e=t.review?.state;return{words:(e===`approved`?`Approved`:e===`changes_requested`?`Requested changes to`:`Reviewed`)+` <strong>pull request #`+t.pull_request.number+`</strong>`,link:t.review?.html_url||n+`/pull/`+t.pull_request.number}}case`IssuesEvent`:return{words:O(t.action)+` <strong>issue #`+t.issue.number+`</strong>`,link:t.issue.html_url};case`DiscussionEvent`:return{words:O(t.action)+` <strong>discussion #`+t.discussion.number+`</strong>`,link:t.discussion.html_url};case`DiscussionCommentEvent`:return{words:O(t.action)+` a comment on <strong>discussion #`+t.discussion.number+`</strong>`,link:t.comment?.html_url||t.discussion.html_url};case`CreateEvent`:return{words:t.ref_type===`repository`?`a <strong>`+i(t.ref_type)+`</strong>`:`<strong>`+i(t.ref_type+` `+t.ref)+`</strong>`,link:n};case`PullRequestReviewCommentEvent`:return{words:1,link:n+`/pulls`};case`DeleteEvent`:return{words:t.ref_type??``,link:n};case`CommitCommentEvent`:return{words:`comment`,link:n};case`ReleaseEvent`:return{words:`<strong>`+i(t.release?.name||`a release`)+`</strong>`,link:t.release?.html_url||n};default:return{words:``,link:``}}}function M(e=[]){let n=e.sort((e,t)=>t.stargazers_count-e.stargazers_count).filter(e=>!e.fork).map(e=>({name:e.name,url:e.html_url,desc:e.description,stargazers:e.stargazers_count,contributors:e.open_issues_count,last_push:a(new Date(e.pushed_at))+` ago`}));t(`github`).innerHTML=String(C(n))}function N(e=[]){let n=[];for(let t of e){if(t.type===`PullRequestEvent`&&(t.payload?.action===`labeled`||t.payload?.action===`unlabeled`))continue;let e=o(t.created_at);n[n.length-1]?.date!==e&&n.push({date:e,data:[]});let r=n[n.length-1].data,{words:i,link:a}=j(t),s=r[r.length-1];s&&k.has(t.type)&&s.type===t.type&&s.repo.name===t.repo.name?(s.words=Number(s.words)+Number(i),s.action=A(t.type,s.words)):r.push({type:t.type,repo:t.repo,link:a,words:i,action:A(t.type,i)})}t(`github`).innerHTML=String(S(n))}function P(t,n,r){e(t).then(e=>r(e)).catch(t=>{console.log(t),e(n).then(e=>r(e)).catch(e=>{r(),console.log(e)})})}function F(e,t){switch(b(e,t),t){case`activity`:P(w,E,N);break;case`projects`:P(T,D,M)}}function I(){let e=t(`github-nav`).getElementsByClassName(`nav-item`);F(e,`activity`),x(e,t=>F(e,t))}p(),y(),I();
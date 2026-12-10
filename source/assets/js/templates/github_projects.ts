import { html } from '../modules/utils/html.ts';

export interface ProjectCard {
  url: string;
  name: string;
  desc: string | null;
  stargazers: number;
  contributors: number;
  /** e.g. "3 days ago" */
  last_push: string;
}

/**
 * Home page GitHub projects list.
 */
export default function githubProjects(projects: readonly ProjectCard[]) {
  if (!projects.length) {
    return html`
<div class="tw-m-2 tw-p-4 ns:tw-text-xl tw-text-base tw-border tw-border-solid tw-border-light-gray">
  <span class="ns:tw-py-0 tw-py-1 tw-font-bold tw-leading-normal">There was an error.</span>
</div>`;
  }

  return html`${projects.map(project => html`
<div class="tw-my-8 tw-shadow-5 tw-bg-white ns:tw-mx-2 tw-mx-0 tw-p-4 tw-text-xs tw-border tw-border-solid tw-border-light-gray" style="transform: translateZ(0);">
  <a class="tw-no-underline fancy-link tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${project.url}">
    <span class="ns:tw-py-0 tw-py-1 tw-font-bold ns:tw-text-xl tw-text-base tw-leading-normal">${project.name}</span>
  </a>
  <p class="tw-leading-normal tw-mt-2 tw-mb-4 tw-text-mid-gray">${project.desc}</p>
  <span class="tw-text-gray">
    <svg aria-label="stargazers" class="tw-align-middle tw-ml-2" height="16" role="img" viewBox="0 0 14 16" width="14">
      <path fill-rule="evenodd" d="M14 6l-4.9-.64L7 1 4.9 5.36 0 6l3.6 3.26L2.67 14 7 11.67 11.33 14l-.93-4.74z"></path>
    </svg>
    ${project.stargazers}
    <svg aria-hidden="true" class="tw-align-middle tw-ml-2 tw-mr-1" height="16" viewBox="0 0 14 16" width="14">
      <path fill-rule="evenodd" d="M7 2.3c3.14 0 5.7 2.56 5.7 5.7s-2.56 5.7-5.7 5.7A5.71 5.71 0 0 1 1.3 8c0-3.14 2.56-5.7 5.7-5.7zM7 1C3.14 1 0 4.14 0 8s3.14 7 7 7 7-3.14 7-7-3.14-7-7-7zm1 3H6v5h2V4zm0 6H6v2h2v-2z"></path>
    </svg>
    ${project.contributors}
    <span class="tw-float-right"><strong>Last Change:</strong> ${project.last_push}</span>
  </span>
</div>`)}`;
}

/**
 * GitHub section module
 */
import { getJSON } from './utils/http.ts';
import { byId } from './utils/dom.ts';
import { toggleActiveNav, setupNavListeners } from './utils/nav.ts';
import { formatShortDate, timeSince } from './utils/time.ts';
import { escapeHtml } from './utils/html.ts';
import templateActivity, { type ActivityDay } from '../templates/github_activity.ts';
import templateProjects, { type ProjectCard } from '../templates/github_projects.ts';

const GITHUB_EVENTS_URL = 'https://api.github.com/users/jdillard/events';
const GITHUB_REPOS_URL = 'https://api.github.com/users/jdillard/repos';
const LOCAL_ACTIVITY_URL = '/assets/json/activity.json';
const LOCAL_PROJECTS_URL = '/assets/json/projects.json';

/** The fields used from GitHub's public events API (or the local activity.json fallback). */
interface GitHubEvent {
  type: string;
  created_at: string;
  repo: { name: string };
  actor: { display_login: string };
  payload: {
    action?: string;
    commits?: unknown[];
    comment?: { html_url: string };
    issue?: { number: number; html_url: string };
    pull_request?: { number: number };
    review?: { state?: string; html_url?: string };
    discussion?: { number: number; html_url: string };
    ref_type?: string;
    ref?: string | null;
    release?: { name?: string | null; html_url?: string };
  };
}

/** The fields used from GitHub's repos API (or projects.json). */
interface GitHubRepo {
  name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  open_issues_count: number;
  fork: boolean;
  pushed_at: string;
}

/** An event ready to show: `words` fills in summarizeAction's sentence; for pushes it's the commit count. */
interface ActivityItem {
  type: string;
  repo: { name: string };
  link: string;
  words: string | number;
  action: string;
}

const capitalize = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

/** Event types whose consecutive events on the same repo collapse into one line with a count. */
const COUNTED = new Set(["PushEvent", "PullRequestReviewCommentEvent"]);

/**
 * Convert GitHub event type to human-readable action
 */
function summarizeAction(type: string, words: string | number): string {
  switch (type) {
    case "WatchEvent":
      return words + " watching";
    case "PushEvent":
      return (Number(words) > 1) ? "Made " + words + " commits on" : "Made a commit on";
    case "IssueCommentEvent":
    case "PullRequestEvent":
    case "PullRequestReviewEvent":
    case "IssuesEvent":
    case "DiscussionEvent":
    case "DiscussionCommentEvent":
      return words + " on";
    case "ForkEvent":
      return "Made a " + words + " of";
    case "CreateEvent":
      return "Created " + words + " on";
    case "PullRequestReviewCommentEvent":
      return (Number(words) > 1) ? "Left " + words + " pull request reviews on" : "Left a pull request review on";
    case "DeleteEvent":
      return "Deleted a " + words + " on";
    case "CommitCommentEvent":
      return "Made a " + words + " on a commit in";
    case "MemberEvent":
      return words + " a collaborator to";
    case "ReleaseEvent":
      return "Released " + words + " for";
    default:
      return "";
  }
}

/** The words (markup; anything from outside escaped) and link for one event. */
function describe(e: GitHubEvent): { words: string | number; link: string } {
  const p = e.payload;
  const repoUrl = "https://github.com/" + e.repo.name;
  switch (e.type) {
    case "WatchEvent":
    case "MemberEvent":
      return { words: capitalize(p.action), link: repoUrl };
    case "PushEvent":
      return { words: p.commits?.length || 0, link: repoUrl + "/commits?author=" + e.actor.display_login };
    case "IssueCommentEvent": {
      const link = p.comment!.html_url;
      const issueType = link.includes("pull") ? "pull request" : "issue";
      return { words: capitalize(p.action) + " a comment on <strong>" + issueType + " #" + p.issue!.number + "</strong>", link };
    }
    case "ForkEvent":
      return { words: "clone", link: repoUrl };
    case "PullRequestEvent":
      return { words: capitalize(p.action) + " <strong>pull request #" + p.pull_request!.number + "</strong>", link: repoUrl + "/pull/" + p.pull_request!.number };
    case "PullRequestReviewEvent": {
      const state = p.review?.state;
      const verb = state === "approved" ? "Approved" : state === "changes_requested" ? "Requested changes to" : "Reviewed";
      return {
        words: verb + " <strong>pull request #" + p.pull_request!.number + "</strong>",
        link: p.review?.html_url || (repoUrl + "/pull/" + p.pull_request!.number),
      };
    }
    case "IssuesEvent":
      return { words: capitalize(p.action) + " <strong>issue #" + p.issue!.number + "</strong>", link: p.issue!.html_url };
    case "DiscussionEvent":
      return { words: capitalize(p.action) + " <strong>discussion #" + p.discussion!.number + "</strong>", link: p.discussion!.html_url };
    case "DiscussionCommentEvent":
      return { words: capitalize(p.action) + " a comment on <strong>discussion #" + p.discussion!.number + "</strong>", link: p.comment?.html_url || p.discussion!.html_url };
    case "CreateEvent":
      return {
        words: p.ref_type === "repository"
          ? 'a <strong>' + escapeHtml(p.ref_type) + '</strong>'
          : '<strong>' + escapeHtml(p.ref_type + ' ' + p.ref) + '</strong>',
        link: repoUrl,
      };
    case "PullRequestReviewCommentEvent":
      return { words: 1, link: repoUrl + "/pulls" };
    case "DeleteEvent":
      return { words: p.ref_type ?? '', link: repoUrl };
    case "CommitCommentEvent":
      return { words: "comment", link: repoUrl };
    case "ReleaseEvent":
      return { words: '<strong>' + escapeHtml(p.release?.name || 'a release') + '</strong>', link: p.release?.html_url || repoUrl };
    default:
      return { words: '', link: '' };
  }
}

/**
 * Display GitHub projects
 */
function displayProjects(projects: GitHubRepo[] = []): void {
  const projectsList: ProjectCard[] = projects
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .filter(project => !project.fork)
    .map(repo => ({
      name: repo.name,
      url: repo.html_url,
      desc: repo.description,
      stargazers: repo.stargazers_count,
      contributors: repo.open_issues_count,
      last_push: timeSince(new Date(repo.pushed_at)) + " ago",
    }));

  byId("github").innerHTML = String(templateProjects(projectsList));
}

/**
 * Display GitHub activity, grouped by day. Within a day, consecutive pushes (or review comments)
 * to the same repo collapse into one line with a total count.
 */
function displayActivity(events: GitHubEvent[] = []): void {
  const days: (ActivityDay & { data: ActivityItem[] })[] = [];

  for (const e of events) {
    // events API gives PullRequestEvent label actions an unreliable
    // `created_at`, so they can't be shown accurately
    if (e.type === "PullRequestEvent" && (e.payload?.action === "labeled" || e.payload?.action === "unlabeled")) continue;

    const date = formatShortDate(e.created_at);
    if (days[days.length - 1]?.date !== date) days.push({ date, data: [] });
    const items = days[days.length - 1].data;

    const { words, link } = describe(e);
    const last = items[items.length - 1];
    if (last && COUNTED.has(e.type) && last.type === e.type && last.repo.name === e.repo.name) {
      last.words = Number(last.words) + Number(words);
      last.action = summarizeAction(e.type, last.words);
    } else {
      items.push({ type: e.type, repo: e.repo, link, words, action: summarizeAction(e.type, words) });
    }
  }

  byId("github").innerHTML = String(templateActivity(days));
}

/**
 * Fetch with fallback to local JSON on API failure
 */
function fetchWithFallback<T>(primaryUrl: string, fallbackUrl: string, displayFn: (data?: T) => void): void {
  getJSON<T>(primaryUrl)
    .then(data => displayFn(data))
    .catch(error => {
      console.log(error);
      // Fallback to local file on 403 (rate limit)
      getJSON<T>(fallbackUrl)
        .then(data => displayFn(data))
        .catch(fallbackError => {
          displayFn();
          console.log(fallbackError);
        });
    });
}

/**
 * Load GitHub data based on type
 */
function loadGithub(navItems: HTMLCollectionOf<Element>, type: string | null): void {
  toggleActiveNav(navItems, type);

  switch (type) {
    case "activity":
      fetchWithFallback(GITHUB_EVENTS_URL, LOCAL_ACTIVITY_URL, displayActivity);
      break;
    case "projects":
      fetchWithFallback(GITHUB_REPOS_URL, LOCAL_PROJECTS_URL, displayProjects);
      break;
  }
}

/**
 * Initialize the GitHub section
 */
export function init(): void {
  const navItems = byId('github-nav').getElementsByClassName('nav-item');

  loadGithub(navItems, 'activity');
  setupNavListeners(navItems as HTMLCollectionOf<HTMLElement>, type => loadGithub(navItems, type));
}

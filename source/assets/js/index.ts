/**
 * Homepage entry point
 * Initializes articles, trips, and GitHub sections
 */
import { init as initArticles } from './modules/articles.ts';
import { init as initTrips } from './modules/trips.ts';
import { init as initGithub } from './modules/github.ts';

initArticles();
initTrips();
initGithub();

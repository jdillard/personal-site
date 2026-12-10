import baffle from 'baffle';
import { byId } from './modules/utils/dom.ts';

/* header animation */
const SCRAMBLE = { characters: '░█▓ ▓▒░<>/', speed: 60 };
const TAGLINES = ['farmer of bits', 'web developer'];

/** Scramble the logo, then reveal `text`. */
function scrambleLogo(text: string): void {
  const b = baffle('#logo').start().set(SCRAMBLE).text(() => text);
  setTimeout(() => b.reveal(500), 500);
}

const logo = byId('logo');
window.onload = () => scrambleLogo("Jared Dillard");
logo.onmouseover = () => scrambleLogo(TAGLINES[Math.floor(Math.random() * TAGLINES.length)]);
logo.onmouseleave = () => scrambleLogo("Jared Dillard");

/* mobile menu */
const smNav = byId('sm-nav-container');

byId('openNav').addEventListener("click", () => {
  smNav.style.display = "block";
  smNav.classList.toggle("onscreen");
});

byId('closeNav').addEventListener("click", () => {
  smNav.style.display = "none";
  smNav.classList.toggle("onscreen");
});

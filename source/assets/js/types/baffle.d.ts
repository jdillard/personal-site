// baffle ships no types; this covers what commons.ts uses.
declare module 'baffle' {
  interface Baffle {
    start(): Baffle;
    set(options: { characters?: string; speed?: number }): Baffle;
    text(fn: (currentText: string) => string): Baffle;
    reveal(duration?: number, delay?: number): Baffle;
  }
  export default function baffle(selector: string | Element | NodeList): Baffle;
}

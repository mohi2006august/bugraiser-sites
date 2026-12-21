// Replays the recorded BugRaiser session in the Workflow terminal
// (src/components/Terminal.astro). The page is rendered with the whole session visible:
// that final frame is what shows without JavaScript and under reduced motion. Otherwise
// the session is hidden and plays once when the terminal scrolls into view.
const CHAR_MS = [38, 46, 54, 42, 62, 40, 50]; // per typed character, cycled
const FIRST_COMMAND_MS = 400;
const BEFORE_COMMAND_MS = 1100;
const BEFORE_ANSWER_MS = 600;
const AFTER_TYPING_MS = 350;
const LINE_MS = 24;

type State = "ready" | "playing" | "paused" | "done" | "static";

const root = document.querySelector<HTMLElement>("[data-terminal]");
if (root) setUp(root);

function setUp(root: HTMLElement) {
  const screen = root.querySelector<HTMLElement>(".screen")!;
  const lines = [...screen.querySelectorAll<HTMLElement>("[data-line]")];
  const typedSpans = [...screen.querySelectorAll<HTMLElement>("[data-type]")];
  const cursor = screen.querySelector<HTMLElement>(".cursor")!;
  const finalLine = lines[lines.length - 1];
  const toggle = root.querySelector<HTMLButtonElement>('[data-action="toggle"]')!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  let run = 0; // bumped to cancel the playback in progress
  let paused = false; // paused by the visitor
  let inView = false;
  let started = false;
  let stick = true; // follow new output unless the visitor scrolled up
  let wake: (() => void) | null = null;

  const setState = (state: State) => {
    root.dataset.state = state;
    toggle.textContent = state === "paused" ? "Play" : "Pause";
  };
  const blocked = () => paused || !inView || document.hidden;
  const resume = () => {
    if (blocked() || !wake) return;
    const release = wake;
    wake = null;
    release();
  };
  const cancel = () => {
    run++;
    const release = wake;
    wake = null;
    release?.();
  };
  const follow = () => {
    if (stick) screen.scrollTop = screen.scrollHeight;
  };

  async function wait(ms: number, id: number) {
    await new Promise((resolve) => setTimeout(resolve, ms));
    while (blocked() && id === run) await new Promise<void>((resolve) => (wake = resolve));
    if (id !== run) throw new Error("cancelled");
  }

  function hideAll() {
    for (const line of lines) line.hidden = true;
    for (const span of typedSpans) span.textContent = "";
  }

  function showAll() {
    cancel();
    started = true; // a skipped session never starts playing on its own afterwards
    for (const line of lines) line.hidden = false;
    for (const span of typedSpans) span.textContent = span.dataset.type ?? "";
    finalLine.append(cursor);
    delete root.dataset.typing;
  }

  async function play() {
    cancel();
    const id = run;
    started = true;
    paused = false;
    setState("playing");
    hideAll();
    screen.scrollTop = 0;
    stick = true;
    try {
      for (const line of lines) {
        const typed = line.querySelector<HTMLElement>("[data-type]");
        const isCommand = line.dataset.typed === "command";
        if (isCommand) await wait(line === lines[0] ? FIRST_COMMAND_MS : BEFORE_COMMAND_MS, id);
        else if (line === finalLine) await wait(BEFORE_COMMAND_MS, id);
        else await wait(LINE_MS, id);
        line.hidden = false;
        if (!typed) {
          if (line === finalLine) line.append(cursor);
          follow();
          continue;
        }
        typed.after(cursor);
        follow();
        if (!isCommand) await wait(BEFORE_ANSWER_MS, id);
        root.dataset.typing = "";
        const text = typed.dataset.type ?? "";
        for (let i = 1; i <= text.length; i++) {
          await wait(CHAR_MS[i % CHAR_MS.length], id);
          typed.textContent = text.slice(0, i);
        }
        delete root.dataset.typing;
        await wait(AFTER_TYPING_MS, id);
      }
      setState("done");
    } catch {
      // Cancelled by Replay or Skip to end.
    }
  }

  screen.addEventListener("scroll", () => {
    stick = screen.scrollHeight - screen.scrollTop - screen.clientHeight < 24;
  });
  toggle.addEventListener("click", () => {
    paused = !paused;
    setState(paused ? "paused" : "playing");
    resume();
  });
  root.querySelector('[data-action="replay"]')!.addEventListener("click", () => void play());
  root.querySelector('[data-action="skip"]')!.addEventListener("click", () => {
    showAll();
    setState("done");
  });

  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !started && !reduce.matches) void play();
      resume();
    },
    { threshold: 0.35 },
  ).observe(root);
  document.addEventListener("visibilitychange", resume);
  reduce.addEventListener("change", () => {
    if (reduce.matches) {
      showAll();
      setState("static");
    } else {
      setState("done");
    }
  });

  if (reduce.matches) {
    setState("static");
  } else {
    setState("ready");
    hideAll();
  }
}

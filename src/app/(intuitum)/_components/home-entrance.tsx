/** Build the opening logo sequence; PageFrame owns its timing and cleanup. */
export function animateHomeEntrance(shell: HTMLElement): Animation[] {
  const mark = shell.querySelector(".header-mark");
  const artwork = mark?.firstElementChild;
  if (!mark || !artwork) return [];

  const box = mark.getBoundingClientRect();
  const x = window.innerWidth / 2 - box.x - box.width / 2;
  const y = window.innerHeight / 2 - box.y - box.height / 2;
  const animations = [
    mark.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(2.8)` },
        { transform: "none" },
      ],
      {
        delay: 1330,
        duration: 800,
        easing: "cubic-bezier(.22,1,.36,1)",
        fill: "backwards",
      },
    ),
    artwork.animate(
      [
        { clipPath: "inset(46% 44%)", opacity: 0, offset: 0 },
        { clipPath: "inset(46% 44%)", opacity: 1, offset: 0.1 },
        { clipPath: "inset(48% 0%)", opacity: 1, offset: 0.28 },
        { clipPath: "inset(48% 0%)", opacity: 1, offset: 0.42 },
        { clipPath: "inset(0%)", opacity: 1, offset: 0.74 },
        { clipPath: "inset(0%)", opacity: 1, offset: 1 },
      ],
      { duration: 780, easing: "ease-out" },
    ),
  ];

  shell
    .querySelectorAll("header nav, .home-intro > *, .home-section > *, footer")
    .forEach((element, index) => {
      animations.push(
        element.animate(
          [
            { filter: "blur(10px)", transform: "translateY(20px)", opacity: 0 },
            { filter: "blur(0px)", transform: "none", opacity: 1 },
          ],
          {
            delay: 1850 + Math.max(0, index - 1) * 70,
            duration: 800,
            easing: "cubic-bezier(.25,.1,.25,1)",
            fill: "backwards",
          },
        ),
      );
    });

  animations.forEach((animation) => {
    animation.id = "home-intro";
  });
  return animations;
}

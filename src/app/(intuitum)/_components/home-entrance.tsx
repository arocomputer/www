/** Reveal homepage copy in place while leaving the logo visible and still. */
export function animateHomeEntrance(shell: HTMLElement): Animation[] {
  const animations: Animation[] = [];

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
            delay: Math.max(0, index - 1) * 70,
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

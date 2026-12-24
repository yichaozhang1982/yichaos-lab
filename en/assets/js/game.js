(function () {
  "use strict";

  const root = document.querySelector("[data-comic]");
  if (!root) return;

  const panels = [
    { src: "../assets/game/comic/story1.jpg", alt: "A plane in a thunderstorm, with lightning striking its wing.", caption: "A flight in the storm. Lightning strikes the wing, and there is only sea in the distance." },
    { src: "../assets/game/comic/story2.jpg", alt: "Alarms sound in the cockpit as the pilot struggles to control the plane.", caption: "Cockpit alarms sound. The pilot fights to pull the plane back above the sea." },
    { src: "../assets/game/comic/story3.jpg", alt: "The pilot looks out the window; a small island appears ahead.", caption: "“An island ahead!” A glimmer of hope appears." },
    { src: "../assets/game/comic/story4.jpg", alt: "The plane crashes on the coast, and the survivors are stranded on a desert island.", caption: "The plane crashes on the coast. The survivors live, but the island's resources are limited." },
    { src: "../assets/game/comic/story5.jpg", alt: "The survivors sit together and discover there is not enough food.", caption: "“We have no food left.” Resources become scarce, and cooperation and competition appear together." },
    { src: "../assets/game/comic/story6.jpg", alt: "One person invites another to go to the beach together.", caption: "“Will you come to the beach with me?”—“Sure!”" },
    { src: "../assets/game/comic/story7.jpg", alt: "Two people fish together by the sea.", caption: "Two people fish together. Cooperation gives each of them more." },
    { src: "../assets/game/comic/story8.jpg", alt: "A person places the fish they caught on a communal mat.", caption: "The fish are placed on a communal mat. Now, who decides how they are divided?" },
    { src: "../assets/game/comic/story9.jpg", alt: "Another person goes out to sea alone to fish.", caption: "Another person goes out to sea alone. Acting alone means keeping the payoff—and bearing all the risk." },
    { src: "../assets/game/comic/story10.jpg", alt: "A person begins to suspect that others have hidden fish.", caption: "He begins to suspect: who hid the fish? Who can be trusted?" },
    { src: "../assets/game/comic/story11.jpg", alt: "A new invitation appears again.", caption: "A new invitation appears. Will the last experience change this choice?" },
    { src: "../assets/game/comic/story12.jpg", alt: "Two people cooperate again, and more fish pile up by the shore.", caption: "Two people cooperate again. More fish pile up by the shore, and trust grows a little." },
    { src: "../assets/game/comic/story13.jpg", alt: "Days later, someone collapses from hunger.", caption: "Days later, someone collapses from hunger. The game will not wait for everyone to decide." },
    { src: "../assets/game/comic/story14.jpg", alt: "The survivors face a choice between food and betrayal.", caption: "Food, betrayal, and survival. In the final round, the choice weighs more heavily than ever." },
    { src: "../assets/game/comic/story15.jpg", alt: "A man and a woman hesitate, wondering whether they can trust each other.", caption: "“Should I go fishing with her?” “Can I trust her?”" }
  ];

  const frame = root.querySelector("[data-comic-frame]");
  const image = root.querySelector("[data-comic-image]");
  const caption = root.querySelector("[data-comic-caption]");
  const counter = root.querySelector("[data-comic-counter]");
  const progress = root.querySelector("[data-comic-progress]");
  const dotsBox = root.querySelector("[data-comic-dots]");
  const prev = root.querySelector("[data-comic-prev]");
  const next = root.querySelector("[data-comic-next]");
  let index = 0;

  if (!frame || !image || !caption) return;

  const dots = panels.map((panel, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "comic-dot";
    dot.setAttribute("aria-label", `View comic panel ${i + 1}`);
    dot.addEventListener("click", () => show(i));
    if (dotsBox) dotsBox.appendChild(dot);
    return dot;
  });

  function show(nextIndex) {
    index = (nextIndex + panels.length) % panels.length;
    const panel = panels[index];

    image.style.opacity = "0";
    image.onload = () => {
      image.style.opacity = "1";
    };
    image.src = panel.src;
    image.alt = panel.alt;
    image.width = 1024;
    image.height = 723;

    caption.textContent = panel.caption;
    counter.textContent = `${String(index + 1).padStart(2, "0")} / ${panels.length}`;
    progress.style.width = `${((index + 1) / panels.length) * 100}%`;
    frame.setAttribute("data-full", panel.src);
    frame.setAttribute("data-caption", `War of Strategies 2.0 prologue · Panel ${index + 1}: ${panel.caption}`);
    frame.setAttribute("aria-label", `Enlarge comic panel ${index + 1}`);

    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === index);
      dot.setAttribute("aria-current", i === index ? "true" : "false");
    });

    // Gently preload the neighbouring panels.
    [index + 1, index - 1].forEach((neighbour) => {
      const target = panels[(neighbour + panels.length) % panels.length];
      if (!target) return;
      const preload = new Image();
      preload.src = target.src;
    });
  }

  prev.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));

  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      show(index + 1);
    }
  });

  let startX = null;
  root.addEventListener("pointerdown", (event) => {
    startX = event.clientX;
  });
  root.addEventListener("pointerup", (event) => {
    if (startX === null) return;
    const diff = event.clientX - startX;
    if (Math.abs(diff) > 40) show(index + (diff < 0 ? 1 : -1));
    startX = null;
  });

  show(0);
})();

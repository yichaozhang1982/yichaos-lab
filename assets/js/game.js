(function () {
  "use strict";

  const root = document.querySelector("[data-comic]");
  if (!root) return;

  const panels = [
    { src: "assets/game/comic/story1.jpg", alt: "雷雨中的飞机，闪电击中机翼。", caption: "风暴中的航班。闪电击中了机翼，远方只有海。" },
    { src: "assets/game/comic/story2.jpg", alt: "驾驶舱内警报响起，飞行员试图控制飞机。", caption: "驾驶舱警报响起。飞行员努力把飞机拉回海面之上。" },
    { src: "assets/game/comic/story3.jpg", alt: "飞行员望向窗外，前方出现一座小岛。", caption: "“前方有一座小岛！”一线生机出现了。" },
    { src: "assets/game/comic/story4.jpg", alt: "飞机坠毁在海岸，幸存者流落荒岛。", caption: "飞机坠毁在海岸。幸存者活了下来，但岛上的资源有限。" },
    { src: "assets/game/comic/story5.jpg", alt: "幸存者围坐在一起，发现食物不够。", caption: "“我们没有食物了。”资源开始稀缺，合作与竞争同时出现。" },
    { src: "assets/game/comic/story6.jpg", alt: "一个人邀请另一个人一起去海边。", caption: "“你是否愿意跟我一起去海边？”——“好啊！”" },
    { src: "assets/game/comic/story7.jpg", alt: "两个人一起在海边捕鱼。", caption: "两个人一起捕鱼。合作让每个人都得到更多。" },
    { src: "assets/game/comic/story8.jpg", alt: "一个人把捕到的鱼放在公共的垫子上。", caption: "鱼被放在公共的垫子上。接下来，谁来决定怎么分？" },
    { src: "assets/game/comic/story9.jpg", alt: "另一个人独自出海捕鱼。", caption: "另一个人独自出海。独自行动，收益归自己，也承担全部风险。" },
    { src: "assets/game/comic/story10.jpg", alt: "一个人开始怀疑其他人藏起了鱼。", caption: "他开始怀疑：谁藏起了鱼？谁值得信任？" },
    { src: "assets/game/comic/story11.jpg", alt: "新的邀请再次出现。", caption: "新的邀请再次出现。上一次的经验，会改变这一次的选择吗？" },
    { src: "assets/game/comic/story12.jpg", alt: "两个人再次合作，海边堆起更多鱼。", caption: "两个人再次合作。海边的鱼变多了，信任也多了一点。" },
    { src: "assets/game/comic/story13.jpg", alt: "数日后，有人因为饥饿倒下。", caption: "数日后，有人因为饥饿倒下。游戏不会等待所有人做出决定。" },
    { src: "assets/game/comic/story14.jpg", alt: "幸存者面对食物和背叛的抉择。", caption: "食物、背叛与生存。最后一轮，选择变得比以往更重。" },
    { src: "assets/game/comic/story15.jpg", alt: "一个男人和一个女人彼此犹豫，思考能否信任对方。", caption: "“要不要跟她一起捕鱼呢？”“能不能相信她呢？”" }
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
    dot.setAttribute("aria-label", `查看漫画第 ${i + 1} 格`);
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
    frame.setAttribute("data-caption", `《策略战争 2.0》序章 · 第 ${index + 1} 格：${panel.caption}`);
    frame.setAttribute("aria-label", `放大查看漫画第 ${index + 1} 格`);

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

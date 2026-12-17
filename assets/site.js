(() => {
  const root = document.documentElement;

  /* menu do celular */
  const header = document.querySelector(".nav"), button = header.querySelector(".menu-btn");
  const setMenu = open => {
    header.classList.toggle("open", open);
    button.setAttribute("aria-expanded", String(open));
  };
  button.addEventListener("click", () => setMenu(!header.classList.contains("open")));
  header.querySelector("nav").addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", e => { if (!header.contains(e.target)) setMenu(false); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && header.classList.contains("open")) { setMenu(false); button.focus(); }
  });

  /* a página fica lilás no Hi, Kiara! */
  new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) root.dataset.section = "kiara"; else delete root.dataset.section;
  }), { rootMargin: "-45% 0px -45% 0px" }).observe(document.getElementById("kiara"));

  /* etapas do EST-LAB: a linha que passa pela faixa ativa destaca o quadro do diagrama */
  const diagram = document.querySelector(".est"), steps = [...document.querySelectorAll(".steps li")];
  const activate = step => {
    steps.forEach(s => s.classList.toggle("on", s === step));
    diagram.dataset.step = step.dataset.step;
  };
  activate(steps[0]);
  const narrow = matchMedia("(max-width: 900px)");
  let observer;
  const watchSteps = () => {
    observer?.disconnect();
    observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) activate(e.target); }),
      { rootMargin: narrow.matches ? "-68% 0px -30% 0px" : "-45% 0px -45% 0px" });
    steps.forEach(s => observer.observe(s));
  };
  watchSteps();
  narrow.addEventListener("change", watchSteps);

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* blocos entram ao rolar; o que já está na tela não é escondido */
  const enter = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.replace("wait", "enter");
    enter.unobserve(e.target);
  }), { rootMargin: "0px 0px -8% 0px" });
  const blocks = ".trail li, .work-title, .phone-stage img, .bubble, .case-title, .case-tag, .notes li, .meta div, .steps li, .screen, .shot, .card, .stack > div, .contact-title, .contact-text, .big-btn";
  document.querySelectorAll(blocks).forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    /* atraso em cascata só entre vizinhos lado a lado ou na conversa */
    if (el.matches(".bubble, .shot, .card, .stack > div, .meta div")) {
      const index = [...el.parentElement.children].indexOf(el);
      el.style.setProperty("--i", el.matches(".meta div") ? index % 2 : index);
    }
    el.classList.add("wait");
    enter.observe(el);
  });
  document.addEventListener("animationend", e => { if (e.target.classList?.contains("enter")) e.target.classList.remove("enter"); });

  /* o que se move sem parar descansa fora da tela */
  const rest = new IntersectionObserver(entries => entries.forEach(e => e.target.classList.toggle("off", !e.isIntersecting)), { rootMargin: "10% 0px" });
  document.querySelectorAll(".ribbon, .phone-stage, .est, .hero-status").forEach(el => rest.observe(el));

  /* sobre: separa as palavras para acenderem com a leitura */
  const text = document.querySelector(".manifesto"), words = [];
  const split = node => [...node.childNodes].forEach(child => {
    if (child.nodeType !== Node.TEXT_NODE) { split(child); return; }
    child.replaceWith(...child.textContent.split(/(\s+)/).filter(Boolean).map(part => {
      if (!part.trim()) return part;
      const word = document.createElement("span");
      word.className = "w";
      word.textContent = part;
      words.push(word);
      return word;
    }));
  });
  split(text);

  /* rolagem: o nome se abre, as palavras acendem, a faixa acelera e o menu se recolhe */
  const [first, last] = document.querySelectorAll(".hero-title .line");
  const ribbon = document.querySelector(".ribbon div").getAnimations()[0];
  let previous = scrollY, queued = false, calm;
  const onScroll = () => {
    queued = false;
    const y = scrollY, view = innerHeight, box = text.getBoundingClientRect();
    if (y < view * 1.2) {
      first.style.translate = `${-y * .14}px`;
      last.style.translate = `${y * .14}px`;
    }
    const read = (view * .85 - box.top) / (box.height + view * .25) * words.length;
    words.forEach((word, i) => word.classList.toggle("lit", i < read));
    header.classList.toggle("away", y > previous && y > view * .6);
    if (ribbon) {
      ribbon.updatePlaybackRate(1 + Math.min(4, Math.abs(y - previous) / 12));
      clearTimeout(calm);
      calm = setTimeout(() => ribbon.updatePlaybackRate(1), 160);
    }
    previous = y;
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  /* anel do mouse, com nome da ação sobre projetos e telas */
  const ring = document.querySelector(".ring"), label = ring.firstElementChild, photo = document.querySelector(".hero-photo");
  let x = 0, y = 0, ringX = 0, ringY = 0, before = 0, running = false, figure = null, figureX = 0, figureY = 0;
  const follow = now => {
    const step = Math.min(.05, (now - before) / 1000), k = 1 - Math.exp(-22 * step), slow = 1 - Math.exp(-14 * step);
    before = now;
    ringX += (x - ringX) * k; ringY += (y - ringY) * k;
    ring.style.translate = `${ringX}px ${ringY}px`;
    let far = Math.abs(x - ringX) + Math.abs(y - ringY) > .2;
    if (figure) {
      const toX = Math.min(x + 56, innerWidth - 420), toY = Math.min(Math.max(16, y - 130), innerHeight - 270);
      figureX += (toX - figureX) * slow; figureY += (toY - figureY) * slow;
      figure.style.translate = `${figureX}px ${figureY}px`;
      far ||= Math.abs(toX - figureX) + Math.abs(toY - figureY) > .2;
    }
    running = far;
    if (far) requestAnimationFrame(follow);
  };
  addEventListener("pointermove", e => {
    x = e.clientX; y = e.clientY;
    if (!root.classList.contains("has-ring")) { root.classList.add("has-ring"); ringX = x; ringY = y; }
    ring.classList.remove("gone");
    if (scrollY < innerHeight) photo.style.translate = `${(x / innerWidth - .5) * 18}px ${(y / innerHeight - .5) * 10}px`;
    if (!running) { running = true; before = performance.now(); requestAnimationFrame(follow); }
  }, { passive: true });
  root.addEventListener("pointerleave", () => ring.classList.add("gone"));
  document.addEventListener("pointerover", e => {
    const action = e.target.closest?.("[data-cursor]");
    if (action) label.textContent = action.dataset.cursor;
    ring.classList.toggle("big", !!action);
    ring.classList.toggle("link", !action && !!e.target.closest?.("a, button"));
  });

  /* o diagrama do projeto acompanha o mouse */
  document.querySelectorAll(".card").forEach(card => {
    card.addEventListener("pointerenter", e => {
      figure = card.querySelector(".dg");
      figureX = Math.min(e.clientX + 56, innerWidth - 420); figureY = Math.max(16, e.clientY - 130);
      figure.style.translate = `${figureX}px ${figureY}px`;
    });
    card.addEventListener("pointerleave", () => { figure = null; });
  });

  /* botões puxados pelo mouse */
  document.querySelectorAll(".cta, .big-btn").forEach(el => {
    el.addEventListener("pointermove", e => {
      const box = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - box.left - box.width / 2) * .22}px ${(e.clientY - box.top - box.height / 2) * .22}px`;
    });
    el.addEventListener("pointerleave", () => { el.style.translate = ""; });
  });
})();

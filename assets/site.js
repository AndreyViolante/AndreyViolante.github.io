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

  /* blocos entram ao rolar; o que já está na tela não é escondido */
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const enter = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.replace("wait", "enter");
      enter.unobserve(e.target);
    }), { rootMargin: "0px 0px -8% 0px" });
    const blocks = ".manifesto, .trail li, .work-title, .phone-stage img, .bubble, .case-title, .case-tag, .notes li, .meta div, .steps li, .screen, .shot, .card, .stack > div, .contact-title, .contact-text";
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
  }
})();

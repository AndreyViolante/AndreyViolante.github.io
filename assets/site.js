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
})();

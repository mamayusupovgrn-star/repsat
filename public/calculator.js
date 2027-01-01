// Desmos's calculator, in the sealed frame that GraphingCalculator.tsx opens (calculator.html).
// Desmos's code can reach everything in the page it runs in. Here that is an empty page: the browser gives this frame
// no way to the site's pages, the student's sign-in or their progress. The two talk in short messages only.
(() => {
  const site = new URL(location.href).origin;
  const tell = (message) => parent.postMessage(message, site);
  let asked = false;
  let calculator;

  function build(graph) {
    calculator = window.Desmos.GraphingCalculator(document.getElementById("calculator"), {
      border: false,
      // These have no use in a test and can show content from outside the site
      images: false,
      folders: false,
      notes: false,
      links: false,
      pasteGraphLink: false,
    });
    if (graph) calculator.setState(graph);
    calculator.observeEvent("change", () => tell({ type: "graph", graph: calculator.getState() }));
    calculator.observe("isAnyExpressionSelected", () => tell({ type: "typing", on: calculator.isAnyExpressionSelected }));
    tell({ type: "ready" });
  }

  const orders = {
    start({ key, graph }) {
      if (asked) return;
      asked = true;
      const script = document.createElement("script");
      script.src = `https://www.desmos.com/api/v1.11/calculator.js?apiKey=${encodeURIComponent(key)}`;
      script.onload = () => (window.Desmos ? build(graph) : tell({ type: "failed" }));
      script.onerror = () => tell({ type: "failed" });
      document.head.append(script);
    },
    // The run was started over while the calculator was closed
    graph({ graph }) {
      if (graph) calculator?.setState(graph);
      else calculator?.setBlank();
    },
    graphpaper({ shown }) {
      // Without its graph Desmos can't have the zoom buttons either
      calculator?.updateSettings({ graphpaper: shown, zoomButtons: shown });
    },
    focus() {
      calculator?.focusFirstExpression();
    },
  };

  window.addEventListener("message", ({ source, data }) => {
    if (source === parent && Object.hasOwn(orders, data?.type)) orders[data.type](data);
  });

  // The site can't see what happens in here, and it closes its lists on a press and this panel on Escape
  document.addEventListener("pointerdown", () => tell({ type: "press" }));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.defaultPrevented) tell({ type: "escape" });
  });

  tell({ type: "here" });
})();

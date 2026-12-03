
function setupKeyboardControls({
  togglePause,
  step,
  reset,
  changeSpeed,
  changeIntegrator
}) {
  window.addEventListener("keydown", (event) => {
    if (event.target.closest("input, select, textarea, button")) return;

    switch (event.code) {
      case "Space":
        event.preventDefault();
        togglePause();
        break;

      case "Period":
        event.preventDefault();
        step();
        break;

      case "KeyR":
        reset();
        break;

      case "Equal":
      case "NumpadAdd":
        changeSpeed(0.25);
        break;

      case "Minus":
      case "NumpadSubtract":
        changeSpeed(-0.25);
        break;

      case "KeyI":
        changeIntegrator();
        break;
    }
  });
}

export { setupKeyboardControls };

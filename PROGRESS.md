# Week 12 Progress Report — Orbital Golf

## MUST Tier Status

| Requirement | Status | Notes |
|---|---|---|
| Scene builds and runs | Complete | Game loads from project/index.html and uses the existing engine and renderer modules. |
| Fixed timestep | Implemented; needs stress test | Uses a 1/240-second timestep and an accumulator. |
| Trajectory prediction | Implemented | Yellow dotted line predicts the spacecraft path. |
| Keyboard-accessible interaction | Implemented | Arrow keys aim, Enter launches, R resets, and D toggles the debug panel. |
| Reset and energy baseline | Implemented | Reset recreates the world and recalculates initial energy. |
| GitHub Pages deployment | Complete | Live project URL is listed below. |
| No console errors | Needs final verification | Check on page load and during normal gameplay. |

## Debug HUD

The HUD displays total energy, energy drift, momentum magnitude, body count, contacts resolved, ship speed, and FPS.

The contacts readout currently reports zero because collision/contact resolution is not implemented. The speed readout currently reports the spacecraft's current speed, not a running maximum. These are known limitations.

## Conservative Test Mode

The spacecraft uses restitution equal to 1. The current game does not include drag, thrust, or friction terms. The conservative-mode checkbox currently changes the displayed status message but does not independently modify the physics. This remains a limitation to address.

## Physics Validation

The validation page tests the gravitational acceleration equation and energy conservation.

| Test | Result | Requirement |
|---|---:|---|
| Gravitational acceleration | 0.00000000% relative error | Less than 0.1% |
| Energy conservation | Approximately 0.00000000% drift | Less than 1% |

The energy test uses a circular orbit with radius 10, gravitational parameter 30, a timestep of 1/240 second, and 60 seconds of simulated time. Confirm the displayed values on the deployed validation page before final submission.

## Deployment

Live game:
https://jessica-garner.github.io/PHYS311_Lab09/project/

Physics validation:
https://jessica-garner.github.io/PHYS311_Lab09/project/validation.html

## Bugs and Issues

Record two bugs that were actually observed and fixed during development before submitting this section.

1. Bug observed:
   Fix applied:
   How it was verified:

2. Physics bug observed:
   Fix applied:
   How it was verified:

## Next Week

- Improve collision handling and contact reporting.
- Improve the debug HUD so maximum speed is tracked over time.
- Complete additional gameplay features and test the game under different frame rates.
- Update project documentation and prepare the final presentation.

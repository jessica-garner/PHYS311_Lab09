# Project Decisions

## Decision 1 — Use a fixed timestep

Decision: Use a fixed physics timestep of 1/240 second with an accumulator.

Reason: A fixed timestep makes the simulation less dependent on the computer's frame rate and supports more consistent numerical integration.

Consequence: The animation loop can render at different frame rates while physics updates use the same timestep.

## Decision 2 — Use Velocity Verlet

Decision: Use Velocity Verlet for the spacecraft's gravitational motion.

Reason: Velocity Verlet for conservative mechanical systems and helps limit energy drift over time.

Consequence: The game can compare predicted and simulated trajectories while monitoring total mechanical energy.

## Decision 3 — Keep planet stationary

Decision: Treat the planet as a fixed body at the origin.

Reason: The project focuses on spacecraft motion in a gravitational field rather than the motion of a two-body system.

Consequence: The game is simpler to implement, but it does not model the planet's recoil.

## Decision 4 — Keep initial game small

Decision: Build one planet, one spacecraft, and one target for the MUST tier.

Reason: A small playable scene makes it easier to finish and validate the core physics.

Consequence: Multiple planets, obstacles, and a high-score system remain possible as future improvements.

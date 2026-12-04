
# Orbital Golf — Validation Report

## B1 — Headless Convergence Study

The convergence study simulated a spacecraft orbiting a fixed planet for 60 seconds using Velocity Verlet. The simulation used six timesteps, ranging from 1/60 to 1/1920 s. The observable was spacecraft's final position.

The finest timestep, 1/1920 second, was used as the reference solution. Position error calculated as the distance between each simulation's final position and the reference position.

| DT | Steps | Final X | Final Y | Position Error | Error Ratio |
|---|---:|---:|---:|---:|---:|
| 1/60 | 3600 | -5.673662875 | -8.234695054 | 3.243153e-4 | — |
| 1/120 | 7200 | -5.673449503 | -8.234812323 | 8.084124e-5 | 4.0118 |
| 1/240 | 14400 | -5.673396160 | -8.234841640 | 1.997255e-5 | 4.0476 |
| 1/480 | 28800 | -5.673382824 | -8.234848969 | 4.755366e-6 | 4.2000 |
| 1/960 | 57600 | -5.673379490 | -8.234850801 | 9.510686e-7 | 5.0000 |
| 1/1920 | 115200 | -5.673378656 | -8.234851259 | 0 (reference) | — |

The average implied convergence order was 2.103. This is consistent with the expected second-order accuracy of Velocity Verlet. Halving the timestep generally reduced the error by approximately a factor of four.

The convergence study supports using Velocity Verlet for the orbital simulation.

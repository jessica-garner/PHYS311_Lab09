**OPEN AI CHATGPT USED FOR FORMATING PAGE, NUMBERS, AND GRAPH BELOW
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


## B2 — Conservation and Stress Tests

Four tests were performed to evaluate energy conservation, angular momentum conservation, linear momentum conservation, and numerical stability under different conditions.

### Standard Circular Orbit — Velocity Verlet

The circular orbit was simulated for 60 seconds using Velocity Verlet with a timestep of 1/240 second (14,400 steps).

- Energy drift: 5.980401e-12%
- Angular momentum drift: 3.281856e-13%

Both values are extremely small, indicating excellent conservation of energy and angular momentum during the simulation.

### Euler-Cromer Comparison

The same circular orbit was tested using the Euler-Cromer integrator.

- Energy drift: 4.076763e-5%
- Angular momentum drift: 3.281856e-13%

Euler-Cromer showed greater energy drift than Velocity Verlet in this test. This supports using Velocity Verlet for the orbital simulation.

### Isolated Two-Body Momentum Test

An isolated two-body system was used to test conservation of total linear momentum.

- Relative momentum change: 2.035409e-15
- Absolute momentum change: 1.221245e-15

The extremely small momentum changes indicate that total linear momentum was conserved to numerical precision.

### High-Speed Close-Approach Stress Test

A high-speed spacecraft trajectory was tested to evaluate numerical stability during a close approach.

- Energy drift: 1.415315e-2%
- Angular momentum drift: 2.072416e-13%
- Final radius: 11.928915 simulation units
- Final speed: 1.015067 simulation units per second

The simulation remained stable, with very small angular momentum drift and limited energy drift.

### B2 Conclusion

The conservation tests show that Velocity Verlet maintains energy, angular momentum, and linear momentum with very small numerical errors. The high-speed stress test also completed successfully, supporting the numerical stability of the simulation under more demanding conditions.

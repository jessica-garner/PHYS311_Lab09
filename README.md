# PHYS 311 Lab 10 — Multi-Body Browser Simulation

1. Overview
This project makes a browser-based multi-body physics simulation using JavaScript modules.

2. Physics Demonstrations:
   1- Newton's Law of motion are represented when the balls' acceleration changes once an external force is applied.
   2-Gravity is represented as it affects the acceleration of the balls
   3- Collisions are represented (IE and E) in which their affected motion is resolved by restition vals
   4- Spring forces are represented when they are displaces from equillibrium
   5 - The intgration methods of Euler, Euler-Cromer, and Velocty-Verlet are used to approxiamte these motions

3. Scenes

- Billiards / Ball Pit: 20 moving balls with wall and circle-circle collisions. The bounciness slider changes the coefficient of restitution. You can change the number of bodies in main.js, at const numberofBodies. This number should initially be set to 20.


- Gravitational N-Body:Three bodies interact through softened Newtonian gravity.
- Student Choice: A spring-connected body system under gravity.



4. Controls
- Choose scene: Switches between the three simulation scenes.
- Integrator: Switches between Euler-Cromer and Velocity Verlet.
- Bounciness: Adjusts the coefficient of restitution for collisions.
- Gravity - Changes in G strength
- Speed: Changes Simulation Speed
- Pase: Pauses simulation
- Reset: Resets Simulation
- Step: Advances simuation forward by 1 step at a time

5. Code Organization
- `engine/vec2.js` — vector operations.
- `engine/body.js` — Body properties, mass, position, velocity, and KE
- `engine/forces.js` — Gravity, drag, spring, and Newton gravity.
- `engine/integrators.js` — Euler-Cromer and Velocity Verlet integration.
- `engine/collisions.js` — Wall and circle collision handling.
- `engine/world.js` — Simulation state and physics update sequence.
- `render/camera.js` — Convert world coordinates to screen coordinates.
- `render/renderer.js` — Draws the simulation.
- `render/hud.js` — Displays E, p, t, FPS, and timing information.
- `main.js` — Creates scenes, connects controls, and runs the animation loop.

6. Physics Update Sequence
Each world update has five stages:
1. Clear accumulated forces.
2. Apply forces.
3. Integrate motion.
4. Resolve collisions.
5. Advance simulation time.

7. Key Controls
   1. Space: Pause/Resume
   2. Period (.): Time step
   3. R: Reset
   4. -:Decscrease Speed
   5. |: move through integration methods

Visual Controls:
-Motion Trails: Display the paths traveled by objects.
-Velocity Vectors: Show the direction and relative magnitude of object velocities.
-Force Vectors: Show the direction and relative magnitude of forces acting on objects

How I know it's Right:
We used time-steps to increase consistency in numerical calculations and different integration methods to see how those affect motion as well.

Limitations:
-part of the reason we use different integration methods is because we want to see the different results they produce. This depends on the time step and can result in fluctuations that aren't necessarily congruent with physics.
- Physics/Energy will never be perfectly conserved in any simulation.

1. Title & Pitch:
An orbital simulation in which you can release an object and use a planet's gravity to curve its path towards the target.
"Orbital Golf"

3. The Physics: (OpenAi ChatGPT used for equations formating)
   
The simulation uses Newton's law of universal gravitation:

[
F = \frac{GMm}{r^2}
]

The gravitational acceleration of the spacecraft is:

[
a = \frac{GM}{r^2}
]

where (G) is the gravitational constant, (M) is the planet's mass, (m) is the spacecraft's mass, and (r) is the distance between them.

The planet will remain stationary while the spacecraft moves under its gravitational force. The spacecraft's initial velocity will be determined by the player's slingshot launch.

The one new feature will be trajectory prediction, which displays a predicted path before the spacecraft is launched.

I will use the Velocity Verlet integrator because it is suitable for gravitational motion and generally provides better energy conservation than basic Euler integration.

The simulation will use simplified units rather than real meters and seconds. The gravitational constant will be set to (G=1), and distances, masses, velocities, and time will be measured in simulation units.



   
4. Three-Tier Scope:

Must: 
-Display objects (Planet, object(spacecraft) and target)
-Allow user to aim/launch object spacecraft
-Be deployed to Github Pages at end of Week 12

Should:
-Keep score of user's accuracy to spacecraft-target range
- Allow for reset and toggle

Could:
-Use 2+ planets
-Add obstacles
-Add record + compare High score system for other players


   
5. Validation Place: (OpenAI Chathp used for equation format)
   - Velocity verlet method with a timestep 1/240 and 0 external forces should maintain a total Change in Mech.E threshold below 1% over a 1-minute interval.
   - Place spacecraft at distance from a stationary planet and compare its calculated acceleration with (a=GM/r^2). The calculated value should differ from the theoretical value by less than 0.1%.


   
5. Biggest Risk + fallback:
The thing most likely to sink this project is coding the predicted trajectory to match the expected path caused by gravity, and my fallback is to simulate over a smaller interval of time.
   
   
9. Week-by-Week timeline: (From Canvas)
    Week	Deliverable
11	Proposal + risk spike
12	MUST tier complete and deployed
13	SHOULD tier + validation report + docs; polish, launch, write-up, presentation
    
11. Audience:
    This project is for Physics students and those interested in watching and understanding how gravity can influence the path of nearby objects, thus reflecting how important it is for a "real-life" spacecraft launch to choose its launch carefully.

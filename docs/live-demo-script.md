# Direct website demonstration

Use the published application for the demonstration. Keep the local production preview available as a backup.

## Opening

Open the station with seed 42 and Original service selected.

> Our project simulates a concert crowd arriving at one metro station. We follow 180 passengers through ticket gates, onto the platform and into trains. We compare the time required to get the whole crowd aboard under three services.

Point to the gate queue and platform queue. Explain that the same seed keeps arrivals and gate-service times identical across the services.

## Original service

Choose 60x playback and press End concert. Pause once if needed to show passengers waiting for a gate and waiting for a train. Resume and let the service finish.

> The original service has two ticket gates. Each train has 12 available places for our crowd. Trains continue until everyone has boarded, so the final boarding time is the measure we compare.

At completion, point to 180 boarded and the selected service result. Seed 42 finishes in 55m 52s. This duration is simulated time. Playback speed only changes how quickly the demonstration runs.

## Extra gate

Select Extra gate and complete its playback using the same seed.

> This service adds a third gate at the start. The train timetable stays the same. Passengers reach the platform sooner, so gate waiting falls. The crowd still needs the same boarding opportunities.

Read the actual gate and platform waits from the result. For seed 42, final boarding time ties with the original service at 55m 52s.

## Extra train

Select Extra train and complete playback.

> This service keeps two gates and adds one early departure. Continued departures use the same interval as the original service.

At completion, point to 180 boarded and the final comparison. Seed 42 finishes in 52m 02s, saving 3m 50s. Explain that the winner is the lowest final boarding time. Waiting measures describe where the passenger experience changed.

## Questions to prepare for

| Question | Explanation |
| --- | --- |
| Why replay the same seed? | Every service receives the same passenger arrivals and service durations, so the operating policy is what changes. |
| Why can a faster gate leave completion time unchanged? | More passengers can reach a platform whose boarding opportunities are still limited by train timing and available places. |
| Why do all three use 15 trains in this example? | There are 180 concert passengers and 12 available places per train. The timing of those 15 boarding opportunities determines when the crowd clears. |
| Why do repeated runs of one seed match? | The engine uses a seeded Linear Congruential Generator, with local state for each run. |
| Why does the engine mention 600 seconds? | That is the original timetable's initial run. The completion step extends service until everyone boards and recalculates the result shown by the interface. |
| Are these real Cairo Metro measurements? | Passenger demand, timings and capacities are classroom assumptions for this model. |
| What does the 30-night study add? | It repeats the same three-policy comparison for seeds 1 through 30. Use the study report to discuss the observed effects and their limitations. |

## Close the demonstration

> Under these assumptions, the extra train clears the crowd sooner. The extra gate improves gate waiting, while train availability controls the final boarding time. These conclusions apply to the modeled station, crowd and timetable."

Keep the comparison visible for questions. If asked to demonstrate a different night, apply another production seed and explain that the completed-service comparison resets for the new crowd.

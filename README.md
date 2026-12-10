# Last Metro After the Concert 🚇

The encore ends at 23:40. In a fictional Cairo metro station, 180 concertgoers have ten minutes to catch a train. A queue forms at the ticket gates. Beyond it, the platform fills. **Would opening one more gate or running one more train get more people home?**

Last Metro After the Concert is a discrete-event simulation designed for an animated, side-view station. Each passenger has a journey you can trace from the moment they join the queue to the moment they board. The clocks, capacities and crowd sizes are classroom assumptions.

## One night, three ways to run the station

| Scenario | Ticket gates | Departures |
| --- | --- | --- |
| Original service | Two gates feed one platform. | Three scheduled trains. |
| Extra gate | A third gate opens when the concert ends. | The same three trains. |
| Extra train | The original two gates stay open. | One additional train arrives between the second and final services. |

Replaying a seed gives every passenger the same arrival time and the same time needed to pass through a gate. That makes it possible to follow the effect of a single decision all the way to the last departure.

## What happens to the crowd?

Fans join a shared queue and take the next available gate in arrival order. After a five-second walk, they join the platform queue. While a train's doors are open, one person can board every two seconds until the available places fill or the doors close.

The main result is **how many people board before the final doors close**. Gate wait, platform wait and peak platform crowd size help explain why. A shorter queue at the entrance can simply move the wait to the platform.

## A night in miniature

The repository includes a three-passenger example you can inspect in under a minute. Follow passenger 3 in the reference runs: they reach the platform at second 11 under the original service and miss the last train. With the extra train, passenger 2 boards the added service, leaving room for passenger 3 on the final departure.

[Original service](fixtures/baseline.json) · [Extra gate](fixtures/extra-gate.json) · [Extra train](fixtures/extra-train.json)

## Design and technology

The browser experience is designed around a **TypeScript** simulation engine, a **PixiJS** station scene and **React** playback controls and results. The shared data format records passenger transitions and train schedules in simulated seconds so the same night can be replayed at different speeds.

[Simulation data types](src/contract.ts) · [Implementation guide (PDF)](docs/Last_Metro_Implementation_Guide.pdf)

## License

Released under the [MIT License](LICENSE).

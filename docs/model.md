# Last Metro After the Concert - Simulation Model

## 1. Overview

This project simulates 180 passengers leaving a concert and attempting to enter a metro station, pass through ticket gates, reach the platform, and board available trains.

The simulation is implemented in TypeScript. It is deterministic: the same seed and policy produce the same result.

The engine is independent of the visual interface and returns passenger states, train information, and performance metrics.

### Current application experiment

The application runs each selected service until all concert passengers board. It shows that service's result after playback finishes and compares services only when all three have completed for the same seed. The fastest service is the one with the lowest final boarding time. Equal final boarding times are reported as a tie.

The engine function described below returns the initial, fixed-horizon run. The application passes that run to `completeService` in `src/ui/clearance.ts`. This function preserves the initial journeys, completes any gate or walking transitions outside the initial horizon, and continues the timetable until everyone boards. It returns a new run and recalculates its final metrics.

Continuation uses the final interval in the original baseline timetable for every policy. For production nights, that interval is 230 seconds. Additional trains retain the final scheduled train's 12 available places, 30-second dwell and two-second boarding slots. The extra-train policy also retains its initially added departure at second 455. Once the crowd is aboard, the final active train closes its doors and the interface plays its departure. The service clock stops at the final passenger's boarding time.

The fixed 600-second horizon and missed-passenger metric in the engine sections below describe the initial engine output. The application completion result has zero missed passengers and a variable end time. The seed-0 engine fixture remains useful for validating the initial model, and the application can also continue that fixture until all three passengers board.

## 2. Initial Engine Simulation Time

All times are integer seconds measured from 23:40:00.

- Simulation horizon: 600 seconds.
- Final closing time: 23:50:00.
- The final train closes its doors at second 600.

Train boarding windows are inclusive at opening and exclusive at closing:

`open <= time < close`

No boarding occurs at the exact closing time.

## 3. Passenger Generation

Production simulations contain 180 passengers with IDs from 1 to 180.

For each passenger, two random values are generated in passenger ID order:

- `u1` determines arrival time.
- `u2` determines gate service duration.

The formulas are:

`arrival = floor(420 * u1^2)`

`service = 3 + floor(6 * u2)`

Both random values are in the range [0, 1).

Therefore:
- Arrival times range from 0 to 419 seconds.
- Gate service durations range from 3 to 8 seconds.

### Random Number Generator

The engine uses a Linear Congruential Generator (LCG).

The state update is:

`state = (Math.imul(1664525, state) + 1013904223) >>> 0`

The generated random value is:

`state / 4294967296`

Valid production seeds range from 1 to 4294967295.

Seed 0 is reserved for the fixed teaching fixture.

Passenger inputs are generated before applying a policy. This ensures that all policies use the same arrivals and service durations for the same production seed.

## 4. Gate Model

The baseline production scenario has two ticket gates.

Passengers follow a First-Come, First-Served (FCFS) queue.

Gate allocation follows these rules:

1. Release gates whose service ends at the current time.
2. Admit new arrivals, ordered by arrival time and then passenger ID.
3. Assign waiting passengers to available gates.
4. When multiple gates are free, use the lowest gate ID first.

Gate service ends at:

`gateExit = start + service`

After gate service, a passenger walks for 5 seconds:

`platform = gateExit + 5`

If a transition does not occur within the simulation horizon, its corresponding time or assignment is null.

## 5. Train Timetable

Each train has an ID, opening time, closing time, and boarding capacity.

### Baseline Production Timetable

| Train ID | Open | Close | Capacity |
|---|---:|---:|---:|
| 1 | 150 | 180 | 12 |
| 2 | 340 | 370 | 12 |
| 3 | 570 | 600 | 12 |

Each train has a 30-second boarding window.

A boarding slot occurs every 2 seconds, starting at the opening time.

Only one passenger can board in each slot. A train cannot exceed its capacity. Unused slots expire.

## 6. Simulation Policies

### Baseline
- Two gates.
- Three trains.
- Original timetable and capacities.

### Extra Gate
- Adds a third gate at time 0.
- Keeps the original train timetable.
- Uses the same passenger inputs as the other policies for the same seed.

### Extra Train
- Keeps the original two gates.
- Adds train ID 4.
- The additional train opens at second 455.
- It closes at second 485.
- Its capacity is 12 passengers.
- Boarding slots occur every 2 seconds.

## 7. Event Processing Order

The engine processes events chronologically, one integer second at a time.

At each second:

1. Release gates whose service ends at the current time.
2. Admit new arrivals, ordered by arrival time and passenger ID.
3. Assign waiting passengers to free gates, using the lowest available gate ID first.
4. Move passengers whose walking time has finished to the platform, ordered by platform time and passenger ID.
5. If a valid boarding slot occurs, board the first eligible passenger if the train doors are open and capacity remains.

A passenger can board only after reaching the platform.

At final closing time, passengers who have not boarded remain unboarded.

## 8. Boarding Rules

Passengers waiting on the platform are ordered by:

1. Platform arrival time.
2. Passenger ID when platform arrival times are equal.

A passenger is eligible to board if they have reached the platform and have not already boarded.

Boarding also requires an active train boarding slot and remaining train capacity.

The engine records the boarding time and train ID. Each passenger can board at most once.

## 9. Performance Metrics

### Boarded

The total number of passengers who successfully boarded a train.

### Missed

The number of passengers who arrived by the final closing time but did not board.

`missed = arrivals - boarded`

### Mean Gate Wait

The average time between passenger arrival and the start of gate service.

`gateWait = start - arrival`

Only passengers who started gate service are included. The sample count should also be reported. If nobody started service, the mean is null.

### Mean Platform Wait

The average time between reaching the platform and boarding.

`platformWait = boarded - platform`

Only passengers who boarded are included. Unboarded passengers are reported separately. If nobody boarded, the mean is null.

### Peak Platform

The largest number of passengers waiting on the platform at the end of any integer second, after boarding events.

This count excludes passengers who are still walking and passengers who have already boarded.

## 10. Run and Passenger Output

The Run object contains:

- `version`
- `policy`
- `seed`
- `end`
- `gates`
- `trains`
- `passengers`
- `metrics`

Each passenger contains:

- `id`
- `arrival`
- `service`
- `start`
- `gate`
- `platform`
- `boarded`
- `train`

Times are measured in simulated seconds.

A null value indicates that the corresponding transition or assignment did not occur within the simulation horizon.

Passengers are returned in ID order. Trains are returned in opening-time order.

## 11. Reproducibility and Independence

Calling `simulate(seed, policy)` with the same valid seed and policy must produce the same result.

Each simulation run maintains its own state. Running one policy must not affect another policy or a later run.

For a given production seed, all policies use the same generated passenger arrivals and service durations. Only the gate or train configuration changes.

Repeated calls must not share mutable simulation state.

## 12. Seed 0 Teaching Fixture

Seed 0 uses a fixed fixture containing three passengers:

| Passenger | Arrival | Service |
|---|---:|---:|
| 1 | 0 | 2 |
| 2 | 1 | 2 |
| 3 | 2 | 2 |

The fixture uses:
- One baseline gate.
- A 5-second walking time.
- Train capacity of 1.
- Simulation end time of 23 seconds.

Baseline trains:

| Train ID | Open | Close | Capacity |
|---|---:|---:|---:|
| 1 | 10 | 13 | 1 |
| 2 | 20 | 23 | 1 |

The extra-gate policy adds gate ID 2.

The extra-train policy adds train ID 3, opening at second 15 and closing at second 18.

### Expected Fixture Results

| Policy | Boarded | Missed | Mean Gate Wait | Mean Platform Wait | Peak Platform |
|---|---:|---:|---:|---:|---:|
| Baseline | 2 | 1 | 1.0 | 7.0 | 2 |
| Extra Gate | 2 | 1 | 0.0 | 7.5 | 3 |
| Extra Train | 3 | 0 | 1.0 | 6.0 | 2 |

These fixed results are used to verify the simulation engine.

## 13. Validation and Testing

Invalid seeds and unsupported policies must throw a `RangeError`.

The engine tests include:

- Exact comparisons against all three seed-0 fixtures.
- Production simulations using seeds 1 through 30.
- Passenger count and ID consistency.
- Arrival and service-duration ranges.
- Gate and platform transition consistency.
- Boarding eligibility and train capacity.
- Consistent passenger inputs across policies.
- Deterministic repeated execution.
- Policy execution-order independence.
- Invalid seed and policy handling.

For production runs:

`boarded + missed = 180`

Each passenger can board at most once, and no train can exceed its capacity.

## 14. Scope and Limitations

This is a classroom simulation model.

The timetable, passenger demand, gate service durations, walking time, train capacities, and other numerical values are assumptions specified by the project implementation guide.

They should not be interpreted as verified real-world Cairo Metro operating data.

The model focuses on passenger flow, gate queues, platform waiting, train boarding, and comparison of the three simulation policies.



### Application integration verification

The integration tests in `tests/engine/integration.test.ts` check the engine together with the application completion function. They cover seed 0, several production seeds and the maximum seed. They verify complete boarding, capacity and boarding-window constraints, identical passenger inputs across policies, repeatability, preservation of the raw engine output, and final live counts. They also independently verify gate ordering and the platform peak, and compare seed 42 against the original concert preview.

Run `npm test` for both the engine and interface tests, then `npm run build` to type-check and build the integrated application.

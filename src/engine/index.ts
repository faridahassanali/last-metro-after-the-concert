
import type { Policy, Run, Simulate, Passenger } from '../contract'

const MAX_SEED = 4294967295
const HORIZON = 600

interface PassengerInput {
  id: number
  arrival: number
  service: number
}

interface GateResult {
  start: number | null
  gate: number | null
  platform: number | null
}

interface PassengerState extends PassengerInput {
  start: number | null
  gate: number | null
  platform: number | null
  boarded: number | null
  train: number | null
}

function validateInputs(seed: number, policy: Policy): void {
  if (!Number.isInteger(seed) || seed < 0 || seed > MAX_SEED) {
    throw new RangeError('Invalid seed')
  }

  if (
    policy !== 'baseline' &&
    policy !== 'extra-gate' &&
    policy !== 'extra-train'
  ) {
    throw new RangeError('Invalid policy')
  }
}

function createRandom(seed: number): () => number {
  let state = seed >>> 0

  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}

function generatePassengers(seed: number): PassengerInput[] {
  if (seed === 0) {
    return [
      { id: 1, arrival: 0, service: 2 },
      { id: 2, arrival: 1, service: 2 },
      { id: 3, arrival: 2, service: 2 }
    ]
  }

  const random = createRandom(seed)
  const passengers: PassengerInput[] = []

  for (let id = 1; id <= 180; id++) {
    const u1 = random()
    const u2 = random()

    passengers.push({
      id,
      arrival: Math.floor(420 * u1 * u1),
      service: 3 + Math.floor(6 * u2)
    })
  }

  return passengers
}

function allocateGates(
  inputs: PassengerInput[],
  gateCount: number,
  end: number
): GateResult[] {
  const results: GateResult[] = inputs.map(() => ({
    start: null,
    gate: null,
    platform: null
  }))

  const ordered = [...inputs].sort(
    (a, b) => a.arrival - b.arrival || a.id - b.id
  )

  const waiting: PassengerInput[] = []
  const availableAt = Array(gateCount).fill(0)
  let nextArrival = 0

  for (let time = 0; time <= end; time++) {
    while (
      nextArrival < ordered.length &&
      ordered[nextArrival].arrival === time
    ) {
      waiting.push(ordered[nextArrival])
      nextArrival++
    }

    for (let gateIndex = 0; gateIndex < gateCount; gateIndex++) {
      if (availableAt[gateIndex] <= time && waiting.length > 0) {
        const passenger = waiting.shift()!
        const start = time
        const finish = start + passenger.service

        availableAt[gateIndex] = finish

        results[passenger.id - 1] = {
          start,
          gate: gateIndex + 1,
          platform: finish + 5 <= end ? finish + 5 : null
        }
      }
    }
  }

  return results
}

function createTrains(seed: number, policy: Policy): Run['trains'] {
  if (seed === 0) {
    const trains: Run['trains'] = [
      { id: 1, open: 10, close: 13, capacity: 1 },
      { id: 2, open: 20, close: 23, capacity: 1 }
    ]

    if (policy === 'extra-train') {
      trains.push({ id: 3, open: 15, close: 18, capacity: 1 })
    }

    return trains.sort((a, b) => a.open - b.open)
  }

  const trains: Run['trains'] = [
    { id: 1, open: 150, close: 180, capacity: 12 },
    { id: 2, open: 340, close: 370, capacity: 12 },
    { id: 3, open: 570, close: 600, capacity: 12 }
  ]

  if (policy === 'extra-train') {
    trains.push({ id: 4, open: 455, close: 485, capacity: 12 })
  }

  return trains.sort((a, b) => a.open - b.open)
}

function simulateBoarding(
  passengers: PassengerState[],
  trains: Run['trains'],
  end: number
): number {
  let peakPlatform = 0

  for (let time = 0; time <= end; time++) {
    for (const train of trains) {
      const isBoardingSlot =
        time >= train.open &&
        time < train.close &&
        (time - train.open) % 2 === 0

      if (!isBoardingSlot) continue

      const load = passengers.filter(p => p.train === train.id).length

      if (load >= train.capacity) continue

      const nextPassenger = passengers
        .filter(
          p =>
            p.platform !== null &&
            p.platform <= time &&
            p.boarded === null
        )
        .sort(
          (a, b) => a.platform! - b.platform! || a.id - b.id
        )[0]

      if (nextPassenger) {
        nextPassenger.boarded = time
        nextPassenger.train = train.id
      }
    }

    const waitingOnPlatform = passengers.filter(
      p =>
        p.platform !== null &&
        p.platform <= time &&
        p.boarded === null
    ).length

    peakPlatform = Math.max(peakPlatform, waitingOnPlatform)
  }

  return peakPlatform
}

function calculateMetrics(
  passengers: PassengerState[],
  peakPlatform: number,
  end: number
): Run['metrics'] {
  const started = passengers.filter(p => p.start !== null)
  const boarded = passengers.filter(p => p.boarded !== null)
  const arrivals = passengers.filter(p => p.arrival <= end).length

  const gateWaitTotal = started.reduce(
    (sum, p) => sum + p.start! - p.arrival,
    0
  )

  const platformWaitTotal = boarded.reduce(
    (sum, p) => sum + p.boarded! - p.platform!,
    0
  )

  return {
    boarded: boarded.length,
    missed: arrivals - boarded.length,
    meanGateWait:
      started.length > 0 ? gateWaitTotal / started.length : null,
    meanPlatformWait:
      boarded.length > 0 ? platformWaitTotal / boarded.length : null,
    peakPlatform
  }
}

export const simulate: Simulate = (seed, policy): Run => {
  validateInputs(seed, policy)

  const end = seed === 0 ? 23 : HORIZON

  const gateCount =
    (seed === 0 ? 1 : 2) + (policy === 'extra-gate' ? 1 : 0)

  const inputs = generatePassengers(seed)
  const gateResults = allocateGates(inputs, gateCount, end)

  const passengers: PassengerState[] = inputs.map((input, index) => ({
    ...input,
    ...gateResults[index],
    boarded: null,
    train: null
  }))

  const trains = createTrains(seed, policy)

  const peakPlatform = simulateBoarding(passengers, trains, end)
  const metrics = calculateMetrics(passengers, peakPlatform, end)

  const resultPassengers: Passenger[] = passengers.map(p => ({
    id: p.id,
    arrival: p.arrival,
    service: p.service,
    start: p.start,
    gate: p.gate,
    platform: p.platform,
    boarded: p.boarded,
    train: p.train
  }))

  return {
    version: 1,
    policy,
    seed,
    end,
    gates: gateCount,
    trains,
    passengers: resultPassengers,
    metrics
  }
}


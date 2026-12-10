export type Policy = 'baseline' | 'extra-gate' | 'extra-train'
export interface Passenger {
  id: number
  arrival: number
  service: number
  start: number | null
  gate: number | null
  platform: number | null
  boarded: number | null
  train: number | null
}
export interface Train {
  id: number
  open: number
  close: number
  capacity: number
}
export interface Run {
  version: 1
  policy: Policy
  seed: number
  end: number
  gates: number
  trains: Train[]
  passengers: Passenger[]
  metrics: {
    boarded: number
    missed: number
    meanGateWait: number | null
    meanPlatformWait: number | null
    peakPlatform: number
  }
}
export type Simulate = (seed: number, policy: Policy) => Run

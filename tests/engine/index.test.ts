
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { simulate } from '../../src/engine'
import type { Policy } from '../../src/contract'

const policies = ['baseline', 'extra-gate', 'extra-train'] as const

describe('Metro simulation fixtures', () => {
  const fixtures = [
    { policy: 'baseline', file: 'baseline.json' },
    { policy: 'extra-gate', file: 'extra-gate.json' },
    { policy: 'extra-train', file: 'extra-train.json' }
  ] as const

  for (const fixture of fixtures) {
    it(`matches ${fixture.policy} fixture`, () => {
      const expected = JSON.parse(
        readFileSync(`fixtures/${fixture.file}`, 'utf-8')
      )

      expect(simulate(0, fixture.policy)).toEqual(expected)
    })
  }
})

describe('Production simulation verification', () => {
  it('simulates 180 passengers for seeds 1 to 30 under all policies', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const runs = policies.map(policy => simulate(seed, policy))

      for (const run of runs) {
        expect(run.passengers).toHaveLength(180)
        expect(run.metrics.boarded + run.metrics.missed).toBe(180)

        expect(run.metrics.boarded).toBe(
          run.passengers.filter(p => p.boarded !== null).length
        )

        expect(run.passengers.map(p => p.id)).toEqual(
          Array.from({ length: 180 }, (_, i) => i + 1)
        )

        for (const passenger of run.passengers) {
          expect(passenger.arrival).toBeGreaterThanOrEqual(0)
          expect(passenger.arrival).toBeLessThan(420)
          expect(passenger.service).toBeGreaterThanOrEqual(3)
          expect(passenger.service).toBeLessThanOrEqual(8)

          if (passenger.start === null) {
            expect(passenger.gate).toBeNull()
            expect(passenger.platform).toBeNull()
          } else {
            expect(passenger.start).toBeGreaterThanOrEqual(
              passenger.arrival
            )
            expect(passenger.gate).not.toBeNull()
            expect(passenger.gate).toBeGreaterThanOrEqual(1)
            expect(passenger.gate).toBeLessThanOrEqual(run.gates)

            if (passenger.platform !== null) {
              expect(passenger.platform).toBe(
                passenger.start + passenger.service + 5
              )
            }
          }

          if (passenger.boarded !== null) {
            expect(passenger.platform).not.toBeNull()
            expect(passenger.train).not.toBeNull()
            expect(passenger.boarded).toBeGreaterThanOrEqual(
              passenger.platform!
            )

            const train = run.trains.find(
              t => t.id === passenger.train
            )

            expect(train).toBeDefined()
            expect(passenger.boarded).toBeGreaterThanOrEqual(train!.open)
            expect(passenger.boarded).toBeLessThan(train!.close)
            expect((passenger.boarded! - train!.open) % 2).toBe(0)
          } else {
            expect(passenger.train).toBeNull()
          }
        }

        for (const train of run.trains) {
          const trainLoad = run.passengers.filter(
            p => p.train === train.id
          ).length

          expect(trainLoad).toBeLessThanOrEqual(train.capacity)
        }
      }

      const baseline = runs[0]

      for (const run of runs.slice(1)) {
        expect(
          run.passengers.map(p => [p.id, p.arrival, p.service])
        ).toEqual(
          baseline.passengers.map(p => [p.id, p.arrival, p.service])
        )
      }
    }
  })

  it('produces identical results when the same seed and policy are repeated', () => {
    for (const policy of policies) {
      expect(simulate(42, policy)).toEqual(simulate(42, policy))
    }
  })

  it('uses the correct production gate counts', () => {
    expect(simulate(42, 'baseline').gates).toBe(2)
    expect(simulate(42, 'extra-gate').gates).toBe(3)
    expect(simulate(42, 'extra-train').gates).toBe(2)
  })

  it('uses the correct production train schedules', () => {
    expect(simulate(42, 'baseline').trains).toEqual([
      { id: 1, open: 150, close: 180, capacity: 12 },
      { id: 2, open: 340, close: 370, capacity: 12 },
      { id: 3, open: 570, close: 600, capacity: 12 }
    ])

    expect(simulate(42, 'extra-train').trains).toEqual([
      { id: 1, open: 150, close: 180, capacity: 12 },
      { id: 2, open: 340, close: 370, capacity: 12 },
      { id: 4, open: 455, close: 485, capacity: 12 },
      { id: 3, open: 570, close: 600, capacity: 12 }
    ])
  })

  it('is independent of policy execution order', () => {
    const baselineFirst = simulate(42, 'baseline')
    simulate(42, 'extra-gate')
    simulate(42, 'extra-train')

    const baselineLast = simulate(42, 'baseline')

    expect(baselineLast).toEqual(baselineFirst)
  })
})

describe('Input validation', () => {
  it.each([-1, 1.5, 4294967296, NaN, Infinity])(
    'rejects invalid seed %s',
    seed => {
      expect(() => simulate(seed, 'baseline')).toThrow(RangeError)
    }
  )

  it('accepts the maximum valid seed', () => {
    expect(() => simulate(4294967295, 'baseline')).not.toThrow()
  })

  it('rejects an invalid policy', () => {
    expect(() => simulate(42, 'invalid' as Policy)).toThrow(RangeError)
  })
})



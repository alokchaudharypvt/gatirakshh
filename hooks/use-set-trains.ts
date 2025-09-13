"use client"

import { useState, useCallback } from "react"

interface Train {
  id: string
  name: string
  type: "Express" | "Passenger" | "Freight"
  position: [number, number]
  destination: string
  speed: number
  delay: number
  status: "running" | "stopped" | "delayed"
  priority: number
  isHeld: boolean
  holdUntil?: number
  route: string[]
  nextStation: string
  estimatedArrival: string
}

export function useSetTrains() {
  const [trains, setTrainsState] = useState<Train[]>([])

  const setTrains = useCallback((updater: Train[] | ((prev: Train[]) => Train[])) => {
    if (typeof updater === "function") {
      setTrainsState(updater)
    } else {
      setTrainsState(updater)
    }
  }, [])

  return { trains, setTrains }
}

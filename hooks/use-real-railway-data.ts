"use client"

import { useState, useEffect } from "react"

interface Station {
  id: string
  name: string
  code: string
  coordinates: [number, number]
  zone: string
  platforms: number
  isJunction: boolean
}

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

export function useRealRailwayData() {
  const [stations, setStations] = useState<Station[]>([])
  const [trains, setTrains] = useState<Train[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadRealData = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const [stationsResponse, trainsResponse] = await Promise.all([
          fetch("/data/stations.json"),
          fetch("/data/indian-railways-trains.json"),
        ])

        if (!stationsResponse.ok || !trainsResponse.ok) {
          throw new Error("Failed to load railway data files")
        }

        const stationsData = await stationsResponse.json()
        const trainsData = await trainsResponse.json()

        if (!Array.isArray(stationsData) || !Array.isArray(trainsData)) {
          throw new Error("Invalid data format - expected arrays")
        }

        // Process stations data
        const processedStations: Station[] = stationsData.slice(0, 200).map((station: any, index: number) => ({
          id: `station-${index}`,
          name: station.name || `Station ${index + 1}`,
          code: station.code || `ST${String(index + 1).padStart(3, "0")}`,
          coordinates: [
            Number.parseFloat(station.latitude) || 20 + Math.random() * 15,
            Number.parseFloat(station.longitude) || 70 + Math.random() * 20,
          ] as [number, number],
          zone: station.zone || "Unknown",
          platforms: station.platforms || Math.floor(Math.random() * 8) + 2,
          isJunction: station.isJunction || Math.random() > 0.8,
        }))

        // Process trains data - create moving trains from the train data
        const processedTrains: Train[] = trainsData.slice(0, 100).map((train: any, index: number) => {
          const trainTypes: Train["type"][] = ["Express", "Passenger", "Freight"]
          const statuses: Train["status"][] = ["running", "stopped", "delayed"]
          const type = trainTypes[index % trainTypes.length]
          const status = statuses[Math.floor(Math.random() * statuses.length)]

          // Get random station for positioning
          const randomStation = processedStations[Math.floor(Math.random() * processedStations.length)]

          return {
            id: `train-${index}`,
            name: train.name || `${type} ${index + 1}`,
            type,
            position: randomStation
              ? randomStation.coordinates
              : ([20 + Math.random() * 15, 70 + Math.random() * 20] as [number, number]),
            destination: train.destination || `Station ${Math.floor(Math.random() * 100) + 1}`,
            speed: status === "stopped" ? 0 : Math.floor(Math.random() * 120) + 20,
            delay: Math.floor(Math.random() * 30),
            status,
            priority: Math.floor(Math.random() * 5) + 1,
            isHeld: false,
            route: train.route || [`ST${String(Math.floor(Math.random() * 100) + 1).padStart(3, "0")}`],
            nextStation: `Station ${Math.floor(Math.random() * 100) + 1}`,
            estimatedArrival: new Date(Date.now() + Math.random() * 3600000).toLocaleTimeString(),
          }
        })

        setStations(processedStations)
        setTrains(processedTrains)

        console.log("[v0] Successfully loaded real railway data:", {
          stations: processedStations.length,
          trains: processedTrains.length,
        })
      } catch (error) {
        console.error("[v0] Failed to load real data:", error)

        // Fallback to mock data
        const mockStations: Station[] = Array.from({ length: 100 }, (_, i) => ({
          id: `station-${i}`,
          name: `Station ${i + 1}`,
          code: `ST${String(i + 1).padStart(3, "0")}`,
          coordinates: [20 + Math.random() * 15, 70 + Math.random() * 20] as [number, number],
          zone: ["Northern", "Western", "Eastern", "Southern", "Central"][Math.floor(Math.random() * 5)],
          platforms: Math.floor(Math.random() * 8) + 2,
          isJunction: Math.random() > 0.8,
        }))

        const mockTrains: Train[] = Array.from({ length: 50 }, (_, i) => {
          const types: Train["type"][] = ["Express", "Passenger", "Freight"]
          const statuses: Train["status"][] = ["running", "stopped", "delayed"]
          const type = types[Math.floor(Math.random() * types.length)]
          const status = statuses[Math.floor(Math.random() * statuses.length)]

          return {
            id: `train-${i}`,
            name: `${type} ${i + 1}`,
            type,
            position: [20 + Math.random() * 15, 70 + Math.random() * 20] as [number, number],
            destination: `Station ${Math.floor(Math.random() * 100) + 1}`,
            speed: status === "stopped" ? 0 : Math.floor(Math.random() * 120) + 20,
            delay: Math.floor(Math.random() * 30),
            status,
            priority: Math.floor(Math.random() * 5) + 1,
            isHeld: false,
            route: [`ST${String(Math.floor(Math.random() * 100) + 1).padStart(3, "0")}`],
            nextStation: `Station ${Math.floor(Math.random() * 100) + 1}`,
            estimatedArrival: new Date(Date.now() + Math.random() * 3600000).toLocaleTimeString(),
          }
        })

        setStations(mockStations)
        setTrains(mockTrains)
        setError("Using mock data - real data files not found")
      } finally {
        setIsLoading(false)
      }
    }

    loadRealData()
  }, [])

  return { stations, trains, isLoading, error, setError }
}

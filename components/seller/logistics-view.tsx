"use client"

import { useState } from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CouriersPanel } from "@/components/seller/couriers-panel"
import { ReadyToShip } from "@/components/seller/ready-to-ship"
import { ShipmentsPanel } from "@/components/seller/shipments-panel"

export function LogisticsView() {
  const [tab, setTab] = useState("ready")
  // Bumped when a delivery is arranged so the Shipments tab refetches.
  const [shipmentsKey, setShipmentsKey] = useState(0)

  return (
    <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
      <TabsList>
        <TabsTrigger value="ready">Ready to ship</TabsTrigger>
        <TabsTrigger value="shipments">Shipments</TabsTrigger>
        <TabsTrigger value="couriers">Couriers</TabsTrigger>
      </TabsList>
      <TabsContent value="ready">
        <ReadyToShip
          onShipped={() => {
            setShipmentsKey((k) => k + 1)
            setTab("shipments")
          }}
        />
      </TabsContent>
      <TabsContent value="shipments">
        <ShipmentsPanel refreshKey={shipmentsKey} />
      </TabsContent>
      <TabsContent value="couriers">
        <CouriersPanel />
      </TabsContent>
    </Tabs>
  )
}

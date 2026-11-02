"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PurchaseOrders } from "@/components/seller/purchase-orders"
import { StockLedger } from "@/components/seller/stock-ledger"
import { SuppliersPanel } from "@/components/seller/suppliers-panel"

export function ProcurementView() {
  return (
    <Tabs defaultValue="orders">
      <TabsList>
        <TabsTrigger value="orders">Purchase orders</TabsTrigger>
        <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
        <TabsTrigger value="ledger">Stock ledger</TabsTrigger>
      </TabsList>
      <TabsContent value="orders">
        <PurchaseOrders />
      </TabsContent>
      <TabsContent value="suppliers">
        <SuppliersPanel />
      </TabsContent>
      <TabsContent value="ledger">
        <StockLedger />
      </TabsContent>
    </Tabs>
  )
}

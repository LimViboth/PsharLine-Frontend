"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { Banknote, LoaderCircle, MapPin, QrCode } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { ProductVisual } from "@/components/shared/product-visual"
import { QueryState } from "@/components/shared/query-state"
import { useShop } from "@/components/shop/shop-provider"
import { api, useApi } from "@/lib/api"
import { money } from "@/lib/format"
import type { Product } from "@/lib/types"
import { cn, errorMessage } from "@/lib/utils"

type Payment = "cod" | "khqr"
type PublicConfig = { khqr: boolean; cod: boolean; deliveryFee: number }

const METHODS = [
  { value: "cod", label: "Cash on delivery", hint: "Pay the courier when it arrives", icon: Banknote },
  { value: "khqr", label: "KHQR", hint: "Scan with any Bakong-enabled bank app", icon: QrCode },
] as const

const isPayment = (v: unknown): v is Payment => METHODS.some((m) => m.value === v)

export function CheckoutForm() {
  const sp = useSearchParams()
  const { shop, products } = useShop()
  const config = useApi<PublicConfig>("/api/config")

  const product = products.find((p) => String(p.id) === sp.get("product"))
  const size = product?.sizes.find((s) => s === sp.get("size")) ?? product?.sizes[0]
  const color = product?.colors.find((c) => c.name === sp.get("color"))?.name ?? product?.colors[0].name
  const qty = product ? Math.min(Math.max(Number(sp.get("qty")) || 1, 1), Math.max(product.stock, 1)) : 1

  if (!product || !size || !color || product.stock === 0) {
    return (
      <div className="space-y-4 py-16 text-center text-sm text-muted-foreground">
        <p>We couldn&apos;t find that item. It may be sold out.</p>
        <Link href={`/shop/${shop.slug}`} className="text-primary underline underline-offset-4">
          Back to the shop
        </Link>
      </div>
    )
  }

  return (
    <QueryState loading={config.loading} error={config.error} onRetry={config.reload} skeletonClassName="h-96 w-full">
      {config.data && (
        <CheckoutBody cfg={config.data} slug={shop.slug} product={product} size={size} color={color} qty={qty} />
      )}
    </QueryState>
  )
}

function CheckoutBody({
  cfg,
  slug,
  product,
  size,
  color,
  qty,
}: {
  cfg: PublicConfig
  slug: string
  product: Product
  size: string
  color: string
  qty: number
}) {
  const router = useRouter()
  const [chosen, setChosen] = useState<Payment | null>(null)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const available = METHODS.filter((m) => cfg[m.value])
  const payment = chosen && cfg[chosen] ? chosen : available[0]?.value
  const subtotal = product.price * qty
  const total = subtotal + cfg.deliveryFee

  function useCurrentLocation() {
    setLocationError(null)
    if (!("geolocation" in navigator)) {
      setLocationError("Location is not supported on this device.")
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        setCoords({ lat: c.latitude, lng: c.longitude })
        setLocating(false)
      },
      () => {
        setLocationError("Couldn't get your location. Please type your address instead.")
        setLocating(false)
      },
      { timeout: 8000 }
    )
  }

  async function placeOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!payment) return
    setError(null)
    setSubmitting(true)
    const f = new FormData(e.currentTarget)
    try {
      const { code } = await api<{ code: string }>(`/api/shops/${slug}/orders`, {
        method: "POST",
        body: {
          customer: {
            name: f.get("name"),
            phone: f.get("phone"),
            telegram: String(f.get("telegram") ?? "") || undefined,
          },
          address: f.get("address"),
          latitude: coords?.lat,
          longitude: coords?.lng,
          paymentMethod: payment,
          items: [{ productId: product.id, size, color, quantity: qty }],
        },
      })
      router.push(`/shop/${slug}/order/${code}`)
    } catch (err) {
      setError(errorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={placeOrder} className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Delivery details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" name="name" required maxLength={100} autoComplete="name" placeholder="Viboth Lim" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone number</Label>
                <Input id="phone" name="phone" type="tel" required autoComplete="tel" placeholder="012 345 678" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="telegram">Telegram username (optional)</Label>
              <Input id="telegram" name="telegram" maxLength={64} placeholder="@viboth" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                name="address"
                required
                minLength={5}
                maxLength={500}
                rows={3}
                placeholder="House no., street, sangkat, khan, city"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" variant="outline" onClick={useCurrentLocation} disabled={locating}>
                {locating ? <LoaderCircle className="animate-spin" /> : <MapPin />}
                Use my current location
              </Button>
              {coords && (
                <span className="text-sm text-muted-foreground">
                  Pinned: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                </span>
              )}
              {locationError && <span className="text-sm text-destructive">{locationError}</span>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment method</CardTitle>
          </CardHeader>
          <CardContent>
            {available.length === 0 ? (
              <p className="text-sm text-destructive">Ordering is temporarily unavailable. Please try again later.</p>
            ) : (
              <RadioGroup
                value={payment}
                onValueChange={(v) => {
                  if (isPayment(v)) setChosen(v)
                }}
                className="grid gap-3 sm:grid-cols-2"
              >
                {available.map(({ value, label, hint, icon: Icon }) => (
                  <Label
                    key={value}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal transition-colors",
                      payment === value && "border-primary bg-primary/5"
                    )}
                  >
                    <RadioGroupItem value={value} className="mt-1" />
                    <span className="space-y-0.5">
                      <span className="flex items-center gap-1.5 text-sm font-medium">
                        <Icon className="size-4" /> {label}
                      </span>
                      <span className="block text-xs text-muted-foreground">{hint}</span>
                    </span>
                  </Label>
                ))}
              </RadioGroup>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit lg:sticky lg:top-20">
        <CardHeader>
          <CardTitle>Order summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <ProductVisual tone={product.tone} imageUrl={product.imageUrl} className="size-16 shrink-0" />
            <div className="min-w-0 space-y-0.5 text-sm">
              <p className="line-clamp-2 font-medium">{product.name}</p>
              <p className="text-xs text-muted-foreground">
                {color} · {size} · Qty {qty}
              </p>
            </div>
          </div>
          <Separator />
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{money(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd>{money(cfg.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between pt-1 text-base font-semibold">
              <dt>Total</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="h-10 w-full" disabled={submitting || !payment}>
            {submitting && <LoaderCircle className="animate-spin" />}
            Place order
          </Button>
        </CardContent>
      </Card>
    </form>
  )
}

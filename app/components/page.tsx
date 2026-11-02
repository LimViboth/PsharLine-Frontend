import Link from "next/link"
import { Bell, ChevronLeft, Heart, Plus, Trash2 } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { DollarSign } from "lucide-react"

export const metadata = { title: "UI components" }

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      <Card>
        <CardContent className="flex flex-wrap items-center gap-3">{children}</CardContent>
      </Card>
    </section>
  )
}

export default function ComponentsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> All portals
      </Link>
      <PageHeader
        title="UI components"
        description="shadcn/ui primitives and Phsaline shared components, rendered with the three portal accents."
      />

      {(["customer", "seller", "admin"] as const).map((portal) => (
        <div key={portal} data-portal={portal} className="space-y-3">
          <h2 className="text-sm font-medium capitalize">{portal} accent</h2>
          <div className="flex flex-wrap items-center gap-3 rounded-xl border p-4">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">
              <Trash2 /> Delete
            </Button>
            <Button size="icon" aria-label="Add">
              <Plus />
            </Button>
            <Progress value={64} className="w-40" />
            <Switch defaultChecked aria-label="Toggle" />
          </div>
        </div>
      ))}

      <Section title="Badges & status">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        {["pending", "confirmed", "shipping", "delivered", "cancelled", "paid", "overdue"].map((s) => (
          <StatusBadge key={s} status={s} />
        ))}
      </Section>

      <Section title="Form controls">
        <div className="grid w-full gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="g-name">Input</Label>
            <Input id="g-name" placeholder="Viboth Lim" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="g-note">Textarea</Label>
            <Textarea id="g-note" rows={2} placeholder="Delivery note" />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="g-check" defaultChecked />
            <Label htmlFor="g-check">Checkbox</Label>
          </div>
          <RadioGroup defaultValue="khqr" className="flex gap-4">
            <Label className="font-normal">
              <RadioGroupItem value="cod" /> COD
            </Label>
            <Label className="font-normal">
              <RadioGroupItem value="khqr" /> KHQR
            </Label>
          </RadioGroup>
        </div>
      </Section>

      <Section title="Tabs">
        <Tabs defaultValue="a" className="w-full">
          <TabsList>
            <TabsTrigger value="a">Overview</TabsTrigger>
            <TabsTrigger value="b">Orders</TabsTrigger>
            <TabsTrigger value="c">Reports</TabsTrigger>
          </TabsList>
          <TabsContent value="a" className="text-sm text-muted-foreground">
            Overview content.
          </TabsContent>
          <TabsContent value="b" className="text-sm text-muted-foreground">
            Orders content.
          </TabsContent>
          <TabsContent value="c" className="text-sm text-muted-foreground">
            Reports content.
          </TabsContent>
        </Tabs>
      </Section>

      <Section title="Cards, avatars & loading">
        <Card className="w-64">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="size-4" /> Card title
            </CardTitle>
            <CardDescription>Supporting description.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Avatar>
              <AvatarFallback>SP</AvatarFallback>
            </Avatar>
            <Heart className="size-4 text-rose-500" />
          </CardContent>
        </Card>
        <div className="w-64">
          <StatCard label="Revenue" value="$1,234" delta={5.2} icon={DollarSign} />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </Section>
    </div>
  )
}

import { useOrders } from "@/hooks/use-orders";
import { format } from "date-fns";
import { Loader2, Package } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function Orders() {
  const { orders, isLoading } = useOrders();

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-2 font-serif text-3xl font-medium md:text-4xl">Order History</h1>
      <p className="mb-8 text-muted-foreground">Check the status of your recent orders.</p>

      {!orders || orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed p-16 text-center">
          <Package className="h-10 w-10 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No orders yet</h3>
          <p className="text-muted-foreground">You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <Card key={order.id} className="overflow-hidden">
              <CardHeader className="flex flex-col gap-4 space-y-0 sm:flex-row sm:items-center sm:justify-between bg-secondary/20 p-6">
                <div className="space-y-1">
                  <CardTitle className="text-base font-medium">
                    Order #{order.id.toString().padStart(6, '0')}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Placed on {format(new Date(order.createdAt!), "MMMM d, yyyy")}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant={order.status === "placed" ? "default" : "secondary"}>
                    {order.status.toUpperCase()}
                  </Badge>
                  <div className="font-bold text-lg">
                    ${Number(order.totalAmount).toFixed(2)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <Package className="h-4 w-4" />
                  <span>Standard Shipping</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

import { useCart } from "@/hooks/use-cart";
import { useOrders } from "@/hooks/use-orders";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Loader2, Trash2, Plus, Minus, ArrowRight } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Cart() {
  const { cartItems, isLoading, updateQuantity, removeFromCart, subtotal, clearCart } = useCart();
  const { createOrder, isCreatingOrder } = useOrders();
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="mb-4 rounded-full bg-secondary p-6">
          <Loader2 className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="mb-2 font-serif text-2xl font-medium">Your cart is empty</h2>
        <p className="mb-8 text-muted-foreground">Looks like you haven't added anything yet.</p>
        <Link href="/">
          <Button size="lg">Start Shopping</Button>
        </Link>
      </div>
    );
  }

  const handleCheckout = () => {
    if (!user) {
      setLocation("/login");
      return;
    }
    createOrder();
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 font-serif text-3xl font-medium md:text-4xl">Shopping Cart</h1>
      
      <div className="grid gap-12 lg:grid-cols-3">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b">
            <span className="text-sm font-medium">{cartItems.length} Items</span>
            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive/90" onClick={() => clearCart()}>
              Clear Cart
            </Button>
          </div>
          
          {cartItems.map((item) => (
            <div key={item.id} className="flex gap-4 sm:gap-6 py-4">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-md border bg-secondary/30 sm:h-32 sm:w-32">
                <img
                  src={item.product.imageUrl || "https://placehold.co/200x200/png?text=Product"}
                  alt={item.product.name}
                  className="h-full w-full object-cover object-center"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-medium text-foreground">
                      <Link href={`/product/${item.product.id}`} className="hover:underline">
                        {item.product.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.product.description.substring(0, 50)}...</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${Number(item.product.price).toFixed(2)}</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center rounded-md border">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-none"
                      onClick={() => updateQuantity({ id: item.id, quantity: Math.max(1, item.quantity - 1) })}
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <div className="flex h-8 w-10 items-center justify-center text-sm font-medium">
                      {item.quantity}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-none"
                      onClick={() => updateQuantity({ id: item.id, quantity: item.quantity + 1 })}
                      disabled={item.quantity >= Number(item.product.stock)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => removeFromCart(item.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Remove</span>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-medium">Order Summary</h2>
            
            <div className="mt-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              
              <Separator />
              
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
            </div>

            <Button 
              className="mt-8 w-full h-12 text-base" 
              onClick={handleCheckout} 
              disabled={isCreatingOrder}
            >
              {isCreatingOrder ? "Processing..." : user ? "Checkout" : "Login to Checkout"}
              {!isCreatingOrder && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
            
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Secure checkout powered by Stripe.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

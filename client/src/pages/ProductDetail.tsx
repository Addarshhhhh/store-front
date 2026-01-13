import { useRoute } from "wouter";
import { useProduct } from "@/hooks/use-products";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Separator } from "@/components/ui/separator";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const id = Number(params?.id);
  const { data: product, isLoading, error } = useProduct(id);
  const { addToCart, isAdding } = useCart();
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-12 lg:grid-cols-2">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-xl text-muted-foreground">Product not found</p>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart({ productId: product.id, quantity });
  };

  const isOutOfStock = Number(product.stock) <= 0;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        
        {/* Product Image */}
        <div className="overflow-hidden rounded-2xl bg-secondary/30">
          {/* Placeholder: use real image or placeholder */}
          <img 
            src={product.imageUrl || "https://placehold.co/600x600/png?text=Product"} 
            alt={product.name}
            className="h-full w-full object-cover object-center transition-transform hover:scale-105 duration-700"
          />
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-center space-y-8">
          <div className="space-y-4">
            {isOutOfStock && (
              <Badge variant="destructive" className="w-fit">Out of Stock</Badge>
            )}
            <h1 className="font-serif text-4xl font-medium tracking-tight md:text-5xl">
              {product.name}
            </h1>
            <p className="text-2xl font-medium text-primary">
              ${Number(product.price).toFixed(2)}
            </p>
          </div>

          <Separator />

          <p className="text-lg leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          <div className="space-y-6 pt-4">
            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Quantity</span>
              <div className="flex items-center rounded-lg border bg-background">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-10 w-10 rounded-none rounded-l-lg hover:bg-transparent"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || isOutOfStock}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <div className="flex h-10 w-10 items-center justify-center border-x text-sm font-medium">
                  {quantity}
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-10 w-10 rounded-none rounded-r-lg hover:bg-transparent"
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={quantity >= Number(product.stock) || isOutOfStock}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <Button 
              size="lg" 
              className="w-full text-lg h-14"
              onClick={handleAddToCart}
              disabled={isAdding || isOutOfStock}
            >
              <ShoppingBag className="mr-2 h-5 w-5" />
              {isAdding ? "Adding..." : isOutOfStock ? "Unavailable" : "Add to Cart"}
            </Button>
            
            <p className="text-center text-xs text-muted-foreground">
              Free shipping on orders over $100. Returns accepted within 30 days.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

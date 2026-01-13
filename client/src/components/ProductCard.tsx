import { type Product } from "@shared/schema";
import { Link } from "wouter";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { Plus } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isAdding } = useCart();

  return (
    <Card className="group overflow-hidden border-none shadow-none hover:shadow-lg transition-all duration-300">
      <Link href={`/product/${product.id}`} className="block overflow-hidden rounded-t-lg bg-secondary/50 relative aspect-[4/5]">
        {/* Placeholder logic: Use placeholder.co if invalid URL or ensure valid URL */}
        <img 
          src={product.imageUrl || "https://placehold.co/600x800/png?text=Product"} 
          alt={product.name}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {Number(product.stock) <= 0 && (
          <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
            <span className="bg-background px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-sm">
              Out of Stock
            </span>
          </div>
        )}
      </Link>
      
      <CardContent className="pt-4">
        <div className="mb-2 flex items-start justify-between">
          <Link href={`/product/${product.id}`} className="block">
            <h3 className="font-serif text-lg font-medium text-foreground group-hover:underline decoration-1 underline-offset-4">
              {product.name}
            </h3>
          </Link>
          <p className="font-medium text-foreground">${Number(product.price).toFixed(2)}</p>
        </div>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {product.description}
        </p>
      </CardContent>
      
      <CardFooter>
        <Button 
          className="w-full gap-2" 
          disabled={isAdding || Number(product.stock) <= 0}
          onClick={() => addToCart({ productId: product.id, quantity: 1 })}
        >
          <Plus className="h-4 w-4" />
          {isAdding ? "Adding..." : "Add to Cart"}
        </Button>
      </CardFooter>
    </Card>
  );
}

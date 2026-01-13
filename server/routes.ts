import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth setup
  setupAuth(app);

  // Products
  app.get(api.products.list.path, async (req, res) => {
    const products = await storage.getProducts();
    res.json(products);
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  });

  // Cart
  app.get(api.cart.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const items = await storage.getCartItems(req.user!.id);
    res.json(items);
  });

  app.post(api.cart.add.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { productId, quantity } = api.cart.add.input.parse(req.body);
    const item = await storage.addToCart(req.user!.id, productId, quantity);
    res.json(item);
  });

  app.patch(api.cart.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { quantity } = api.cart.update.input.parse(req.body);
    const item = await storage.updateCartItem(Number(req.params.id), quantity);
    res.json(item);
  });

  app.delete(api.cart.remove.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    await storage.removeFromCart(Number(req.params.id));
    res.sendStatus(204);
  });

  app.delete(api.cart.clear.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    await storage.clearCart(req.user!.id);
    res.sendStatus(204);
  });

  // Orders
  app.post(api.orders.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    // Get cart items to calculate total and verify stock
    const cartItems = await storage.getCartItems(req.user!.id);
    if (cartItems.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // Verify stock first
    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${item.product.name}` });
      }
    }

    let total = 0;
    const orderItemsData = [];

    for (const item of cartItems) {
      const price = Number(item.product.price);
      total += price * item.quantity;
      orderItemsData.push({
        productId: item.productId,
        quantity: item.quantity,
        price: item.product.price
      });
      
      // Reduce stock
      await storage.updateProduct(item.product.id, { stock: item.product.stock - item.quantity });
    }

    const order = await storage.createOrder(req.user!.id, total.toString(), orderItemsData);
    
    // Clear cart
    await storage.clearCart(req.user!.id);

    res.status(201).json(order);
  });

  app.get(api.orders.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const orders = await storage.getOrders(req.user!.id);
    res.json(orders);
  });

  // Seed data if empty
  const existingProducts = await storage.getProducts();
  if (existingProducts.length === 0) {
    await storage.createProduct({
      name: "Wireless Headphones",
      description: "High quality wireless headphones with noise cancellation.",
      price: "199.99",
      imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
      stock: 50
    });
    await storage.createProduct({
      name: "Smart Watch",
      description: "Fitness tracker and smart notifications on your wrist.",
      price: "149.50",
      imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
      stock: 30
    });
    await storage.createProduct({
      name: "Laptop Backpack",
      description: "Durable backpack with laptop compartment and USB charging port.",
      price: "49.99",
      imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62",
      stock: 100
    });
    await storage.createProduct({
      name: "Mechanical Keyboard",
      description: "RGB mechanical keyboard with blue switches.",
      price: "89.00",
      imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b91a05c",
      stock: 20
    });
  }

  return httpServer;
}

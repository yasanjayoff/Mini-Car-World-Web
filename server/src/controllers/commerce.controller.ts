import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Cart, Order, Payment, Product, Review, SiteSettings, Wishlist } from '../models/index.js';
import type { IOrderItemSnapshot, PaymentMethod } from '../models/Order.js';
import {
  formatPayHereAmount,
  generatePayHereCheckoutHash,
  getPayHereCheckoutUrl,
  verifyPayHereNotifySignature,
} from '../services/payhere.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { stripAllHtml } from '../utils/htmlSanitizer.js';
import { generateOrderRef } from '../utils/orderRef.js';

function calcUnitPrice(price: number, discountPercent: number): number {
  if (!discountPercent || discountPercent <= 0) return Math.round(price);
  const clamped = Math.min(Math.max(discountPercent, 0), 95);
  return Math.round(price * (1 - clamped / 100));
}

async function getDeliveryRules() {
  const settings = await SiteSettings.findOne({ key: 'default' }).lean();
  return {
    flatFeeLkr: settings?.deliveryFeeRules?.flatFeeLkr ?? 450,
    freeDeliveryThresholdLkr: settings?.deliveryFeeRules?.freeDeliveryThresholdLkr ?? 15000,
    paymentMethods: settings?.paymentMethods ?? {
      codEnabled: true,
      bankTransferEnabled: true,
      payhereEnabled: true,
    },
    bankDetails: settings?.bankDetails ?? null,
  };
}

async function buildServerCartView(rawItems: Array<{ productId: string; quantity: number }>) {
  const validIds = rawItems
    .map((i) => i.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  const products = await Product.find({ _id: { $in: validIds }, isActive: true })
    .populate('brand', 'name slug')
    .lean();
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const rules = await getDeliveryRules();

  const lines: Array<{
    productId: string;
    name: string;
    slug: string;
    brandName: string;
    scale: string;
    imageUrl: string;
    stock: number;
    unitPrice: number;
    discountPercent: number;
    finalUnitPrice: number;
    quantity: number;
    lineTotal: number;
  }> = [];

  let subtotal = 0;
  let discountTotal = 0;

  for (const raw of rawItems) {
    const prod = productMap.get(raw.productId);
    if (!prod || prod.stock <= 0) continue;
    const qty = Math.min(Math.max(1, Math.floor(raw.quantity)), prod.stock);
    const finalUnit = calcUnitPrice(prod.price, prod.discountPercent);
    const lineOriginal = prod.price * qty;
    const lineTotal = finalUnit * qty;

    subtotal += lineTotal;
    discountTotal += Math.max(0, lineOriginal - lineTotal);

    lines.push({
      productId: prod._id.toString(),
      name: prod.name,
      slug: prod.slug,
      brandName: (prod.brand as { name?: string })?.name ?? 'Collector',
      scale: prod.scale,
      imageUrl: prod.images[0]?.url ?? '/images/placeholders/diecast-studio.svg',
      stock: prod.stock,
      unitPrice: prod.price,
      discountPercent: prod.discountPercent,
      finalUnitPrice: finalUnit,
      quantity: qty,
      lineTotal,
    });
  }

  const deliveryFee =
    lines.length === 0 ? 0 : subtotal >= rules.freeDeliveryThresholdLkr ? 0 : rules.flatFeeLkr;

  return {
    items: lines,
    summary: {
      subtotal,
      discountTotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      freeDeliveryThresholdLkr: rules.freeDeliveryThresholdLkr,
    },
  };
}

export async function quoteGuestCart(req: Request, res: Response): Promise<void> {
  const { items } = req.body as { items: Array<{ productId: string; quantity: number }> };
  const view = await buildServerCartView(items);
  sendSuccess(res, view, 'Cart totals calculated');
}

export async function getMyCart(req: Request, res: Response): Promise<void> {
  const cart = await Cart.findOne({ user: req.user!.id }).lean();
  const rawItems = (cart?.items ?? []).map((i) => ({
    productId: i.product.toString(),
    quantity: i.quantity,
  }));
  const view = await buildServerCartView(rawItems);
  sendSuccess(res, view, 'Cart fetched');
}

export async function addCartItem(req: Request, res: Response): Promise<void> {
  const { productId, quantity } = req.body as { productId: string; quantity: number };
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid product ID');
  }

  const product = await Product.findOne({ _id: productId, isActive: true }).lean();
  if (!product) throw new ApiError(404, 'Product not found');
  if (product.stock < 1) throw new ApiError(409, 'Product is out of stock');

  const cart =
    (await Cart.findOne({ user: req.user!.id })) ?? new Cart({ user: req.user!.id, items: [] });
  const existing = cart.items.find((i) => i.product.toString() === productId);
  const nextQty = Math.min((existing?.quantity ?? 0) + quantity, product.stock);

  if (existing) {
    existing.quantity = nextQty;
  } else {
    cart.items.push({ product: new mongoose.Types.ObjectId(productId), quantity: nextQty });
  }
  await cart.save();

  const view = await buildServerCartView(
    cart.items.map((i) => ({ productId: i.product.toString(), quantity: i.quantity })),
  );
  sendSuccess(res, view, 'Cart updated');
}

export async function updateCartItem(req: Request, res: Response): Promise<void> {
  const productId = String(req.params.productId ?? '');
  const { quantity } = req.body as { quantity: number };
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid product ID');
  }

  const cart = await Cart.findOne({ user: req.user!.id });
  if (!cart) {
    sendSuccess(res, await buildServerCartView([]), 'Cart updated');
    return;
  }

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
  } else {
    const product = await Product.findOne({ _id: productId, isActive: true }).lean();
    if (!product) throw new ApiError(404, 'Product not found');
    const capped = Math.min(quantity, Math.max(1, product.stock));
    const item = cart.items.find((i) => i.product.toString() === productId);
    if (item) {
      item.quantity = capped;
    } else if (product.stock > 0) {
      cart.items.push({ product: new mongoose.Types.ObjectId(productId), quantity: capped });
    }
  }
  await cart.save();

  const view = await buildServerCartView(
    cart.items.map((i) => ({ productId: i.product.toString(), quantity: i.quantity })),
  );
  sendSuccess(res, view, 'Cart updated');
}

export async function removeCartItem(req: Request, res: Response): Promise<void> {
  const productId = String(req.params.productId ?? '');
  const cart = await Cart.findOne({ user: req.user!.id });
  if (cart) {
    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    await cart.save();
  }
  const view = await buildServerCartView(
    (cart?.items ?? []).map((i) => ({ productId: i.product.toString(), quantity: i.quantity })),
  );
  sendSuccess(res, view, 'Item removed from cart');
}

export async function mergeGuestCart(req: Request, res: Response): Promise<void> {
  const { items } = req.body as { items: Array<{ productId: string; quantity: number }> };
  const cart =
    (await Cart.findOne({ user: req.user!.id })) ?? new Cart({ user: req.user!.id, items: [] });

  const validIds = items
    .map((i) => i.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));
  const products = await Product.find({ _id: { $in: validIds }, isActive: true }).lean();
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  for (const guestItem of items) {
    const product = productMap.get(guestItem.productId);
    if (!product || product.stock <= 0) continue;

    const existing = cart.items.find((i) => i.product.toString() === guestItem.productId);
    const combined = (existing?.quantity ?? 0) + guestItem.quantity;
    const capped = Math.min(combined, product.stock);

    if (existing) {
      existing.quantity = capped;
    } else {
      cart.items.push({
        product: new mongoose.Types.ObjectId(guestItem.productId),
        quantity: capped,
      });
    }
  }

  await cart.save();
  const view = await buildServerCartView(
    cart.items.map((i) => ({ productId: i.product.toString(), quantity: i.quantity })),
  );
  sendSuccess(res, view, 'Guest cart merged');
}

export async function getMyWishlist(req: Request, res: Response): Promise<void> {
  const wishlist = await Wishlist.findOne({ user: req.user!.id })
    .populate({
      path: 'products',
      match: { isActive: true },
      populate: { path: 'brand', select: 'name slug' },
    })
    .lean();

  sendSuccess(res, wishlist?.products ?? [], 'Wishlist fetched');
}

export async function addWishlistItem(req: Request, res: Response): Promise<void> {
  const { productId } = req.body as { productId: string };
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid product ID');
  }
  await Wishlist.findOneAndUpdate(
    { user: req.user!.id },
    { $addToSet: { products: new mongoose.Types.ObjectId(productId) } },
    { upsert: true, new: true },
  );
  await getMyWishlist(req, res);
}

export async function removeWishlistItem(req: Request, res: Response): Promise<void> {
  const productId = String(req.params.productId ?? '');
  if (mongoose.Types.ObjectId.isValid(productId)) {
    await Wishlist.findOneAndUpdate(
      { user: req.user!.id },
      { $pull: { products: new mongoose.Types.ObjectId(productId) } },
    );
  }
  await getMyWishlist(req, res);
}

export async function createOrder(req: Request, res: Response): Promise<void> {
  const idempotencyKey = req.get('idempotency-key')?.trim() || null;
  if (idempotencyKey) {
    const existingOrder = await Order.findOne({
      customer: req.user!.id,
      idempotencyKey,
    }).lean();
    if (existingOrder) {
      sendSuccess(res, { order: existingOrder, payherePayload: null }, 'Order already created');
      return;
    }
  }

  const { deliveryAddress, orderNotes, paymentMethod } = req.body as {
    deliveryAddress: {
      fullName: string;
      email: string;
      phone: string;
      line1: string;
      city: string;
      postalCode: string;
    };
    orderNotes: string;
    paymentMethod: PaymentMethod;
  };

  const rules = await getDeliveryRules();
  if (paymentMethod === 'cod' && !rules.paymentMethods.codEnabled) {
    throw new ApiError(400, 'Cash on Delivery is currently disabled');
  }
  if (paymentMethod === 'bank_transfer' && !rules.paymentMethods.bankTransferEnabled) {
    throw new ApiError(400, 'Bank Transfer is currently disabled');
  }
  if (paymentMethod === 'payhere' && !rules.paymentMethods.payhereEnabled) {
    throw new ApiError(400, 'PayHere online payment is currently disabled');
  }

  const cart = await Cart.findOne({ user: req.user!.id }).lean();
  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Your cart is empty');
  }

  // Atomically reserve stock item-by-item, compensating if any item has insufficient stock
  const decremented: Array<{ productId: mongoose.Types.ObjectId; quantity: number }> = [];
  const snapshots: IOrderItemSnapshot[] = [];
  let subtotal = 0;
  let discountTotal = 0;

  try {
    for (const cartItem of cart.items) {
      const updatedProd = await Product.findOneAndUpdate(
        {
          _id: cartItem.product,
          isActive: true,
          stock: { $gte: cartItem.quantity },
        },
        {
          $inc: { stock: -cartItem.quantity, soldCount: cartItem.quantity },
        },
        { new: true },
      ).lean();

      if (!updatedProd) {
        throw new ApiError(
          409,
          'One or more items in your cart do not have sufficient stock remaining.',
        );
      }

      decremented.push({ productId: cartItem.product, quantity: cartItem.quantity });

      const finalUnit = calcUnitPrice(updatedProd.price, updatedProd.discountPercent);
      const lineTotal = finalUnit * cartItem.quantity;
      const lineOrig = updatedProd.price * cartItem.quantity;

      subtotal += lineTotal;
      discountTotal += Math.max(0, lineOrig - lineTotal);

      snapshots.push({
        product: updatedProd._id,
        name: updatedProd.name,
        slug: updatedProd.slug,
        image: updatedProd.images[0]?.url ?? '/images/placeholders/diecast-studio.svg',
        scale: updatedProd.scale,
        unitPrice: updatedProd.price,
        discountPercent: updatedProd.discountPercent,
        finalUnitPrice: finalUnit,
        quantity: cartItem.quantity,
        lineTotal,
      });
    }
  } catch (err) {
    // Rollback stock for any already-decremented items in this batch
    for (const item of decremented) {
      await Product.updateOne(
        { _id: item.productId },
        { $inc: { stock: item.quantity, soldCount: -item.quantity } },
      );
    }
    throw err;
  }

  const deliveryFee = subtotal >= rules.freeDeliveryThresholdLkr ? 0 : rules.flatFeeLkr;
  const total = subtotal + deliveryFee;

  let orderRef = generateOrderRef();
  while (await Order.exists({ orderRef })) {
    orderRef = generateOrderRef();
  }

  const order = await Order.create({
    orderRef,
    customer: req.user!.id,
    items: snapshots,
    deliveryAddress: {
      fullName: stripAllHtml(deliveryAddress.fullName),
      email: deliveryAddress.email.toLowerCase(),
      phone: stripAllHtml(deliveryAddress.phone),
      line1: stripAllHtml(deliveryAddress.line1),
      city: stripAllHtml(deliveryAddress.city),
      postalCode: stripAllHtml(deliveryAddress.postalCode),
    },
    orderNotes: stripAllHtml(orderNotes),
    subtotal,
    deliveryFee,
    discountTotal,
    total,
    paymentMethod,
    paymentStatus: 'Unpaid',
    orderStatus: 'Pending',
    statusHistory: [
      {
        status: 'Pending',
        note: `Order created (${paymentMethod})`,
        updatedBy: new mongoose.Types.ObjectId(req.user!.id),
        changedAt: new Date(),
      },
    ],
    idempotencyKey,
  });

  await Payment.create({
    order: order._id,
    orderRef: order.orderRef,
    provider: paymentMethod,
    amount: total,
    currency: 'LKR',
    status: 'Pending',
  });

  // Clear customer's server cart after order creation
  await Cart.updateOne({ user: req.user!.id }, { $set: { items: [] } });

  let payherePayload: Record<string, string> | null = null;
  if (paymentMethod === 'payhere') {
    const merchantId = env.PAYHERE_MERCHANT_ID || 'SANDBOX_UNCONFIGURED';
    const merchantSecret = env.PAYHERE_MERCHANT_SECRET || 'SANDBOX_UNCONFIGURED';
    const hash = generatePayHereCheckoutHash({
      merchantId,
      merchantSecret,
      orderRef: order.orderRef,
      amount: total,
      currency: 'LKR',
    });

    const nameParts = deliveryAddress.fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || 'Customer';
    const lastName = nameParts.slice(1).join(' ') || 'Collector';

    payherePayload = {
      checkoutUrl: getPayHereCheckoutUrl(),
      sandboxConfigured: String(Boolean(env.PAYHERE_MERCHANT_ID && env.PAYHERE_MERCHANT_SECRET)),
      merchant_id: merchantId,
      return_url: `${env.CLIENT_PUBLIC_URL}/order-confirmation/${order.orderRef}`,
      cancel_url: `${env.CLIENT_PUBLIC_URL}/order-confirmation/${order.orderRef}?cancelled=true`,
      notify_url: `${env.SERVER_PUBLIC_URL}/api/payments/payhere/notify`,
      order_id: order.orderRef,
      items: snapshots
        .map((s) => `${s.name} x${s.quantity}`)
        .join(', ')
        .slice(0, 120),
      currency: 'LKR',
      amount: formatPayHereAmount(total),
      first_name: firstName,
      last_name: lastName,
      email: deliveryAddress.email,
      phone: deliveryAddress.phone,
      address: deliveryAddress.line1,
      city: deliveryAddress.city,
      country: 'Sri Lanka',
      hash,
    };
  }

  sendSuccess(res, { order, payherePayload }, 'Order placed successfully', 201);
}

/**
 * Server-to-server PayHere payment notification webhook.
 * Never trusts browser return URLs. Verifies MD5 signature, merchant ID, currency, and exact amount.
 */
export async function handlePayHereNotify(req: Request, res: Response): Promise<void> {
  const payload = req.body as {
    merchant_id?: string;
    order_id?: string;
    payment_id?: string;
    payhere_amount?: string;
    payhere_currency?: string;
    status_code?: string;
    md5sig?: string;
  };

  if (
    !payload.merchant_id ||
    !payload.order_id ||
    !payload.payhere_amount ||
    !payload.payhere_currency ||
    !payload.status_code ||
    !payload.md5sig
  ) {
    throw new ApiError(400, 'Incomplete PayHere notification payload');
  }

  const validSig = verifyPayHereNotifySignature({
    merchant_id: payload.merchant_id,
    order_id: payload.order_id,
    payhere_amount: payload.payhere_amount,
    payhere_currency: payload.payhere_currency,
    status_code: payload.status_code,
    md5sig: payload.md5sig,
  });

  if (!validSig) {
    throw new ApiError(400, 'Invalid PayHere notification signature');
  }

  const order = await Order.findOne({ orderRef: payload.order_id });
  if (!order) {
    throw new ApiError(404, 'Referenced order not found');
  }

  // Verify currency & amount match server-stored order total
  const receivedAmount = Number(payload.payhere_amount);
  if (
    payload.payhere_currency !== 'LKR' ||
    !Number.isFinite(receivedAmount) ||
    Math.abs(receivedAmount - order.total) > 0.01
  ) {
    throw new ApiError(400, 'Payment amount or currency mismatch');
  }

  const transactionRef = payload.payment_id ? `PH-${payload.payment_id}` : null;
  if (transactionRef) {
    const existingPayment = await Payment.findOne({ transactionRef }).lean();
    if (existingPayment) {
      res.status(200).send('OK');
      return;
    }
  }

  if (payload.status_code === '2') {
    order.paymentStatus = 'Paid';
    if (order.orderStatus === 'Pending') {
      order.orderStatus = 'Confirmed';
      order.statusHistory.push({
        status: 'Confirmed',
        note: 'PayHere payment verified by server webhook',
        changedAt: new Date(),
      });
    }
    await order.save();

    await Payment.create({
      order: order._id,
      orderRef: order.orderRef,
      provider: 'payhere',
      transactionRef,
      amount: receivedAmount,
      currency: 'LKR',
      status: 'Paid',
      rawPayload: { status_code: payload.status_code, payment_id: payload.payment_id },
      verifiedAt: new Date(),
    });
  } else if (['-1', '-2', '-3'].includes(payload.status_code)) {
    // Payment cancelled/failed/chargedback: mark Failed & restore stock once
    const updatedOrder = await Order.findOneAndUpdate(
      { _id: order._id, stockRestored: false },
      {
        $set: {
          paymentStatus: 'Failed',
          orderStatus: 'Cancelled',
          stockRestored: true,
        },
        $push: {
          statusHistory: {
            status: 'Cancelled',
            note: `PayHere payment failed/cancelled (code ${payload.status_code})`,
            changedAt: new Date(),
          },
        },
      },
      { new: true },
    );

    if (updatedOrder) {
      for (const item of updatedOrder.items) {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity, soldCount: -item.quantity } },
        );
      }
    }

    await Payment.create({
      order: order._id,
      orderRef: order.orderRef,
      provider: 'payhere',
      transactionRef,
      amount: receivedAmount,
      currency: 'LKR',
      status: 'Failed',
      rawPayload: { status_code: payload.status_code, payment_id: payload.payment_id },
      verifiedAt: new Date(),
    });
  }

  res.status(200).send('OK');
}

export async function listMyOrders(req: Request, res: Response): Promise<void> {
  const orders = await Order.find({ customer: req.user!.id }).sort({ createdAt: -1 }).lean();
  sendSuccess(res, orders, 'Orders fetched');
}

export async function getMyOrderById(req: Request, res: Response): Promise<void> {
  const idOrRef = String(req.params.id ?? '');
  const filter: Record<string, unknown> = mongoose.Types.ObjectId.isValid(idOrRef)
    ? { _id: idOrRef, customer: req.user!.id }
    : { orderRef: idOrRef, customer: req.user!.id };

  const order = await Order.findOne(filter).lean();
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  sendSuccess(res, order, 'Order fetched');
}

export async function createVerifiedReview(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug ?? '').toLowerCase();
  const { rating, title, comment } = req.body as {
    rating: number;
    title: string;
    comment: string;
  };

  const product = await Product.findOne({ slug, isActive: true }).lean();
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  // Only verified purchasers with a non-cancelled order can review
  const verifiedOrder = await Order.findOne({
    customer: req.user!.id,
    orderStatus: { $ne: 'Cancelled' },
    'items.product': product._id,
  })
    .select('_id')
    .lean();

  if (!verifiedOrder) {
    throw new ApiError(403, 'Only verified purchasers of this miniature car can leave a review');
  }

  const existing = await Review.findOne({ product: product._id, user: req.user!.id }).lean();
  if (existing) {
    throw new ApiError(409, 'You have already reviewed this product');
  }

  const review = await Review.create({
    product: product._id,
    user: req.user!.id,
    order: verifiedOrder._id,
    rating,
    title: stripAllHtml(title),
    comment: stripAllHtml(comment),
    status: 'pending',
  });

  sendSuccess(res, review, 'Review submitted for moderation', 201);
}

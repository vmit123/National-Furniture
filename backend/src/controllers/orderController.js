import { Order } from '../models/Order.js';
import { isMongoConnected } from '../config/db.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';
import { createEventNotification } from './notificationController.js';

const memOrders = [];

export async function createOrder(req, res, next) {
  try {
    const payload = req.body || {};
    if (!payload.orderId || !payload.paymentId || !payload.customer?.fullName || payload.total === undefined) {
      return sendError(res, 'Missing required order fields.', 400);
    }

    const docData = {
      orderId: String(payload.orderId),
      paymentId: String(payload.paymentId),
      customer: payload.customer,
      paymentMethod: payload.paymentMethod || 'upi',
      paymentStatus: payload.paymentStatus || (payload.paymentMethod === 'cod' ? 'pending' : 'paid'),
      items: Array.isArray(payload.items) ? payload.items : [],
      subtotal: Number(payload.subtotal) || 0,
      discount: Number(payload.discount) || 0,
      total: Number(payload.total) || 0,
    };

    let created;
    if (isMongoConnected()) {
      created = await Order.create(docData);
    } else {
      created = { ...docData, _id: docData.orderId, createdAt: new Date().toISOString() };
      memOrders.unshift(created);
    }

    try {
      await createEventNotification({
        recipientKey: 'admin',
        type: 'order.placed',
        category: 'order_updates',
        title: `New Order ${docData.orderId}`,
        body: `${docData.customer.fullName} placed an order for ₹${docData.total.toLocaleString('en-IN')} (${docData.paymentStatus}).`,
        link: '/admin/orders',
        idempotencyKey: `order:${docData.orderId}`,
      });
    } catch {
      // Never block order creation if notification fails
    }

    return sendSuccess(res, created, 'Order recorded successfully.', 201);
  } catch (err) {
    return next(err);
  }
}

export async function adminGetOrders(_req, res, next) {
  try {
    const orders = isMongoConnected()
      ? await Order.find({}).sort({ createdAt: -1 }).lean()
      : [...memOrders];
    return sendSuccess(res, { orders });
  } catch (err) {
    return next(err);
  }
}

export async function adminUpdateOrderStatus(req, res, next) {
  try {
    const { orderId } = req.params;
    const { paymentStatus, trackingStep } = req.body || {};
    const updateFields = {};

    if (paymentStatus !== undefined) {
      const allowed = ['paid', 'pending', 'delivered', 'refunded'];
      if (!allowed.includes(paymentStatus)) {
        return sendError(res, 'Invalid payment status.', 400);
      }
      updateFields.paymentStatus = paymentStatus;
    }

    if (trackingStep !== undefined) {
      const stepNum = Number(trackingStep);
      if (!Number.isInteger(stepNum) || stepNum < 1 || stepNum > 5) {
        return sendError(res, 'Invalid tracking step (must be 1 to 5).', 400);
      }
      updateFields.trackingStep = stepNum;
    }

    if (Object.keys(updateFields).length === 0) {
      return sendError(res, 'No valid update fields provided.', 400);
    }

    let updated;
    if (isMongoConnected()) {
      updated = await Order.findOneAndUpdate(
        { orderId },
        { $set: updateFields },
        { new: true }
      ).lean();
    } else {
      const idx = memOrders.findIndex((o) => o.orderId === orderId);
      if (idx !== -1) {
        memOrders[idx] = { ...memOrders[idx], paymentStatus };
        updated = memOrders[idx];
      }
    }

    if (!updated) {
      return sendError(res, 'Order not found.', 404);
    }
    return sendSuccess(res, updated, 'Order status updated.');
  } catch (err) {
    return next(err);
  }
}

export async function trackOrder(req, res, next) {
  try {
    const orderId = String(req.query.orderId || '').trim();
    const contact = String(req.query.contact || '').trim().toLowerCase();
    if (!orderId || !contact) {
      return sendError(res, 'Order ID and phone or email are required.', 400);
    }

    let order;
    if (isMongoConnected()) {
      order = await Order.findOne({ orderId }).lean();
    } else {
      order = memOrders.find((o) => o.orderId === orderId);
    }

    if (!order) {
      return sendError(res, 'Order not found. Please check your Order ID.', 404);
    }

    const phoneMatch = String(order.customer?.phone || '').trim().toLowerCase() === contact;
    const emailMatch = String(order.customer?.email || '').trim().toLowerCase() === contact;
    if (!phoneMatch && !emailMatch) {
      return sendError(res, 'Contact details do not match this order.', 403);
    }

    return sendSuccess(res, {
      orderId: order.orderId,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      total: order.total,
      items: order.items,
      createdAt: order.createdAt,
      customerName: order.customer?.fullName,
    });
  } catch (err) {
    return next(err);
  }
}

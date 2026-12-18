import { createEnquiry, listEnquiries, updateEnquiry } from '../utils/repository.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';
import { createEventNotification } from './notificationController.js';
import { sendConfirmationEmail, sendConfirmationSMS } from '../utils/confirmationSender.js';

export async function submitEnquiry(req, res, next) {
  try {
    const created = await createEnquiry(req.validatedBody);
    try {
      await createEventNotification({
        recipientKey: 'admin',
        type: 'enquiry.received',
        category: 'transactional',
        title: 'Consultation Request Received',
        body: `New consultation request from ${created.fullName} for ${created.interest}.`,
        link: '/admin/enquiries',
        idempotencyKey: `enquiry:${created._id}`,
      });
    } catch {
      // Never block enquiry submission if notification creation fails
    }

    try {
      const msg = `Thank you, ${created.fullName}. Your ${created.interest} consultation request with National Furniture & Interiors has been received.`;
      await Promise.allSettled([
        sendConfirmationEmail({
          to: created.email,
          subject: 'Consultation Request Confirmed — National Furniture & Interiors',
          text: msg,
        }),
        sendConfirmationSMS({
          to: created.phone,
          body: msg,
        }),
      ]);
    } catch {
      // Never block enquiry submission if email/SMS fails
    }
    return sendSuccess(
      res,
      {
        id: created._id,
        fullName: created.fullName,
        interest: created.interest,
        status: created.status,
        createdAt: created.createdAt,
      },
      'Your design consultation request has been received. Our atelier team will follow up during studio hours.',
      201
    );
  } catch (err) {
    return next(err);
  }
}

export async function adminGetEnquiries(req, res, next) {
  try {
    const { status } = req.query;
    const enquiries = await listEnquiries({ status });
    return sendSuccess(res, enquiries, 'Enquiries fetched successfully.');
  } catch (err) {
    return next(err);
  }
}

export async function adminUpdateEnquiry(req, res, next) {
  try {
    const updated = await updateEnquiry(req.params.id, req.validatedBody);
    if (!updated) {
      return sendError(res, 'Enquiry not found.', 404);
    }
    return sendSuccess(res, updated, 'Enquiry updated successfully.');
  } catch (err) {
    return next(err);
  }
}

export async function getMyEnquiries(req, res, next) {
  try {
    const email = String(req.query?.email || '').trim().toLowerCase();
    if (!email) {
      return sendSuccess(res, [], 'No email provided.');
    }
    const all = await listEnquiries({});
    const mine = all.filter((e) => String(e.email || '').trim().toLowerCase() === email);
    return sendSuccess(res, mine, 'Appointments fetched successfully.');
  } catch (err) {
    return next(err);
  }
}

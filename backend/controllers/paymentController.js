const crypto = require("crypto");
const Razorpay = require("razorpay");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

const createPaymentOrder = async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const existingEnrollment = await Enrollment.findOne({
      course: courseId,
      student: req.user.id,
    });

    if (existingEnrollment) {
      return res.status(400).json({ message: "You are already enrolled in this course" });
    }

    if (!course.price || course.price <= 0) {
      const enrollment = await Enrollment.create({ course: courseId, student: req.user.id });
      return res.status(201).json({ message: "Free course enrollment successful", enrollment });
    }

    const razorpay = getRazorpay();
    if (!razorpay) {
      return res.status(503).json({
        message: "Payment gateway is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env",
      });
    }

    const order = await razorpay.orders.create({
      amount: Math.round(course.price * 100),
      currency: "INR",
      receipt: `course_${courseId}_${req.user.id}`.slice(0, 40),
      notes: { courseId: String(courseId), studentId: String(req.user.id) },
    });

    return res.status(201).json({
      order,
      keyId: process.env.RAZORPAY_KEY_ID,
      course: { id: course._id, name: course.name, price: course.price },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
      courseId,
    } = req.body;

    if (!orderId || !paymentId || !signature || !courseId) {
      return res.status(400).json({ message: "Payment details are incomplete" });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    if (expectedSignature !== signature) {
      return res.status(400).json({ message: "Payment verification failed" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const enrollment = await Enrollment.findOneAndUpdate(
      { course: courseId, student: req.user.id },
      { course: courseId, student: req.user.id, paymentId, paymentOrderId: orderId, paymentStatus: "paid" },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );

    return res.status(201).json({ message: "Payment successful and enrollment confirmed", enrollment });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { createPaymentOrder, verifyPayment };

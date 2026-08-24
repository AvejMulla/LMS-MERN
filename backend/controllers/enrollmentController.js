const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

const enrollStudent = async (req, res) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({ message: "Course ID is required" });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (course.price > 0) {
      return res.status(402).json({
        message: "Payment is required before enrolling in this course",
      });
    }

    const existingEnrollment = await Enrollment.findOne({ course: courseId, student: req.user.id });

    if (existingEnrollment) {
      return res.status(400).json({ message: "You are already enrolled in this course" });
    }

    const enrollment = await Enrollment.create({
      course: courseId,
      student: req.user.id,
    });

    return res.status(201).json({ message: "Enrollment successful", enrollment });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getUserEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id }).populate("course");
    return res.status(200).json(enrollments);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getCourseEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ course: req.params.courseId }).populate("student", "name email");
    return res.status(200).json(enrollments);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  enrollStudent,
  getUserEnrollments,
  getCourseEnrollments,
};

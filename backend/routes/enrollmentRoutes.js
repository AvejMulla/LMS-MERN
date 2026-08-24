const express = require("express");
const {
  enrollStudent,
  getUserEnrollments,
  getCourseEnrollments,
} = require("../controllers/enrollmentController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/enroll", protect, enrollStudent);
router.get("/my-enrollments", protect, getUserEnrollments);
router.get("/course/:courseId", protect, authorize("admin", "instructor"), getCourseEnrollments);

module.exports = router;

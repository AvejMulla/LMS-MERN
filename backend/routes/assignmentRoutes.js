const express = require("express");
const {
  getCourseAssignments,
  createAssignment,
  submitAssignment,
} = require("../controllers/assignmentController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/course/:courseId", protect, getCourseAssignments);
router.post("/course/:courseId", protect, authorize("admin", "instructor"), createAssignment);
router.post("/:id/submit", protect, submitAssignment);

module.exports = router;

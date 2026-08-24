const express = require("express");
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("../controllers/courseController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/", getAllCourses);
router.get("/:id", getCourseById);
router.post("/", protect, authorize("admin", "instructor"), createCourse);
router.put("/:id", protect, authorize("admin", "instructor"), updateCourse);
router.delete("/:id", protect, authorize("admin", "instructor"), deleteCourse);

module.exports = router;

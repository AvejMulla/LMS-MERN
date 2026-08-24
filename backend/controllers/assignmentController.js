const Assignment = require("../models/Assignment");
const AssignmentSubmission = require("../models/AssignmentSubmission");
const Course = require("../models/Course");

const getCourseAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({ course: req.params.courseId }).sort({ dueDate: 1 });
    return res.status(200).json(assignments);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const createAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, maxMarks } = req.body;
    const { courseId } = req.params;

    if (!title || !description) {
      return res.status(400).json({ message: "Assignment title and description are required" });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (course.instructor.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "You are not allowed to create assignments for this course" });
    }

    const assignment = await Assignment.create({
      title,
      description,
      course: courseId,
      instructor: req.user.id,
      dueDate: dueDate || new Date(),
      maxMarks: maxMarks || 100,
    });

    return res.status(201).json({ message: "Assignment created successfully", assignment });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const submitAssignment = async (req, res) => {
  try {
    const { content, submittedUrl } = req.body;

    if (!content && !submittedUrl) {
      return res.status(400).json({ message: "Submission content or URL is required" });
    }

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const submission = await AssignmentSubmission.create({
      assignment: assignment._id,
      student: req.user.id,
      content: content || "",
      submittedUrl: submittedUrl || "",
      status: "submitted",
    });

    return res.status(201).json({ message: "Assignment submitted successfully", submission });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCourseAssignments,
  createAssignment,
  submitAssignment,
};

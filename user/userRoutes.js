const express = require("express");
const router = express.Router();
const auth = require("../middleware/adminAuth");
const userAuth = require("../middleware/userAuth");

const {
  signupUser,
  loginUser,
  registerUser,
  checkUserExists,
  adminUser,
  forgotpassword,
  resetpassword,
  addCourse,
  getUserDetails,
  getProfile,
  getUserCourses,
  changePassword,
  deleteCourse,
  getNotifications,
  markNotificationRead,
} = require("../user/userControllers");

router.post("/signup", signupUser);
router.post("/login", loginUser);
router.post("/register", registerUser);
router.post("/check-user", checkUserExists);
router.post("/admin",adminUser)
router.post("/forgot",forgotpassword)
router.post("/reset",resetpassword)
router.post("/change",userAuth,changePassword)
router.post("/add-course",addCourse);
router.get("/details/:id",getUserDetails);
router.get("/profile",getProfile);
router.get("/user-courses/:userId", userAuth, getUserCourses);
router.delete("/:userId/course/:courseName",auth,deleteCourse);
router.get("/notifications", userAuth, getNotifications);
router.put("/notifications/:id/read", userAuth, markNotificationRead);
module.exports = router;

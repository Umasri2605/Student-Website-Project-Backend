const registerModel = require("../register/registerModel");
const userModel = require("./userModel");
const jwt = require("jsonwebtoken");
exports.signupUser = async (req, res) => {
  try {
    const { username, password, email, mobilenumber } = req.body;

    if (!username || !password || !email || !mobilenumber) {
      return res.send({ msg: "All fields required" });
    }

    const exists = await userModel.findOne({
      $or: [{ email }, { mobilenumber }]
    });

    if (exists) {
      return res.send({ msg: "User already exists" });
    }

    const newUser = new userModel({
      username,
      password,
      email,
      mobilenumber,
      role: "user"
    });

    await newUser.save();

    res.send({ msg: "Success" });

  } catch (err) {
    console.log(err);
    res.send({ msg: "Signup Failed" });
  }
};



exports.loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await userModel.findOne({
      $or: [
        { username },
        { email: username },
        { mobilenumber: username }
      ]
    });

    if (!user) return res.send({ msg: "Invalid Credentials" });
    if (user.password !== password)
      return res.send({ msg: "Invalid Password" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      "mySecretKey",
      { expiresIn: "1h" }
    );

    return res.send({
      msg: "Success",
      token,
      user: {
        _id: user._id,                 
        username: user.username,
        email: user.email,
        mobilenumber: user.mobilenumber,
        role: user.role,
        registeredCourses: user.registeredCourses || []  
      }
    });

  } catch (err) {
    console.log(err);
    return res.send({ msg: "Server Error" });
  }
};


exports.forgotpassword = async (req, res) => {
  const { username } = req.body;

  const user = await userModel.findOne({
    $or: [
      { username },
      { email: username },
      { mobilenumber: username }
    ]
  });

  if (!user) return res.json({ msg: "NOTFOUND" });

  const jwt = require("jsonwebtoken");

  const token = jwt.sign({ id: user._id }, "reset123", { expiresIn: "10m" });

  res.json({ msg: "OK", token, username });
  };

  exports.resetpassword = async (req, res) => {
    const { token, password } = req.body;
  
    try {
      const decoded = jwt.verify(token, "reset123");
  
      const user = await userModel.findOne({
        _id: decoded.id
      });
  
      if (!user) return res.json({ msg: "User Not Found" });
  
      user.password = password;
      await user.save();
  
      res.json({ msg: "Password Updated" });
    } catch (err) {
      res.json({ msg: "Invalid or Expired Token" });
    }
  };

exports.adminUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await userModel.findOne({ email, role: "admin" });
    if (!admin) {
      return res.json({ message: "Invalid admin credentials" });
    }

    if (admin.password !== password) {
      return res.json({ message: "Incorrect password" });
    }

    res.json({
      message: "Admin login successful",
      admin: {
        id: admin._id,
        username: admin.username,
        role: admin.role,
      },
    });

  } catch (err) {
    res.json({ message: "Admin login failed", error: err });
  }
};
  

exports.registerUser = async (req, res) => {
  try {
    const { username, email, mobilenumber, password } = req.body;

    if (!username || !email || !mobilenumber || !password) {
      return res.json({ success: false, message: "All fields required" });
    }

    const exists = await userModel.findOne({
      $or: [{ email }, {mobilenumber}],
    });

    if (exists) {
      return res.json({ success: false, message: "User already exists" });
    }

    const newUser = new userModel({
      username,
      email,
      mobilenumber,
      password,
      role: "user"
    });

    await newUser.save();

    res.json({ success: true, message: "User registered successfully" });

  } catch (err) {
    console.log(err);
    res.json({ success: false, message: "Server Error" });
  }
};



exports.checkUserExists = async (req, res) => {
  try {
    const { email, phone } = req.body;

    const user = await userModel.findOne({
      $or: [{ email }, { phone }],
    });

    res.json({ exists: !!user });

  } catch (err) {
    console.log(err);
    res.json({ exists: false });
  }
};

exports.addCourse = async (req, res) => {
  try {
    const userId = req.user.id; 
    const { technology, totalFee, installmentType ,joinDate, dueDate } = req.body;

    const user = await userModel.findById(userId);

    if (user) {
      user.registeredCourses.push({
        technology,
        totalFee,
        installmentType,
        joinDate: new Date(),
        dueDate

      });

      await user.save();
    } else {
      console.log("Warning: user not found to attach registered course");
    }

    return res.send({ success: true, msg: "Course Registered" });
  } catch (err) {
    console.log(err);
    res.send({ success: false, msg: "Server Error" });
  }
};





exports.getUserDetails = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await userModel.findById(userId).select("-password");

    if (!user) {
      return res.send({ success: false, msg: "User not found" });
    }

    const courses = await registerModel.find({ userId });

    return res.send({
      success: true,
      user,
      registeredCourses: courses
    });

  } catch (err) {
    console.log(err);
    return res.send({ success: false, msg: "Server Error" });
  }
};



exports.getProfile = async (req, res) => {
  try {
    const userId = req.query.id || req.user?.id;

    if (!userId) {
      return res.json({ success: false, message: "User ID missing" });
    }

    const user = await userModel.findById(userId).select("-password");
    console.log(user);

    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    return res.json({
      success: true,
      data: {
        email: user.email,
        mobilenumber: user.mobilenumber,
        registeredCourses: user.registeredCourses || [],
    }
    });

  } catch (err) {
    console.log(err);
    res.json({ success: false, message: "Server Error" });
  }
};

exports.getUserCourses = async (req, res) => {
  try {
    const user = await userModel.findById(req.params.userId);
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }
    res.json({
      success: true,
      courses: user.registeredCourses || [],
      username:user.username
    });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// exports.getUserCourses = async (req, res) => {
//   try {
//     const courses = await registerModel
//       .find({ userId: req.params.userId })
//       .populate("technology"); 

//     res.json({
//       success: true,
//       courses
//     });

//   } catch (err) {
//     res.json({ success: false, message: err.message });
//   }
// };

exports.changePassword = async (req, res) => {
try {
  const user = await userModel.findById(req.user.id);

      if (!user) return res.json({ msg: "User not found" });

      if (user.password !== req.body.oldPassword) {
          return res.json({ msg: "Old Password Incorrect" });
      }

      user.password = req.body.newPassword;
      await user.save();

      res.json({ msg: "Password Updated Successfully" });

  } catch (err) {
      res.json({ msg: "Server Error" });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const { userId, courseName } = req.params;

    let user = await userModel.findById(userId);

    if (!user)
      return res.json({ success: false, message: "User not found" });

    let currentCourses = user.registeredCourses || [];

    if (!currentCourses.includes(courseName)) {
      return res.json({
        success: false,
        message: "Course not found in user's registeredCourses",
      });
    }

    // Filter out the selected course
    const updatedCourses = currentCourses.filter(
      (course) => course !== courseName
    );

    // Update user document
    user.registeredCourses = updatedCourses;

    if (updatedCourses.length === 0) {
      user.status = "inactive";
    }

    await user.save();

    return res.json({
      success: true,
      message: "Course removed successfully",
      user,
    });
  } catch (err) {
    return res.json({ success: false, message: err.message });
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id);
    res.send({
      success: true,
      notifications: user.notifications
    });
  } catch (err) {
    res.send({ success: false });
  }
};

exports.markNotificationRead = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id);
    const notificationId = req.params.id;

    const notif = user.notifications.id(notificationId);
    notif.isRead = true;

    await user.save();
    res.send({ success: true });
  } catch (err) {
    res.send({ success: false });
  }
};
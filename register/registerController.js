const registerModel = require("../register/registerModel");
const technologyModel = require("../technology/technologyModel");
const userModel = require("../user/userModel");
const mongoose = require("mongoose");
exports.addRegister = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      username,
      email,
      mobilenumber,
      technology,
      totalFee,
      amountPaid,
      installmentType,
    } = req.body;
    const newRegister = await registerModel.create({
      userId,
      username,
      email,
      mobilenumber,
      technology,
      totalFee,
      amountPaid,
      installmentType,
      createdAt: new Date(),
    });
    await userModel.findByIdAndUpdate(
      userId,
      {
        $push: {
          registeredCourses: {
            registerId: newRegister._id,
            technology,
            totalFee,
            installmentType,
            joinDate: new Date(),
          },
        },
      }
    );
    const io = req.app.get("io");
    if (io) {
      io.to("admins").emit("NEW_REGISTRATION", {
        registerId: newRegister._id,
        username,
        technology,
        totalFee,
      });
    }
    res.json({
      success: true,
      message: "Registered Successfully",
    });
  } catch (error) {
    res.json({
      success: false,
      message: error.message,
    });
  }
};
exports.getAllRegisters = async (req, res) => {
  try {
    const students = await registerModel.find().sort({ createdAt: -1 });
    // console.log(students)
    return res.json({ success: true, data: students });
  } catch (err) {
    return res.json({ success: false, message: err.message });
  }
};
exports.updateRegister = async (req, res) => {
  try {
    const data = await registerModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!data) {
      return res.json({ success: false, message: "Record not found" });
    }

    res.json({ success: true, data });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};


exports.deleteSingleCourse = async (req, res) => {
  try {
    const { registerId } = req.params;

    const reg = await registerModel.findById(registerId);
    if (!reg) {
      return res.json({ success: false, message: "Course not found" });
    }

    const userId = reg.userId;

    await registerModel.findByIdAndDelete(registerId);

    await userModel.findByIdAndUpdate(
      userId,
      {
        $pull: { registeredCourses: { registerId: new mongoose.Types.ObjectId(registerId) } }
      }
    );

    return res.json({
      success: true,
      message: "Course deleted successfully from student",
    });

  } catch (err) {
    return res.json({ success: false, message: err.message });
  }
};

exports.getRegisterById = async (req, res) => {
  try {
    const id = req.params.id;

    const register = await registerModel.findById(id);

    if (!register) {
      return res.json({
        success: false,
        message: "Student not found",
      });
    }

    return res.json({
      success: true,
      data: register,
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

exports.getUserCourses = async (req, res) => {
  try {
    const userId = req.params.id;  

    console.log("Fetching courses for user:", userId);

    const user = await userModel.findById(userId);
    console.log(user);

    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      courses: user.registeredCourses,
    });

  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};


exports.addCourse = async (req, res) => {
  try {
    const userId = req.user.id;
    const { technology, totalFee, installmentType } = req.body;

    await registerModel.create({
      userId,
      username: user.username,
      email: user.email,
      mobilenumber: user.mobilenumber,
      technology,
      totalFee,
      installmentType,
      createdAt: new Date()
    });

    res.send({ success: true, msg: "Course Registered" });

  } catch (err) {
    res.send({ success: false, msg: "Server Error" });
  }
};



exports.getByUserId = async (req, res) => {
  try {
    const { id } = req.params;
    const courses = await registerModel.find({ userId: id });

    return res.json(courses);   
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};



exports.deleteStudent = async (req, res) => {
  try {
    const student = await registerModel.findByIdAndDelete(req.params.id);
    if (!student) return res.json({ success: false, message: "Student not found" });

    return res.json({ success: true, message: "Student deleted successfully" });
  } catch (err) {
    return res.json({ success: false, message: err.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const { userId, registerId } = req.params;

    const student = await User.findById(userId);
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });

    const courseIndex = student.registeredCourses.findIndex(c => c._id.toString() === registerId);
    if (courseIndex === -1) return res.status(404).json({ success: false, message: "Course not found" });

    student.registeredCourses.splice(courseIndex, 1);
    await student.save();

    res.json({ success: true, student });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.completedCourse = async (req, res) => {
  try {
    const { userId } = req.params;

    const student = await registerModel.findById(userId);
    if (!student) return res.json({ success: false, message: "Student not found" });

    student.registeredCourses = []; 
    student.status = "completed";   
    await student.save();

    res.json({ success: true, message: "Student completed", student });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Server Error" });
  }
};

exports.createRegister = async (req, res) => {
  try {
    const {
      totalFee,
      installmentCount, // ex: 5
    } = req.body;

    const reg = new registerModel({
      ...req.body,

      amountPaid: 0,
      remainingFee: totalFee,           
      totalInstallments: installmentCount,
      installments: installmentCount,   
      status: "active",
    });

    await reg.save();

    res.json({ success: true, data: reg });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

exports.getNewRegistrations = async (req, res) => {
  try {
    const count = await registerModel.countDocuments({ isNew: true });
    res.json({ success: true, count });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

exports.clearNewRegistrations = async (req, res) => {
  try {
    await registerModel.updateMany(
      { isNew: true },
      { $set: { isNew: false } }
    );
    res.json({ success: true });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

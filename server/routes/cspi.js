const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const CspiInterviewer = require("../models/CspiInterviewer");
const CspiProfile = require("../models/CspiProfile");
const { sendEmail } = require("../utils/emailService");

const cspiAuth = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json({ msg: "Авторизация отклонена: токен отсутствует" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.interviewer || !decoded.interviewer.id) {
      return res.status(401).json({ msg: "Неверная структура токена" });
    }

    req.interviewerId = decoded.interviewer.id;
    next();
  } catch (err) {
    console.error("CSPi Auth Error:", err.message);
    res.status(401).json({ msg: "Токен невалиден или просрочен" });
  }
};

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const interviewer = await CspiInterviewer.findOne({ username });
    if (!interviewer) return res.status(400).json({ msg: "Неверный логин" });

    const isMatch = await interviewer.comparePassword(password);
    if (!isMatch) return res.status(400).json({ msg: "Неверный пароль" });

    const payload = { interviewer: { id: interviewer._id } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "12h" },
      (err, token) => {
        if (err) throw err;
        res.json({ token, username });
      },
    );
  } catch (err) {
    res.status(500).send("Ошибка сервера");
  }
});

router.post("/profiles", cspiAuth, async (req, res) => {
  try {
    const profile = new CspiProfile({
      ...req.body,
      interviewerId: req.interviewerId,
    });
    await profile.save();
    res.status(201).json({ msg: "Анкета успешно сохранена!" });
  } catch (err) {
    res.status(500).send("Ошибка сохранения");
  }
});

const cspiAdminAuth = (req, res, next) => {
  const key = req.header("x-cspi-admin-key");
  if (!key || key !== process.env.CSPI_ADMIN_KEY) {
    return res.status(401).json({ msg: "Доступ запрещен" });
  }
  next();
};

router.get("/admin/verify", cspiAdminAuth, (req, res) => res.send("OK"));

router.post("/admin/interviewers", cspiAdminAuth, async (req, res) => {
  const { username, password } = req.body;
  try {
    let exists = await CspiInterviewer.findOne({ username });
    if (exists) return res.status(400).json({ msg: "Логин уже занят" });

    const interviewer = new CspiInterviewer({ username, password });
    await interviewer.save();
    res.json({ msg: "Интервьюер успешно создан" });
  } catch (err) {
    res.status(500).send("Ошибка сервера");
  }
});

router.get("/admin/interviewers", cspiAdminAuth, async (req, res) => {
  try {
    const data = await CspiInterviewer.find().select("-password");
    res.json(data);
  } catch (err) {
    res.status(500).send("Ошибка");
  }
});

router.delete("/admin/interviewers/:id", cspiAdminAuth, async (req, res) => {
  try {
    await CspiInterviewer.findByIdAndDelete(req.params.id);
    res.json({ msg: "Сотрудник успешно удален" });
  } catch (err) {
    res.status(500).send("Ошибка при удалении");
  }
});

router.get("/admin/stats", cspiAdminAuth, async (req, res) => {
  try {
    const totalProfiles = await CspiProfile.countDocuments();
    const genderStats = await CspiProfile.aggregate([
      { $group: { _id: "$gender", count: { $sum: 1 } } },
    ]);
    const educationStats = await CspiProfile.aggregate([
      { $group: { _id: "$education", count: { $sum: 1 } } },
    ]);
    const activityStats = await CspiProfile.aggregate([
      { $group: { _id: "$activity", count: { $sum: 1 } } },
    ]);

    res.json({ totalProfiles, genderStats, educationStats, activityStats });
  } catch (err) {
    res.status(500).send("Ошибка");
  }
});

router.get("/admin/profiles", cspiAdminAuth, async (req, res) => {
  try {
    const profiles = await CspiProfile.find().sort({ createdAt: -1 });
    res.json(profiles);
  } catch (err) {
    res.status(500).send("Ошибка получения профилей");
  }
});

router.post("/admin/send-forms", cspiAdminAuth, async (req, res) => {
  const { recipients, message, formUrl } = req.body; // recipients - массив email'ов

  if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
    return res.status(400).json({ msg: "Не выбраны получатели" });
  }

  try {
    let sentCount = 0;

    for (let email of recipients) {
      const emailBody = `
        <div style="font-family: sans-serif; padding: 20px;">
          <h3>Здравствуйте!</h3>
          <p>${message.replace(/\n/g, "<br>")}</p>
          <p>Пожалуйста, уделите несколько минут и пройдите опрос по ссылке ниже:</p>
          <a href="${formUrl}" style="display: inline-block; padding: 10px 20px; background: #1e40af; color: white; text-decoration: none; border-radius: 5px;">Пройти опрос</a>
          <br><br>
          <small>С уважением, команда Института социологии НАН.</small>
        </div>
      `;
      try {
        await sendEmail(
          email,
          "Приглашение к участию в исследовании Института социологии НАН",
          emailBody,
        );
        sentCount++;
      } catch (e) {
        console.error(`Ошибка отправки на ${email}`);
      }
    }

    res.json({ msg: `Рассылка успешно отправлена ${sentCount} респондентам.` });
  } catch (err) {
    res.status(500).send("Ошибка сервера при рассылке");
  }
});

// router.post("/admin/send-forms", cspiAdminAuth, async (req, res) => {
//   const { gender, minAge, maxAge, education, activity, message, formUrl } =
//     req.body;
//   try {
//     let query = {};
//     if (gender) query.gender = gender;
//     if (education) query.education = education;
//     if (activity) query.activity = activity;
//     if (minAge || maxAge) {
//       query.age = {};
//       if (minAge) query.age.$gte = Number(minAge);
//       if (maxAge) query.age.$lte = Number(maxAge);
//     }

//     const profiles = await CspiProfile.find(query).select("email name");
//     if (profiles.length === 0)
//       return res
//         .status(404)
//         .json({ msg: "По этим критериям респонденты не найдены" });

//     for (let profile of profiles) {
//       const emailBody = `
//         <div style="font-family: sans-serif; padding: 20px;">
//           <h3>Здравствуйте!</h3>
//           <p>${message.replace(/\n/g, "<br>")}</p>
//           <p>Пожалуйста, уделите несколько минут и пройдите опрос по ссылке ниже:</p>
//           <a href="${formUrl}" style="display: inline-block; padding: 10px 20px; background: #1e40af; color: white; text-decoration: none; border-radius: 5px;">Пройти опрос</a>
//           <br><br>
//           <small>С уважением, команда Института социологии НАН.</small>
//         </div>
//       `;
//       try {
//         await sendEmail(
//           profile.email,
//           "Приглашение к участию в исследовании Института социологии НАН",
//           emailBody,
//         );
//       } catch (e) {
//         console.error(`Ошибка отправки на ${profile.email}`);
//       }
//     }

//     res.json({
//       msg: `Рассылка успешно отправлена ${profiles.length} респондентам.`,
//     });
//   } catch (err) {
//     res.status(500).send("Ошибка");
//   }
// });

module.exports = router;

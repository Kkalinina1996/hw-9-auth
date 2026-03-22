// import express from "express";
// import bcrypt from "bcrypt";
// const PORT = process.env.PORT || 3333;
// const app = express();
// app.use(express.json());
// const users = [];
// app.get("/", (req, res) => {
//   res.send("Server works!");
// });
// app.post("/register", async (req, res) => {
//   console.log(users);
//   try {
//     const { username, password } = req.body;
//     if (!username || !password) {
//       return res.status(400).send("All filelds are required");
//     }
//     const user = users.find((user) => user.username === username);
//     if (user) {
//       return res.status(400).send("User with sush username already exists");
//     }
//     const hashedPassword = await bcrypt.hash(password, 5);
//     users.push({ username, password: hashedPassword });
//     res.status(201).send("User was successfully registred");
//   } catch (error) {
//     res.status(500).send("Error when register user");
//   }
// });
// app.post("/login", async (req, res) => {
//   try {
//     const { username, password } = req.body;
//     if (!username || !password) {
//       return res.status(400).send("All filelds are required");
//     }
//     const user = users.find((user) => user.username === username);
//     if (!user) {
//       return res.status(400).send("User with such username is not found");
//     }
//     const isPasswordValid = await bcrypt.compare(password, user.password);
//     if (!isPasswordValid) {
//       return res.status(400).send("Invalid login or password");
//     }
//     res.send("Successfull login!");
//   } catch (error) {
//     res.status(500).send("Error when logging in.");
//   }
// });

// app.listen(PORT, () => {
//   console.log(`Server is running at http://localhost:${PORT}`);
// });


// import express from "express";
// import bcrypt from "bcrypt";
// const PORT = process.env.PORT || 3333;
// const app = express();
// app.use(express.json());
// const users = [];
// app.use((req, res, next) => {
//   req.user = { id: 1 };
//   next();
// });
// app.get("/", (req, res) => {
//   res.send("Server works!");
// });
// app.listen(PORT, () => {
//   console.log(`Server is running at http://localhost:${PORT}`);
// });

// import express from "express";
// import bcrypt from "bcrypt";

// const app = express();

// app.use(express.json());

// // ===== Массив пользователей =====
// const users = [
//   {
//     id: 1,
//     username: "user1",
//     password: "$2b$10$EIXGfZ1QIUtfOCn/ztkZQ.BXhytVgMbdRsnkrpSALUbsLcFZP6Uyy", // hash password123
//     email: "user1@example.com",
//     name: "User One"
//   },
//   {
//     id: 2,
//     username: "user2",
//     password: "$2b$10$EIXGfZ1QIUtfOCn/ztkZQ.BXhytVgMbdRsnkrpSALUbsLcFZP6Uyy",
//     email: "user2@example.com",
//     name: "User Two"
//   }
// ];

// // ===== Middleware (симуляция авторизации) =====
// app.use((req, res, next) => {
//   req.user = { id: 1 }; // считаем что пользователь с ID=1 залогинен
//   next();
// });

// // ===== Проверка сервера =====
// app.get("/", (req, res) => {
//   res.send("Server works!");
// });


// // ===== Маршрут просмотра профиля =====
// app.get("/profile/:id", (req, res) => {

//   const userId = parseInt(req.params.id, 10);

//   // проверка доступа
//   if (req.user.id !== userId) {
//     return res.status(403).send("Доступ запрещен");
//   }

//   const user = users.find(u => u.id === userId);

//   if (!user) {
//     return res.status(404).send("Пользователь не найден");
//   }

//   res.json({
//     username: user.username,
//     email: user.email,
//     name: user.name
//   });

// });


// // ===== Маршрут изменения профиля =====
// app.put("/profile/:id", (req, res) => {

//   const userId = parseInt(req.params.id, 10);

//   // проверка доступа
//   if (req.user.id !== userId) {
//     return res.status(403).send("Доступ запрещен");
//   }

//   const user = users.find(u => u.id === userId);

//   if (!user) {
//     return res.status(404).send("Пользователь не найден");
//   }

//   const { email, name } = req.body;

//   if (email) user.email = email;
//   if (name) user.name = name;

//   res.send("Профиль обновлен");

// });


// // ===== Запуск сервера =====
// const PORT = 3333;

// app.listen(PORT, () => {
//   console.log(`Server running at http://localhost:${PORT}`);
// });


import express from "express";
import bcrypt from "bcrypt";

const app = express();
const PORT = 3333;

app.use(express.json());

const users = [];
let userId = 1;

// ===== Middleware: проверка смены пароля =====
const checkPasswordChange = (req, res, next) => {
  const { userId } = req.body;

  const user = users.find((u) => u.id === userId);

  if (user && user.mustChangePassword) {
    return res.status(403).send("You must change your password");
  }

  next();
};

// ===== Middleware: проверка роли admin =====
const checkAdmin = (req, res, next) => {
  const { userId } = req.body;

  const user = users.find((u) => u.id === userId);

  if (!user || user.role !== "admin") {
    return res.status(403).send("Access denied");
  }

  next();
};

// ===== Проверка сервера =====
app.get("/", (req, res) => {
  res.send("Server is running");
});

// ===== Регистрация =====
app.post("/register", async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password) {
    return res.status(400).send("Email and password required");
  }

  const existingUser = users.find((u) => u.email === email);

  if (existingUser) {
    return res.status(400).send("Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = {
    id: userId++,
    email,
    name,
    password: hashedPassword,
    role: "user",
    mustChangePassword: false,
  };

  users.push(newUser);

  res.status(201).json({ message: "User registered" });
});

// ===== Смена пароля =====
app.post("/change-password", async (req, res) => {
  const { userId, newPassword } = req.body;

  const user = users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).send("User not found");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  user.password = hashedPassword;
  user.mustChangePassword = false;

  res.send("Password changed");
});

// ===== Удаление аккаунта =====
app.post("/delete-account", checkPasswordChange, async (req, res) => {
  const { userId, password } = req.body;

  const userIndex = users.findIndex((u) => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).send("User not found");
  }

  const user = users[userIndex];

  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    return res.status(401).send("Wrong password");
  }

  users.splice(userIndex, 1);

  res.send("Account deleted");
});

// ===== Admin route =====
app.get("/admin", checkAdmin, (req, res) => {
  res.send("Welcome admin");
});

// ===== Смена email =====
app.post("/change-email", checkPasswordChange, async (req, res) => {
  const { userId, password, newEmail } = req.body;

  const user = users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).send("User not found");
  }

  const emailExists = users.find((u) => u.email === newEmail);

  if (emailExists) {
    return res.status(400).send("Email already used");
  }

  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    return res.status(401).send("Wrong password");
  }

  user.email = newEmail;

  res.send("Email updated");
});

app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});
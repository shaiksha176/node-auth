const express = require("express");
const app = express();
const jwt = require("jsonwebtoken");
const port = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, "your_jwt_secret_key", (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// admin middleware
const authorizeAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    req.user.checkedAdmin = true;
    next();
  } else {
    res.sendStatus(403);
  }
};

const thirdMiddleware = (req, res, next) => {
  console.log("Third middleware executed");
  next();
};

// register endpoint
app.post("/register", (req, res) => {
  // In a real application, you would save the user to the database here
  const user = { id: 1, username: "testuser", role: "admin" }; // Example user

  // Generate a JWT token
  const token = jwt.sign(user, "your_jwt_secret_key", { expiresIn: "1h" });

  res.json({ token });
});

// login endpoint
app.post("/login", (req, res) => {
  // In a real application, you would verify user credentials here
  const user = { id: 1, username: "testuser", role: "admin" }; // Example user

  // Generate a JWT token
  const token = jwt.sign(user, "your_jwt_secret_key", { expiresIn: "1h" });

  res.json({ token });
});

// protected endpoint
app.get("/protected", authenticateToken, (req, res) => {
  res.json({ message: "This is a protected route", user: req.user });
});

// admin-only endpoint
app.get(
  "/admin",
  authenticateToken,
  thirdMiddleware,
  authorizeAdmin,
  (req, res) => {
    res.json({ message: "This is an admin-only route", user: req.user });
  }
);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

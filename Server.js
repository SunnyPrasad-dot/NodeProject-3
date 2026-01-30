const express = require("express");
const { readFile, writeFile } = require("fs").promises;

const server = express();
const SERVER_PORT = 3000;

server.use(express.json());

const checkMoviePayload = (req, res, next) => {
  const body = req.body;
  const issues = [];

  if (typeof body.username !== "string") {
    issues.push("username should be a string");
  }

  if (typeof body.ID !== "number") {
    issues.push("ID should be a number");
  }

  if (typeof body.Rating !== "number") {
    issues.push("Rating should be a number");
  }

  if (typeof body.Description !== "string") {
    issues.push("Description should be a string");
  }

  if (typeof body.Genre !== "string") {
    issues.push("Genre should be a string");
  }

  if (!Array.isArray(body.Cast)) {
    issues.push("Cast should be an array");
  } else if (body.Cast.some(member => typeof member !== "string")) {
    issues.push("Each Cast member must be a string");
  }

  if (issues.length) {
    return res.status(400).json({
      success: false,
      message: "Invalid request body",
      errors: issues
    });
  }

  next();
};

server.post("/data", checkMoviePayload, async (req, res) => {
  try {
    const fileContent = await readFile("store.json", "utf8");
    const jsonData = JSON.parse(fileContent);

    jsonData.todos = [...jsonData.todos, req.body];

    await writeFile(
      "store.json",
      JSON.stringify(jsonData, null, 2)
    );

    res.json({
      success: true,
      message: "Data added successfully"
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

server.all("*", (req, res) => {
  res.status(404).json({
    error: "Route not found"
  });
});

server.listen(SERVER_PORT, () => {
  console.log(`Server running at port ${SERVER_PORT}`);
});

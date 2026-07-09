import express from "express";
import db from "#db/client";

const app = express();

app.use(express.json());

//ROUTES

//GET THE FILES
app.get("/files", async (req, res, next) => {
  try {
    const sql = `
        SELECT files.*, folders.name AS folder_name
        FROM files
        JOIN folders On files.folder_id = folders.id
        `;
    const { rows } = await db.query(sql);
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

//get folders
app.get("/folders", async (req, res, next) => {
  try {
    const { rows } = await db.query("SELECT * FROM folders");
    res.json(rows);
  } catch (error) {
    next(error);
  }
});
//get folders ID
app.get("/folders/:id", async (req, res, next) => {
  try {
    const folderId = req.params.id;
    const sql = `
        SELECT
        folders.id,
        folders.name,
        COALESCE(
        json_agg(
        json_build_object('id', files.id, 'name', files.name, 'size', files.size,'folder_id', files.folder_id)
        ) FILTER (WHERE files.id IS NOT NULL),
         '[]'
         ) AS files
          FROM folders
          LEFT JOIN files ON folders.id = files.folder_id
          WHERE folders.id = $1
          GROUP BY folders.id
          `;
    const { rows } = await db.query(sql, [folderId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Folder not found!" });
    }
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});
//POST folders w/id & files
app.post("/folders/:id/files", async (req, res, next) => {
  try {
    const folderId = req.params.id;

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: "Request body is required" });
    }
    const { name, size } = req.body;
    if (!name || size === undefined) {
      return res
        .status(400)
        .json({ error: "Missing required fields: name, size" });
    }

    const folderCheck = await db.query("SELECT * FROM folders WHERE id = $1", [
      folderId,
    ]);
    if (folderCheck.rows.length === 0) {
      return res.status(404).json({ error: "Target folder not found" });
    }
    const sql = `
        INSERT INTO files (name, size, folder_id)
        VALUES ($1, $2, $3)
        RETURNING *;
        `;
    const { rows } = await db.query(sql, [name, size, folderId]);

    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

//global error handling
app.use((error, req, res, next) => {
  console.error(error.stack);
  res.status(error.status || 500).json({
    error: error.message || "Internal Server error",
  });
});
export default app;

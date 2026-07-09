import "dotenv/config";
import db from "#db/client";

// await db.connect();
// await seed();
// await db.end();
// console.log("🌱 Database seeded.");

export async function seed() {
  // TODO
  console.log("Seeding data...");

  await db.query("TRUNCATE TABLE folders, files RESTART IDENTITY CASCADE;");

  const folderNames = ["Documents", "Images", "Source Code"];
  const folderIds = [];

  for (const name of folderNames) {
    const res = await db.query(
      "INSERT INTO folders (name) VALUES ($1) RETURNING id;",
      [name],
    );
    folderIds.push(res.rows[0].id);
  }
  console.log(`Seeded ${folderIds.length} folders.`);

  const filesToSeed = [
    //doc
    ["resume.pdf", 1024, folderIds[0]],
    ["taxes_2025.xlsx", 2048, folderIds[0]],
    ["notes.txt", 512, folderIds[0]],
    ["project_proposal.docx", 4096, folderIds[0]],
    ["todo_list.md", 256, folderIds[0]],

    ["profile_pic.png", 51200, folderIds[1]],
    ["vacation_beach.jpg", 204800, folderIds[1]],
    ["logo_transparent.png", 12800, folderIds[1]],
    ["screenshot_bug.png", 95400, folderIds[1]],
    ["family_photo.jpeg", 307200, folderIds[1]],
    // //source
    ["index.js", 120, folderIds[2]],
    ["styles.css", 450, folderIds[2]],
    ["server.js", 890, folderIds[2]],
    ["package.json", 310, folderIds[2]],
    ["README.md", 150, folderIds[2]],
  ];
  for (const file of filesToSeed) {
    await db.query(
      "INSERT INTO files (name, size, folder_id) VALUES ($1, $2, $3);",
      file,
    );
  }
  console.log(`Seeded ${filesToSeed.length} files succesfully!`);
}
if (
  typeof process !== "undefined" &&
  process.argv &&
  (process.argv[1] === new URL(import.meta.url).pathname ||
    process.argv[1]?.endsWith("seed.js"))
) {
  (async () => {
    try {
      await db.connect();
      await seed();
      console.log("🌱 Standalone database seed complete.");
    } catch (err) {
      console.error("Error during standalone seeding:", err);
    } finally {
      await db.end();
    }
  })();
}

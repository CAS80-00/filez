-- TODO
DROP TABLE IF EXISTS files;
DROP TABLE IF EXISTS folders;

--create the folder
CREATE TABLE folders (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

--CREATE THE FILE TABLE
CREATE TABLE files (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    size INTEGER NOT NULL,
    folder_id INTEGER NOT NULL,

    --1 TO MANY RELT W/CASCADE DEL
    CONSTRAINT fk_folder_id
    FOREIGN KEY (folder_id)
    REFERENCES folders(id)
    ON DELETE CASCADE,

    --UNIQUE CONSTRAINT
    CONSTRAINT unique_file_in_folder UNIQUE (name, folder_id)
);
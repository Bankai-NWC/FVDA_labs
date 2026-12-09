CREATE TABLE IF NOT EXISTS student_record (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  group_code VARCHAR(32) NOT NULL
);

TRUNCATE TABLE student_record RESTART IDENTITY;

INSERT INTO student_record (full_name, group_code)
VALUES ('Вакуленко Георгій Олексійович', '6.1214-пі-2');
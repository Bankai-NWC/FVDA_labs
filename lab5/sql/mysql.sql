SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS student_record (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  group_code VARCHAR(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

TRUNCATE TABLE student_record;

INSERT INTO student_record (full_name, group_code)
VALUES ('Вакуленко Георгій Олексійович', '6.1214-пі-2');
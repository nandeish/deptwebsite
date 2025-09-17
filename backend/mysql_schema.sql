
-- Database: aiml_ds_dept
CREATE DATABASE IF NOT EXISTS aiml_ds_dept;
USE aiml_ds_dept;

-- Users table (students, faculty, admin)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('student','faculty','admin') DEFAULT 'student',
  department VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Directory table (faculty/staff, for public listing)
CREATE TABLE IF NOT EXISTS directory (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  designation VARCHAR(100),
  office VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Labs table
CREATE TABLE IF NOT EXISTS labs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  incharge_id INT,
  FOREIGN KEY (incharge_id) REFERENCES users(id)
);

-- Faculty-Lab assignment (many-to-many)
CREATE TABLE IF NOT EXISTS labs_faculty (
  lab_id INT NOT NULL,
  faculty_id INT NOT NULL,
  PRIMARY KEY (lab_id, faculty_id),
  FOREIGN KEY (lab_id) REFERENCES labs(id),
  FOREIGN KEY (faculty_id) REFERENCES users(id)
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  faculty_id INT,
  year YEAR,
  FOREIGN KEY (faculty_id) REFERENCES users(id)
);

-- Projects-Students assignment (many-to-many)
CREATE TABLE IF NOT EXISTS projects_students (
  project_id INT NOT NULL,
  student_id INT NOT NULL,
  PRIMARY KEY (project_id, student_id),
  FOREIGN KEY (project_id) REFERENCES projects(id),
  FOREIGN KEY (student_id) REFERENCES users(id)
);

-- Attendance table (faculty marks attendance for students)
CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  faculty_id INT NOT NULL,
  date DATE NOT NULL,
  status ENUM('present','absent','leave') NOT NULL,
  FOREIGN KEY (student_id) REFERENCES users(id),
  FOREIGN KEY (faculty_id) REFERENCES users(id)
);

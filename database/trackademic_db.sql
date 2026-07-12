-- =====================================================================
-- TRACKADEMIC DATABASE (Student Side)
-- Run this whole file in phpMyAdmin (XAMPP) -> SQL tab, or:
--   mysql -u root < trackademic_db.sql
-- Login account seeded below:
--   SR-Code : 23-74644
--   Password: password123   (stored as MD5 hash)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS trackademic_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE trackademic_db;

DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS learning_materials;
DROP TABLE IF EXISTS class_posts;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS announcements;
DROP TABLE IF EXISTS scores;
DROP TABLE IF EXISTS classworks;
DROP TABLE IF EXISTS enrollments;
DROP TABLE IF EXISTS class_schedules;
DROP TABLE IF EXISTS classes;
DROP TABLE IF EXISTS instructors;
DROP TABLE IF EXISTS students;

-- ---------------------------------------------------------------------
-- TABLES
-- ---------------------------------------------------------------------

CREATE TABLE students (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  sr_code        VARCHAR(20)  NOT NULL UNIQUE,
  password       VARCHAR(255) NOT NULL, -- MD5 hash
  firstname      VARCHAR(50)  NOT NULL,
  middle_initial VARCHAR(30)  DEFAULT '',
  lastname       VARCHAR(50)  NOT NULL,
  section        VARCHAR(50)  DEFAULT '',
  year_level     INT          DEFAULT 1,
  email          VARCHAR(100) DEFAULT '',
  created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE instructors (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  fullname VARCHAR(100) NOT NULL
);

CREATE TABLE classes (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  class_code    VARCHAR(30)  NOT NULL UNIQUE,
  class_title   VARCHAR(150) NOT NULL,
  course_name   VARCHAR(150) NOT NULL,
  instructor_id INT          NOT NULL,
  school_year   VARCHAR(20)  NOT NULL,
  semester      VARCHAR(30)  NOT NULL,
  status        ENUM('Active','Archived') DEFAULT 'Active',
  FOREIGN KEY (instructor_id) REFERENCES instructors(id)
);

CREATE TABLE class_schedules (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  class_id    INT         NOT NULL,
  day_of_week VARCHAR(15) NOT NULL,
  start_time  TIME        NOT NULL,
  end_time    TIME        NOT NULL,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
);

CREATE TABLE enrollments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  class_id   INT NOT NULL,
  student_id INT NOT NULL,
  joined_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_enrollment (class_id, student_id),
  FOREIGN KEY (class_id)   REFERENCES classes(id)  ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE classworks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  class_id    INT          NOT NULL,
  title       VARCHAR(150) NOT NULL,
  total_items INT          NOT NULL,
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
);

CREATE TABLE scores (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  classwork_id INT NOT NULL,
  student_id   INT NOT NULL,
  score        INT NOT NULL,
  UNIQUE KEY uq_score (classwork_id, student_id),
  FOREIGN KEY (classwork_id) REFERENCES classworks(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id)   REFERENCES students(id)   ON DELETE CASCADE
);

CREATE TABLE announcements (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  title      VARCHAR(150) NOT NULL,
  message    TEXT         NOT NULL,
  created_at DATETIME     DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT          NOT NULL,
  sender     VARCHAR(100) NOT NULL,
  message    TEXT         NOT NULL,
  is_read    TINYINT(1)   DEFAULT 0,
  created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE class_posts (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  class_id   INT  NOT NULL,
  student_id INT  NULL,
  message    TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
);

CREATE TABLE learning_materials (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  class_id    INT          NOT NULL,
  title       VARCHAR(150) NOT NULL,
  description VARCHAR(255) DEFAULT '',
  file_type   VARCHAR(10)  DEFAULT 'pdf', -- pdf | ppt | doc
  posted_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
);

CREATE TABLE attendance (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  class_id   INT         NOT NULL,
  student_id INT         NOT NULL,
  att_date   DATE        NOT NULL,
  time_in    TIME        NULL,
  status     VARCHAR(30) NOT NULL, -- 'Present - On Time' | 'Late' | 'Absent'
  points     INT         DEFAULT 0, -- deduction: 0 = none, -5 = absent
  FOREIGN KEY (class_id)   REFERENCES classes(id)  ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------------
-- SEED DATA
-- ---------------------------------------------------------------------

-- Password for all students is MD5('password123')
INSERT INTO students (sr_code, password, firstname, middle_initial, lastname, section, year_level, email) VALUES
('23-74644', '482c811da5d5b4bc6d497ffa98491e38', 'Felman', 'I', 'Eleponga', 'BSIT BA-3102', 3, '23-74644@g.batstate-u.edu.ph'),
('23-70001', '482c811da5d5b4bc6d497ffa98491e38', 'Kristine',        'P',         'De Torres',    'BSIT BA-3102', 3, '23-70001@g.batstate-u.edu.ph'),
('23-70002', '482c811da5d5b4bc6d497ffa98491e38', 'Mac Millan',      'M',         'Abrenica',     'BSIT BA-3102', 3, '23-70002@g.batstate-u.edu.ph'),
('23-70003', '482c811da5d5b4bc6d497ffa98491e38', 'John Eduard',     'A',         'De Villa',     'BSIT BA-3102', 3, '23-70003@g.batstate-u.edu.ph'),
('23-70004', '482c811da5d5b4bc6d497ffa98491e38', 'Regie',           'D',         'Barcelon',     'BSIT BA-3102', 3, '23-70004@g.batstate-u.edu.ph'),
('23-70005', '482c811da5d5b4bc6d497ffa98491e38', 'Shekainah Sandy', 'L',         'Aquino',       'BSIT BA-3102', 3, '23-70005@g.batstate-u.edu.ph'),
('23-70006', '482c811da5d5b4bc6d497ffa98491e38', 'Jan Emmanuel',    'M',         'Formentos',    'BSIT BA-3102', 3, '23-70006@g.batstate-u.edu.ph'),
('23-70007', '482c811da5d5b4bc6d497ffa98491e38', 'Neil Carlo',      'M',         'Delmo',        'BSIT BA-3102', 3, '23-70007@g.batstate-u.edu.ph'),
('23-70008', '482c811da5d5b4bc6d497ffa98491e38', 'Jessa Marie',     'E',         'Bebita',       'BSIT BA-3102', 3, '23-70008@g.batstate-u.edu.ph'),
('23-70009', '482c811da5d5b4bc6d497ffa98491e38', 'Djanisse',        'N',         'Villaflor',    'BSIT BA-3102', 3, '23-70009@g.batstate-u.edu.ph'),
('23-70010', '482c811da5d5b4bc6d497ffa98491e38', 'Dorina',          'R',         'Cables',       'BSIT BA-3102', 3, '23-70010@g.batstate-u.edu.ph'),
('23-70011', '482c811da5d5b4bc6d497ffa98491e38', 'Khriz Viyel',     'Paraoan',   'Ellao',        'BSIT BA-3102', 3, '23-70011@g.batstate-u.edu.ph'),
('23-70012', '482c811da5d5b4bc6d497ffa98491e38', 'Mary Jhezl',      'B',         'Baldos',       'BSIT BA-3102', 3, '23-70012@g.batstate-u.edu.ph'),
('23-70013', '482c811da5d5b4bc6d497ffa98491e38', 'Xyreel',          'C',         'Laguras',      'BSIT BA-3102', 3, '23-70013@g.batstate-u.edu.ph'),
('23-70014', '482c811da5d5b4bc6d497ffa98491e38', 'Aple Shane',      'C',         'Ramos',        'BSIT BA-3102', 3, '23-70014@g.batstate-u.edu.ph'),
('23-70015', '482c811da5d5b4bc6d497ffa98491e38', 'Amber Gwenn',     'R',         'Balboa',       'BSIT BA-3102', 3, '23-70015@g.batstate-u.edu.ph'),
('23-70016', '482c811da5d5b4bc6d497ffa98491e38', 'Zeth Ramzy',      'A',         'Pagcaliwagan', 'BSIT BA-3102', 3, '23-70016@g.batstate-u.edu.ph'),
('23-70017', '482c811da5d5b4bc6d497ffa98491e38', 'Andre',           'Asumbrado', 'Cachola',      'BSIT BA-3102', 3, '23-70017@g.batstate-u.edu.ph'),
('23-70018', '482c811da5d5b4bc6d497ffa98491e38', 'Jeric',           'B',         'De Ocampo',    'BSIT BA-3102', 3, '23-70018@g.batstate-u.edu.ph'),
('23-70019', '482c811da5d5b4bc6d497ffa98491e38', 'Aeron',           'M',         'Salanguit',    'BSIT BA-3102', 3, '23-70019@g.batstate-u.edu.ph'),
('23-70020', '482c811da5d5b4bc6d497ffa98491e38', 'Linux Mandrake',  'S',         'Adona',        'BSIT BA-3102', 3, '23-70020@g.batstate-u.edu.ph'),
('23-70021', '482c811da5d5b4bc6d497ffa98491e38', 'Hanns Christian', 'L',         'Donor',        'BSIT BA-3102', 3, '23-70021@g.batstate-u.edu.ph'),
('23-70022', '482c811da5d5b4bc6d497ffa98491e38', 'Ezra',            'D',         'Depeña',       'BSIT BA-3102', 3, '23-70022@g.batstate-u.edu.ph'),
('23-70023', '482c811da5d5b4bc6d497ffa98491e38', 'Axle Iverson',    'M',         'Hernando',     'BSIT BA-3102', 3, '23-70023@g.batstate-u.edu.ph'),
('23-70024', '482c811da5d5b4bc6d497ffa98491e38', 'John Dave',       'Alday',     'Briones',      'BSIT BA-3102', 3, '23-70024@g.batstate-u.edu.ph');

INSERT INTO instructors (fullname) VALUES
('Jason C. Magsino');

-- Class 3 (it332) has NO enrollment yet — use it to demo the "Join Class" feature!
INSERT INTO classes (class_code, class_title, course_name, instructor_id, school_year, semester, status) VALUES
('lglusio9',   'WEB SYSTEMS AND TECHNOLOGIES BSIT BA-3102',        'Web Systems and Technologies',                  1, '2025-2026', 'First Semester', 'Archived'),
('appdev3302', 'APPLICATION DEVELOPMENT - BSIT BA 3302 BSIT BA-3102', 'Application Development and Emerging Technologies', 1, '2025-2026', 'Midterm', 'Active'),
('it332',      'IT 332 - INTEGRATIVE PROGRAMMING AND TECHNOLOGIES BSIT BA-3102', 'Integrative Programming and Technologies', 1, '2025-2026', 'Midterm', 'Active');

INSERT INTO class_schedules (class_id, day_of_week, start_time, end_time) VALUES
(1, 'Thursday',  '13:00:00', '15:00:00'),
(1, 'Friday',    '13:00:00', '16:00:00'),
(2, 'Monday',    '07:30:00', '12:00:00'),
(2, 'Wednesday', '07:30:00', '12:00:00'),
(3, 'Tuesday',   '13:00:00', '16:00:00');

INSERT INTO enrollments (class_id, student_id) VALUES
(1, 1),
(2, 1);

-- Enroll all classmates in both of Felman's classes
INSERT INTO enrollments (class_id, student_id)
SELECT c.id, s.id
FROM classes c, students s
WHERE c.class_code IN ('lglusio9', 'appdev3302')
  AND s.sr_code LIKE '23-700%';

INSERT INTO classworks (class_id, title, total_items, created_at) VALUES
(1, 'HTML Activity 1',                                          100, '2025-08-20 10:00:00'),
(1, 'HTML Activity 2 & Assignment 1',                           100, '2025-08-27 10:00:00'),
(1, 'HTML & CSS Quiz1',                                          20, '2025-09-03 10:00:00'),
(1, 'Css Activity',                                             100, '2025-09-10 10:00:00'),
(1, 'Bootstrap Activity',                                       100, '2025-09-17 10:00:00'),
(1, 'Midterm Examination Results',                               60, '2025-10-01 10:00:00'),
(1, 'Midterm Lab Exam Result',                                  100, '2025-10-08 10:00:00'),
(1, 'Php Mysql, Session, Crud with Login and Logout features',  100, '2025-11-05 10:00:00'),
(1, 'Chapter Test',                                              30, '2025-11-19 10:00:00'),
(2, 'Navigation in React Native (Stack, Tab and Drawer) - LAB Activity', 100, '2026-07-08 09:00:00'),
(2, 'Laboratory Exam AppDev - Midterm',                         100, '2026-07-08 09:30:00'),
(3, 'REST API Integration - LAB Activity',                       50, '2026-07-09 10:00:00');

INSERT INTO scores (classwork_id, student_id, score) VALUES
(1,  1, 97),
(2,  1, 97),
(3,  1, 10),
(4,  1, 89),
(5,  1, 73),
(6,  1, 34),
(7,  1, 100),
(8,  1, 95),
(9,  1, 14),
(10, 1, 95),
(11, 1, 88);

INSERT INTO announcements (title, message, created_at) VALUES
('Welcome To Trackademic System',
'Welcome Back, Future IT Professionals!!

Hi everyone!
Panibagong semester na naman—fresh start, new challenges, at syempre bagong learnings.

As IT students, hindi lang tayo basta nag-aaral ng codes o systems. We''re training ourselves to solve real-world problems, to innovate, and to think like future developers, engineers, and tech leaders. ⚡

This school year, let''s push ourselves to:
✅ Explore beyond the basics
✅ Collaborate and share ideas
✅ Fail fast, learn faster',
'2025-08-17 23:45:00');

INSERT INTO notifications (student_id, sender, message, is_read, created_at) VALUES
(1, 'Jason C. Magsino', 'New classwork ''HTML Activity 1'' has been added.',                                                    0, '2025-08-20 10:05:00'),
(1, 'Jason C. Magsino', 'New classwork ''HTML Activity 2 & Assignment 1'' has been added.',                                     0, '2025-08-27 10:05:00'),
(1, 'Jason C. Magsino', 'New classwork ''HTML & CSS Quiz1'' has been added.',                                                   0, '2025-09-03 10:05:00'),
(1, 'Jason C. Magsino', 'New classwork ''Css Activity'' has been added.',                                                       0, '2025-09-10 10:05:00'),
(1, 'Jason C. Magsino', 'New classwork ''Bootstrap Activity'' has been added.',                                                 0, '2025-09-17 10:05:00'),
(1, 'Jason C. Magsino', 'New classwork ''Midterm Examination Results'' has been added.',                                        0, '2025-10-01 10:05:00'),
(1, 'Jason C. Magsino', 'New classwork ''Midterm Lab Exam Result'' has been added.',                                            0, '2025-10-08 10:05:00'),
(1, 'Jason C. Magsino', 'New classwork ''Php Mysql, Session, Crud with Login and Logout features'' has been added.',            0, '2025-11-05 10:05:00'),
(1, 'Jason C. Magsino', 'New classwork ''Chapter Test'' has been added.',                                                       0, '2025-11-19 10:05:00'),
(1, 'Jason C. Magsino', 'New classwork ''Laboratory Exam AppDev - Midterm'' has been added.',                                   0, '2026-07-08 09:35:00'),
(1, 'Jason C. Magsino', 'New classwork ''Navigation in React Native (Stack, Tab and Drawer) - LAB Activity'' has been added.',  0, '2026-07-08 09:40:00');

INSERT INTO learning_materials (class_id, title, description, file_type, posted_at) VALUES
(1, 'Web Systems and Technologies Project Documentation Template', 'God bless!',                                      'pdf', '2025-11-11 13:31:00'),
(1, 'Introduction to MVC and Web Frameworks',                      'Practice the setup of CodeIgniter 4',             'ppt', '2025-11-11 13:24:00'),
(1, 'Php CRUD, SESSION LAB ACTIVITY',                              'Please follow the given instruction. Thank you!', 'doc', '2025-11-07 13:22:00'),
(1, 'PHP_MySQL',                                                   'Practice and Review',                             'ppt', '2025-10-26 23:25:00'),
(2, 'React Native Navigation (Stack, Tab and Drawer)',             'Review this before the LAB activity.',            'ppt', '2026-07-06 09:00:00'),
(2, 'Axios + Express + MySQL Setup Guide',                         'Follow this for your mobile app activity.',       'pdf', '2026-07-08 10:00:00');

-- Attendance for Felman (21 present + 1 absent = 95 total points at Web Systems)
-- Total Points = 100 + SUM(points)
INSERT INTO attendance (class_id, student_id, att_date, time_in, status, points) VALUES
(1, 1, '2025-08-22', '13:05:00', 'Present - On Time', 0),
(1, 1, '2025-08-28', '13:00:00', 'Present - On Time', 0),
(1, 1, '2025-08-29', '13:04:00', 'Present - On Time', 0),
(1, 1, '2025-09-04', '13:00:00', 'Present - On Time', 0),
(1, 1, '2025-09-05', '13:04:00', 'Present - On Time', 0),
(1, 1, '2025-09-11', '13:00:00', 'Present - On Time', 0),
(1, 1, '2025-09-18', '13:01:00', 'Present - On Time', 0),
(1, 1, '2025-09-19', '13:01:00', 'Present - On Time', 0),
(1, 1, '2025-09-25', '13:02:00', 'Present - On Time', 0),
(1, 1, '2025-09-26', '13:00:00', 'Present - On Time', 0),
(1, 1, '2025-10-30', '13:04:00', 'Present - On Time', 0),
(1, 1, '2025-11-06', '13:00:00', 'Present - On Time', 0),
(1, 1, '2025-11-07', '13:08:00', 'Present - On Time', 0),
(1, 1, '2025-11-13', '13:00:00', 'Present - On Time', 0),
(1, 1, '2025-11-14', '13:00:00', 'Present - On Time', 0),
(1, 1, '2025-11-20', '13:05:00', 'Present - On Time', 0),
(1, 1, '2025-11-21', '13:00:00', 'Present - On Time', 0),
(1, 1, '2025-11-27', '13:03:00', 'Present - On Time', 0),
(1, 1, '2025-11-28', '13:02:00', 'Present - On Time', 0),
(1, 1, '2025-12-04', '13:00:00', 'Present - On Time', 0),
(1, 1, '2025-12-05', '13:02:00', 'Present - On Time', 0),
(1, 1, '2025-12-11', NULL,       'Absent',            -5),
(2, 1, '2026-06-29', '07:30:00', 'Present - On Time', 0),
(2, 1, '2026-07-01', '07:32:00', 'Present - On Time', 0),
(2, 1, '2026-07-06', '07:30:00', 'Present - On Time', 0),
(2, 1, '2026-07-08', '07:31:00', 'Present - On Time', 0);

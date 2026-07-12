import express, { Request, Response } from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import crypto from 'crypto';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

// local database configuration (XAMPP defaults)
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'trackademic_db',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
});

// Helper function
const md5Hash = (text: string): string => {
  return crypto.createHash('md5').update(text).digest('hex');
};

app.get('/api/test', (req: Request, res: Response) => {
  res.json({
    status: 'Trackademic API is running!',
    oras: new Date().toLocaleTimeString(),
  });
});

// LOGIN API ENDPOINT
app.post('/api/login', async (req: Request, res: Response): Promise<any> => {
  const { sr_code, password } = req.body;
  try {
    const [rows]: any = await pool.query('SELECT * FROM students WHERE sr_code = ?', [sr_code]);
    if (rows.length === 0) {
      return res.status(400).json({ error: 'Wrong SR-Code or password.' });
    }

    const student = rows[0];
    const hashedInputPassword = md5Hash(password);

    if (hashedInputPassword !== student.password) {
      return res.status(400).json({ error: 'Wrong SR-Code or password.' });
    }

    delete student.password;
    return res.json({ success: true, student });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// GET STUDENT PROFILE
app.get('/api/students/:id', async (req: Request, res: Response): Promise<any> => {
  try {
    const [rows]: any = await pool.query(
      'SELECT id, sr_code, firstname, middle_initial, lastname, section, year_level, email FROM students WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Student not found.' });
    }
    return res.json({ success: true, student: rows[0] });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// UPDATE STUDENT PROFILE
app.put('/api/students/:id', async (req: Request, res: Response): Promise<any> => {
  const { firstname, middle_initial, lastname, section, year_level, email } = req.body;
  try {
    await pool.query(
      'UPDATE students SET firstname = ?, middle_initial = ?, lastname = ?, section = ?, year_level = ?, email = ? WHERE id = ?',
      [firstname, middle_initial, lastname, section, year_level, email, req.params.id]
    );
    const [rows]: any = await pool.query(
      'SELECT id, sr_code, firstname, middle_initial, lastname, section, year_level, email FROM students WHERE id = ?',
      [req.params.id]
    );
    return res.json({ success: true, student: rows[0] });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// GET STUDENT CLASSES (with schedules)
app.get('/api/students/:id/classes', async (req: Request, res: Response): Promise<any> => {
  try {
    const [classes]: any = await pool.query(
      `SELECT c.id, c.class_code, c.class_title, c.course_name, c.school_year, c.semester, c.status,
              i.fullname AS instructor
       FROM classes c
       JOIN enrollments e ON e.class_id = c.id
       JOIN instructors i ON i.id = c.instructor_id
       WHERE e.student_id = ?
       ORDER BY c.status = 'Active' DESC, c.id`,
      [req.params.id]
    );

    for (const cls of classes) {
      const [schedules]: any = await pool.query(
        `SELECT day_of_week, start_time, end_time
         FROM class_schedules
         WHERE class_id = ?
         ORDER BY FIELD(day_of_week,'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')`,
        [cls.id]
      );
      cls.schedules = schedules;
    }

    return res.json({ success: true, classes });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// GET STUDENT PERFORMANCE (classworks with scores)
app.get('/api/students/:id/performance', async (req: Request, res: Response): Promise<any> => {
  try {
    const [rows]: any = await pool.query(
      `SELECT c.id AS class_id, c.class_code, c.course_name, c.school_year, c.semester,
              cw.id AS classwork_id, cw.title, cw.total_items, s.score,
              ROUND(s.score / cw.total_items * 100, 2) AS average
       FROM classworks cw
       JOIN classes c ON c.id = cw.class_id
       JOIN enrollments e ON e.class_id = c.id AND e.student_id = ?
       LEFT JOIN scores s ON s.classwork_id = cw.id AND s.student_id = e.student_id
       ORDER BY c.id, cw.id`,
      [req.params.id]
    );
    return res.json({ success: true, performance: rows });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// GET ALL ANNOUNCEMENTS
app.get('/api/announcements', async (req: Request, res: Response): Promise<any> => {
  try {
    const [rows]: any = await pool.query('SELECT * FROM announcements ORDER BY created_at DESC');
    return res.json({ success: true, announcements: rows });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// GET STUDENT NOTIFICATIONS
app.get('/api/students/:id/notifications', async (req: Request, res: Response): Promise<any> => {
  try {
    const [rows]: any = await pool.query(
      'SELECT * FROM notifications WHERE student_id = ? ORDER BY created_at DESC',
      [req.params.id]
    );
    return res.json({ success: true, notifications: rows });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// MARK ALL NOTIFICATIONS AS READ
app.post('/api/students/:id/notifications/read', async (req: Request, res: Response): Promise<any> => {
  try {
    await pool.query('UPDATE notifications SET is_read = 1 WHERE student_id = ?', [req.params.id]);
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// GET CLASS POSTS (Stream tab)
app.get('/api/classes/:id/posts', async (req: Request, res: Response): Promise<any> => {
  try {
    const [rows]: any = await pool.query(
      'SELECT * FROM class_posts WHERE class_id = ? ORDER BY created_at DESC',
      [req.params.id]
    );
    return res.json({ success: true, posts: rows });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// GET CLASS LEARNING MATERIALS
app.get('/api/classes/:id/materials', async (req: Request, res: Response): Promise<any> => {
  try {
    const [rows]: any = await pool.query(
      'SELECT * FROM learning_materials WHERE class_id = ? ORDER BY posted_at DESC',
      [req.params.id]
    );
    return res.json({ success: true, materials: rows });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// GET CLASSMATES (students in the class, excluding the requester)
app.get('/api/classes/:id/classmates', async (req: Request, res: Response): Promise<any> => {
  const excludeId = req.query.exclude ?? 0;
  try {
    const [rows]: any = await pool.query(
      `SELECT s.id, s.sr_code, s.firstname, s.middle_initial, s.lastname, s.email
       FROM students s
       JOIN enrollments e ON e.student_id = s.id
       WHERE e.class_id = ? AND s.id != ?
       ORDER BY s.lastname, s.firstname`,
      [req.params.id, excludeId]
    );
    return res.json({ success: true, classmates: rows });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// GET STUDENT ATTENDANCE FOR A CLASS
app.get(
  '/api/classes/:classId/attendance/:studentId',
  async (req: Request, res: Response): Promise<any> => {
    try {
      const [rows]: any = await pool.query(
        `SELECT att_date, time_in, status, points
         FROM attendance
         WHERE class_id = ? AND student_id = ?
         ORDER BY att_date`,
        [req.params.classId, req.params.studentId]
      );
      const totalPoints = 100 + rows.reduce((sum: number, r: any) => sum + r.points, 0);
      return res.json({ success: true, attendance: rows, totalPoints });
    } catch (error) {
      return res.status(500).json({ error: (error as Error).message });
    }
  }
);

// JOIN CLASS (by class code)
app.post('/api/students/:id/join-class', async (req: Request, res: Response): Promise<any> => {
  const { class_code } = req.body;
  try {
    const [classes]: any = await pool.query('SELECT * FROM classes WHERE class_code = ?', [class_code]);
    if (classes.length === 0) {
      return res.status(404).json({ error: 'Class code not found.' });
    }

    const [existing]: any = await pool.query(
      'SELECT id FROM enrollments WHERE class_id = ? AND student_id = ?',
      [classes[0].id, req.params.id]
    );
    if (existing.length > 0) {
      return res.status(400).json({ error: 'You are already enrolled in this class.' });
    }

    await pool.query('INSERT INTO enrollments (class_id, student_id) VALUES (?, ?)', [
      classes[0].id,
      req.params.id,
    ]);
    return res.status(201).json({ success: true, class: classes[0] });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API Server running on port ${PORT}`);
  console.log('Make sure XAMPP MySQL is running and trackademic_db is imported.');
});

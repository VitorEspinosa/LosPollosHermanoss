import express from 'express';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';
import bcrypt from 'bcrypt';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import session from 'express-session';

const app = express();
const port = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: 'seusegredo123', 
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 dia
}));

const db = await open({
  filename: './database.db',
  driver: sqlite3.Database
});

await db.exec(`
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fullname TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL
);
`);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public','desktop', 'login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'desktop', 'register.html'));
});

/* ================= REGISTER ================= */
app.post('/api/register', async (req, res) => {
  try {
    const { fullname, email, password, confirmPassword } = req.body;

    if (!fullname || !email || !password || !confirmPassword)
      return res.status(400).json({ erro: 'Preencha todos os campos.' });

    if (password !== confirmPassword)
      return res.status(400).json({ erro: 'Senhas não conferem.' });

    const exists = await db.get('SELECT id FROM users WHERE email=?', [email]);
    if (exists)
      return res.status(400).json({ erro: 'Email já cadastrado.' });

    const hash = await bcrypt.hash(password, 10);

    await db.run(
      'INSERT INTO users (fullname,email,password) VALUES (?,?,?)',
      [fullname, email, hash]
    );

    res.json({ sucesso: true });

  } catch (err) {
    res.status(500).json({ erro: 'Erro no cadastro.' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    const user = await db.get('SELECT * FROM users WHERE email=?', [email]);

    if (!user)
      return res.status(401).json({ erro: 'Usuário ou senha incorretos.' });

    const ok = await bcrypt.compare(senha, user.password);

    if (!ok)
      return res.status(401).json({ erro: 'Usuário ou senha incorretos.' });

    // Retorna sucesso e o nome do usuário
    res.json({ sucesso: true, nome: user.fullname });

  } catch {
    res.status(500).json({ erro: 'Erro no login.' });
  }
});


/* ================= LOGOUT ================= */
app.post('/api/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ erro: 'Erro ao sair.' });
    res.json({ sucesso: true });
  });
});

/* ================= USUÁRIO LOGADO ================= */
app.get('/api/me', (req, res) => {
  if (req.session.userId) {
    res.json({ logado: true, nome: req.session.userName });
  } else {
    res.json({ logado: false });
  }
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});

import { Router } from 'express';
import { query, exec } from '../db';
import { generateToken, verifyToken } from '../jwt';
import bcrypt from 'bcrypt';

// 型をインポートする
import type { Request, Response } from 'express';

interface User {
  id: number;
  email: string;
  password: string;
}

// ルーティング操作用オブジェクト
const router = Router();

// ユーザーを登録するルート
router.post('/register', async (req, res) => {
  const { email, password }: { email: string; password: string } = req.body;

  if (!email.trim() || !password.trim()) {
    res
      .status(400)
      .json({ error: 'メールアドレスとパスワードを入力してください。' });
    return;
  }

  if (password.trim().length < 8) {
    res
      .status(400)
      .json({ error: 'パスワードは8文字以上で入力してください。' });
    return;
  }

  try {
    const checkSql = 'SELECT * FROM users WHERE email=?';
    const checkParams = [email];
    const existingUsers = await query<User>(checkSql, checkParams);

    if (existingUsers.length > 0) {
      res
        .status(409)
        .json({ error: 'そのメールアドレスはすでに登録済みです。' });
      return;
    }

    const hashed = await bcrypt.hash(password, 10);

    const insertSql = 'INSERT INTO users(email,password) VALUES(?,?)';
    const insertParams = [email, hashed];
    await exec(insertSql, insertParams);

    res.status(201).json({ message: '会員登録に成功しました。' });
  } catch {
    res.status(500).json({ error: 'データベースエラーが発生しました。' });
  }
});

// ログイン処理を行うルート
router.post('/login', async (req: Request, res: Response) => {
  const { email, password }: { email: string; password: string } = req.body;

  try {
    const selectSql = 'SELECT * FROM users WHERE email=?';
    const selectParams = [email];
    const rows = await query<User>(selectSql, selectParams);

    const user = rows[0];

    //ユーザーが存在しない場合
    if (!user) {
      res.status(401).json({ error: 'ユーザーが存在しません。' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    //パスワード不一致の場合
    if (!isMatch) {
      res.status(401).json({ error: 'パスワードが間違っています。' });
      return;
    }

    //   トークンを作る
    const token = generateToken({ id: user.id, email: user.email });

    //認証トークンをクッキーに保存する
    res.cookie('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 60 * 60 * 1000,
    });

    res.status(200).json({ message: 'ログインに成功しました。' });
  } catch {
    res.status(500).json({ error: 'データベースエラーが発生しました。' });
  }
});

// ログアウト処理を行うルート
router.post('/logout', (req: Request, res: Response) => {
  res.clearCookie('authToken');
  res.json({ message: 'ログアウトしました。' });
});

router.get('/check', verifyToken, (req: Request, res: Response) => {
  res.status(200).json({ message: 'ログイン済みです。' });
});

export default router;

import { useState } from 'react';

import type { SubmitEvent } from 'react';

type Props = {
  onSubmit: (email: string, password: string) => void;
};

function LoginForm({ onSubmit }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError('メールアドレスとパスワードを入力してください。');
      return;
    }

    onSubmit(email, password);
    setEmail('');
    setPassword('');
    setError('');
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <label htmlFor="email">メールアドレス</label>
      <br />
      <input
        id="email"
        name="email"
        type="email"
        value={email}
        placeholder="メールアドレスを入力"
        onChange={(event) => setEmail(event.target.value)}
      />
      <br />
      <label htmlFor="password">パスワード</label>
      <br />
      <input
        id="password"
        type="password"
        name="password"
        value={password}
        placeholder="パスワードを入力"
        onChange={(event) => setPassword(event.target.value)}
      />
      <br />
      <button type="submit">ログイン</button>
    </form>
  );
}

export default LoginForm;

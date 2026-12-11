import { FormEvent } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";
import styles from "./LoginScreen.module.css";

type LoginScreenProps = {
  password: string;
  error: string;
  loading: boolean;
  onChangePassword: (password: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function LoginScreen({
  password,
  error,
  loading,
  onChangePassword,
  onSubmit,
}: LoginScreenProps) {
  return (
    <main className={styles.screen}>
      <div aria-hidden="true" className={styles.shapeOne} />
      <div aria-hidden="true" className={styles.shapeTwo} />
      <section className={styles.content}>
        <div className={styles.brand}>
          <span>D</span>
          <strong>DIGITAL DOST</strong>
        </div>
        <div className={styles.card}>
          <span className={styles.lock}>
            <LockKeyhole size={20} />
          </span>
          <p className={styles.eyebrow}>YOUR OWN LITTLE CORNER</p>
          <h1>Your space, just for you.</h1>
          <p className={styles.description}>
            Enter your password to see what’s on your mind.
          </p>
          <form className={styles.form} onSubmit={onSubmit}>
            <label htmlFor="password">Password</label>
            <input
              autoComplete="current-password"
              id="password"
              onChange={(event) => onChangePassword(event.target.value)}
              placeholder="Your private password"
              required
              type="password"
              value={password}
            />
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            <button disabled={loading} type="submit">
              {loading ? "OPENING YOUR SPACE..." : "CONTINUE"}
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
        <p className={styles.caption}>
          A calm little corner of the internet, made for you.
        </p>
      </section>
    </main>
  );
}

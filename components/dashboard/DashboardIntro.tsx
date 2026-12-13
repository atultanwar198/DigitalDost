"use client";
import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import styles from "./DashboardIntro.module.css";

export default function DashboardIntro() {
  const [quote, setQuote] = useState<{ quote: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const getQuote = async () => {
    try {
      setLoading(true);

      const response = await fetch("https://dummyjson.com/quotes/random");

      if (!response.ok) {
        throw new Error("Failed to fetch quote");
      }

      const data = await response.json();
      setQuote(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getQuote();
  }, []);

  return (
    <section className={styles.intro} id="overview">
      <div>
        <p className={styles.date}>
          <CalendarDays aria-hidden="true" size={13} />
          YOUR PERSONAL SPACE
        </p>
        <h1>
          MY DAY, <span>MY FOCUS.</span>
        </h1>
        <p className={styles.subtitle}>
          Your digital dost is ready. Let’s make today count.
        </p>
      </div>

      <div className={styles.note}>
        <span className={styles.noteMark}>Q</span>

        <span>
          <strong>Quote</strong>

          <small>
            {loading ? (
              <p>Loading quote.....</p>
            ) : quote ? (
              <p>"{quote.quote}"</p>
            ) : (
              <p>No quote available.</p>
            )}
          </small>
        </span>
      </div>
    </section>
  );
}

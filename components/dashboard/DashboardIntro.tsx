"use client";
import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import styles from "./DashboardIntro.module.css";

export default function DashboardIntro() {
  const [quote, setQuote] = useState<{ quote: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(
      new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(new Date()),
    );
  }, []);

  useEffect(() => {
    const loadQuote = async () => {
      try {
        const response = await fetch("https://dummyjson.com/quotes/random");
        if (!response.ok) throw new Error("Failed to fetch quote");
        const data = await response.json();
        setQuote(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    void loadQuote();
  }, []);

  return (
    <section className={styles.intro} id="overview">
      <div>
        <p className={styles.date}>
          <CalendarDays aria-hidden="true" size={13} />
          {today || "TODAY"}
        </p>
        <h1>
          WELCOME BACK, <span>DOST!</span>
        </h1>
        <p className={styles.subtitle}>
          Got things to do?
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
              <p>&ldquo;{quote.quote}&rdquo;</p>
            ) : (
              <p>No quote available.</p>
            )}
          </small>
        </span>
      </div>
    </section>
  );
}

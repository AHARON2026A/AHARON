# מעקב גיבויים ללקוחות

אתר פשוט למעקב אחרי גיבויי ענן ומקומיים של מחשבי לקוחות.

- האתר: https://aharon2026a.github.io/AHARON/2027/ (GitHub Pages מהענף `main`, הקובץ `2027/index.html`).
- הנתונים: `data.json` במאגר הזה (נכתב מהאתר דרך GitHub API).
- `config.json`: טוקן GitHub מוצפן בסיסמת האתר (AES-GCM + PBKDF2). נוצר בהגדרה הראשונית.
- תזכורת יומית: `.github/workflows/reminder.yml` פותח Issue כשיש גיבויים באיחור.
- החלפת טוקן או סיסמה: לפתוח את האתר עם `#setup` בסוף הכתובת.

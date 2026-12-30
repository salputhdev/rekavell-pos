import "./styles.css";
export const metadata = {
  title: "Rekavell POS · Akses",
  icons: { icon: "/rekavell/mark.png" },
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="stylesheet" href="/rekavell/rv.css" />
        <link rel="stylesheet" href="/rekavell/icons.css" />
      </head>
      <body className="rv" data-theme="system">
        {children}
      </body>
    </html>
  );
}

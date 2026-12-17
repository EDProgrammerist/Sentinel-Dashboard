import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/oswald/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./globals.css";
export const metadata = {
  title: "Sentinel | Security Operations",
  description: "Simulated enterprise security operations console",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

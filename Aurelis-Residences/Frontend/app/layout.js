import "./globals.css";
import "./property.css";
import "./apartment-plan.css";
import "./tour.css";

export const metadata = {
  title: "Aurelis Residences",
  description: "A fictional twin-tower residential development.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

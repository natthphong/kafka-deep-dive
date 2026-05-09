import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kafka Deep Dive — Interactive Learning Platform",
  description:
    "Learn Apache Kafka & Amazon MSK through interactive animations, diagrams, and simulations. Covers producers, consumers, partitions, replication, and failure scenarios.",
  keywords: "Apache Kafka, Amazon MSK, distributed systems, message queue, learning, tutorial",
  openGraph: {
    title: "Kafka Deep Dive — Interactive Learning Platform",
    description: "Visual, interactive learning for Apache Kafka & Amazon MSK",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-panel-dark font-sans antialiased">{children}</body>
    </html>
  );
}

/**
 * The animated auth stage lives outside the editorial (auth) shell:
 * log in and sign up are full-screen theatre, not a split layout. No
 * header, no footer, no brand panel — the stage is the page.
 */
export default function StageLayout({ children }: { children: React.ReactNode }) {
  return <main id="main">{children}</main>;
}

import { redirect } from "next/navigation";

// Instant server-side redirect (no artificial spinner delay).
export default function Home() {
  redirect("/user");
}

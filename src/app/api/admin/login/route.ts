import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  createAdminSession,
} from "@/lib/adminSession";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Unauthorized: Invalid Credentials" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("admin_users")
      .select("email, role")
      .eq("email", email)
      .eq("password", password)
      .single();

    if (error || !data || (data.role !== "admin" && data.role !== "subadmin")) {
      return NextResponse.json({ error: "Unauthorized: Invalid Credentials" }, { status: 401 });
    }

    const res = NextResponse.json({ role: data.role });
    res.cookies.set(ADMIN_SESSION_COOKIE, await createAdminSession(data.email, data.role), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_SESSION_MAX_AGE,
    });
    return res;
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

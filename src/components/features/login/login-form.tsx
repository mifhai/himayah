"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { PasswordField, TextField } from "@/components/form";
import { ArrowRightIcon, LoaderIcon } from "@/components/icons";
import { useFieldErrorFocus } from "@/components/ui/use-field-error-focus";
import { isValidEmail } from "@/lib/form-validation";
import { DEMO_USERS } from "@/lib/himayah/demo/people";
import { setDemoRole } from "@/lib/himayah/demo-store";
import { ROLE_LABEL, ROLES, type Role } from "@/lib/himayah/roles";
import styles from "./login.module.css";

interface LoginErrors {
  email?: string;
  password?: string;
}

function validate(email: string, password: string): LoginErrors {
  const errors: LoginErrors = {};
  if (!email.trim()) errors.email = "Email wajib diisi.";
  else if (!isValidEmail(email)) errors.email = "Format email tidak valid.";
  if (!password) errors.password = "Kata sandi wajib diisi.";
  return errors;
}

/**
 * Form masuk dengan isian dari form kit. Galat tampil sesudah Masuk ditekan, lalu fokus pindah ke isian
 * pertama yang salah; galat hilang begitu isiannya dibetulkan.
 */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [pending, startTransition] = useTransition();
  const [fieldsRef, expectErrors] = useFieldErrorFocus<HTMLDivElement>(pending);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const found = validate(email, password);
    setErrors(found);
    if (found.email || found.password) {
      expectErrors();
      return;
    }
    // Autentikasi belum tersedia, jadi isian hanya diperiksa bentuknya lalu Dasbor dibuka, sama dengan
    // tombol Masuk di landing sebelum halaman ini ada. Email akun contoh memilih perannya (mode prototipe).
    // Ganti dengan panggilan ke layanan autentikasi begitu tersedia, lalu isi `useCurrentUser`
    // (`@/lib/auth/current-user`) dari sesinya.
    const demo = ROLES.find((role) => DEMO_USERS[role].email === email.trim().toLowerCase());
    if (demo) setDemoRole(demo);
    startTransition(() => router.push("/dashboard"));
  }

  /** Masuk langsung dengan akun contoh satu peran, untuk demo prototipe. */
  function enterAs(role: Role) {
    if (pending) return;
    setDemoRole(role);
    startTransition(() => router.push("/dashboard"));
  }

  function changeEmail(value: string) {
    setEmail(value);
    if (errors.email) setErrors((current) => ({ ...current, email: validate(value, password).email }));
  }

  function changePassword(value: string) {
    setPassword(value);
    if (errors.password) setErrors((current) => ({ ...current, password: validate(email, value).password }));
  }

  return (
    <form noValidate onSubmit={handleSubmit} className={styles.form}>
      <div ref={fieldsRef} className="grid gap-5">
        <TextField
          id="login-email"
          label="Email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={changeEmail}
          error={errors.email}
          required
        />
        <PasswordField
          id="login-password"
          label="Kata sandi"
          value={password}
          onChange={changePassword}
          error={errors.password}
          required
        />
      </div>
      <button type="submit" className={styles.submit} disabled={pending} aria-busy={pending || undefined}>
        {pending ? <LoaderIcon size={18} className="animate-spin" /> : null}
        Masuk
        {pending ? null : (
          <span className={styles.submitIcon} aria-hidden="true">
            <ArrowRightIcon size={18} />
          </span>
        )}
      </button>

      <fieldset className={styles.demo}>
        <legend className={styles.demoLegend}>Mode prototipe: masuk sebagai</legend>
        <div className={styles.demoRoles}>
          {ROLES.map((role) => (
            <button key={role} type="button" className={styles.demoRole} onClick={() => enterAs(role)} disabled={pending}>
              {ROLE_LABEL[role]}
            </button>
          ))}
        </div>
      </fieldset>
    </form>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { PasswordField, TextField } from "@/components/form";
import { ArrowRightIcon, LoaderIcon } from "@/components/icons";
import { useFieldErrorFocus } from "@/components/ui/use-field-error-focus";
import { isValidEmail } from "@/lib/form-validation";
import { AKUN, AKUN_DEMO, DEMO_PASSWORDS } from "@/lib/himayah/demo/lembaga";
import { setDemoAkun } from "@/lib/himayah/demo-store";
import styles from "./login.module.css";

interface LoginErrors {
  email?: string;
  password?: string;
}

/** Satu galat untuk email yang tidak dikenal maupun kata sandi yang salah, supaya tidak menunjukkan akun mana yang ada. */
const CREDENTIAL_ERROR = "Email atau kata sandi salah.";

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
    // Autentikasi belum tersedia. Mode prototipe: hanya akun contoh (`AKUN_DEMO`) dengan kata sandinya
    // (`DEMO_PASSWORDS`) yang bisa masuk; sesudah masuk, akunnya bisa diganti lewat tombol Prototipe di
    // kepala halaman. Ganti dengan panggilan ke layanan autentikasi begitu tersedia, lalu isi
    // `useCurrentUser` (`@/lib/auth/current-user`) dari sesinya.
    const akunId = AKUN_DEMO.find((id) => AKUN.find((akun) => akun.id === id)?.email === email.trim().toLowerCase());
    if (!found.email && !found.password && (!akunId || DEMO_PASSWORDS[akunId] !== password.trim())) {
      found.password = CREDENTIAL_ERROR;
    }
    setErrors(found);
    if (!akunId || found.email || found.password) {
      expectErrors();
      return;
    }
    setDemoAkun(akunId);
    startTransition(() => router.push("/dashboard"));
  }

  function changeEmail(value: string) {
    setEmail(value);
    if (errors.email || errors.password === CREDENTIAL_ERROR) {
      setErrors((current) => ({
        email: current.email ? validate(value, password).email : undefined,
        password: current.password === CREDENTIAL_ERROR ? undefined : current.password,
      }));
    }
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
    </form>
  );
}

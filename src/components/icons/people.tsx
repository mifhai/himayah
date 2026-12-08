import { createIcon } from "@/components/icons/create-icon";

/* Orang dan kependidikan. */

const OPEN_BOOK = (
  <path d="M12 16.75c-1.85-1-4.5-1.5-8.25-1.5A1.25 1.25 0 0 0 2.5 16.5v2.25a1.25 1.25 0 0 0 1.2 1.25c3.6.1 6.45.7 8.3 2 1.85-1.3 4.7-1.9 8.3-2a1.25 1.25 0 0 0 1.2-1.25V16.5a1.25 1.25 0 0 0-1.25-1.25c-3.75 0-6.4.5-8.25 1.5z" />
);

const BOOK_SPINE = <path d="M12 16.75V22" />;

export const UserIcon = createIcon("UserIcon", {
  body: <circle cx="12" cy="7.5" r="5" />,
  detail: <path d="M4 21c.5-3.4 3.9-6 8-6s7.5 2.6 8 6" />,
});

export const UsersIcon = createIcon("UsersIcon", {
  body: <circle cx="9" cy="7.5" r="4.5" />,
  line: <path d="M2 21c.4-3.4 3.3-6 7-6s6.6 2.6 7 6" />,
  detail: (
    <path d="M15.5 3.3a4.5 4.5 0 0 1 0 8.4m2.8 3.8c2 .8 3.4 2.8 3.7 5.5" />
  ),
});

export const UserCheckIcon = createIcon("UserCheckIcon", {
  body: <circle cx="10" cy="7.5" r="5" />,
  line: <path d="m15.5 18.25 2.25 2.25L22 16" />,
  detail: <path d="M2.5 21c.4-3.4 3.6-6 7.5-6 1.7 0 3.3.5 4.6 1.3" />,
});

export const StudentIcon = createIcon("StudentIcon", {
  body: (
    <path d="m10.7 3 -5.6 2.6c-.75.35-.75 1.45 0 1.8l5.6 2.6a3 3 0 0 0 2.6 0l5.6-2.6c.75-.35.75-1.45 0-1.8L13.3 3a3 3 0 0 0-2.6 0z" />
  ),
  line: <path d="M4 21.5c.5-3.7 3.9-6.5 8-6.5s7.5 2.8 8 6.5" />,
  detail: <path d="M8 9v1.5a4 4 0 0 0 8 0V9" />,
});

export const MaleStudentIcon = createIcon("MaleStudentIcon", {
  body: (
    <path d="M7.5 7.5V4.75c0-1.4 2-2.25 4.5-2.25s4.5.85 4.5 2.25V7.5z" />
  ),
  line: <path d="M7.75 7.5a4.25 4.25 0 0 0 8.5 0" />,
  detail: <path d="M4 21.5c.5-3.75 3.9-6.5 8-6.5s7.5 2.75 8 6.5" />,
});

export const FemaleStudentIcon = createIcon("FemaleStudentIcon", {
  body: (
    <path d="M12 2.5c3.5 0 6.25 2.75 6.25 6.25 0 2-.85 3.75-2.1 4.85 3 1.05 5.2 3.5 5.6 6.4.1.8-.5 1.5-1.35 1.5H3.6c-.85 0-1.45-.7-1.35-1.5.4-2.9 2.6-5.35 5.6-6.4-1.25-1.1-2.1-2.85-2.1-4.85C5.75 5.25 8.5 2.5 12 2.5z" />
  ),
  fill: (
    <path
      fillRule="evenodd"
      d="M12 2.5c3.5 0 6.25 2.75 6.25 6.25 0 2-.85 3.75-2.1 4.85 3 1.05 5.2 3.5 5.6 6.4.1.8-.5 1.5-1.35 1.5H3.6c-.85 0-1.45-.7-1.35-1.5.4-2.9 2.6-5.35 5.6-6.4-1.25-1.1-2.1-2.85-2.1-4.85C5.75 5.25 8.5 2.5 12 2.5zm0 2.75c-1.8 0-3.25 1.7-3.25 3.75s1.45 3.75 3.25 3.75 3.25-1.7 3.25-3.75-1.45-3.75-3.25-3.75z"
    />
  ),
  detail: <ellipse cx="12" cy="9" rx="3.25" ry="3.75" />,
});

export const PersonnelIcon = createIcon("PersonnelIcon", {
  body: (
    <>
      <path d="M7 8V5.1c0-1.55 2.2-2.6 5-2.6s5 1.05 5 2.6V8z" />
      {OPEN_BOOK}
    </>
  ),
  line: <path d="M7.25 8a4.75 4.75 0 0 0 9.5 0" />,
  detail: BOOK_SPINE,
});

export const FemalePersonnelIcon = createIcon("FemalePersonnelIcon", {
  body: (
    <>
      <path d="M4.6 15.35c.85-.75 2-1.35 3.25-1.75-1.25-1.1-2.1-2.85-2.1-4.85C5.75 5.25 8.5 2.5 12 2.5s6.25 2.75 6.25 6.25c0 2-.85 3.75-2.1 4.85 1.25.4 2.4 1 3.25 1.75" />
      {OPEN_BOOK}
    </>
  ),
  fill: (
    <>
      <path
        fillRule="evenodd"
        d="M4.6 15.35c.85-.75 2-1.35 3.25-1.75-1.25-1.1-2.1-2.85-2.1-4.85C5.75 5.25 8.5 2.5 12 2.5s6.25 2.75 6.25 6.25c0 2-.85 3.75-2.1 4.85 1.25.4 2.4 1 3.25 1.75L12 16.75zM12 5.25c-1.8 0-3.25 1.7-3.25 3.75s1.45 3.75 3.25 3.75 3.25-1.7 3.25-3.75-1.45-3.75-3.25-3.75z"
      />
      {OPEN_BOOK}
    </>
  ),
  detail: (
    <>
      <ellipse cx="12" cy="9" rx="3.25" ry="3.75" />
      {BOOK_SPINE}
    </>
  ),
});

export const TeacherIcon = createIcon("TeacherIcon", {
  body: <circle cx="7" cy="10" r="3" />,
  line: <path d="M2 21c.2-3.3 2.2-5.5 5-5.5s4.8 2.2 5 5.5" />,
  detail: (
    <path d="M9.5 3h9a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-3M13.5 7.5h4m-4 3.5h2" />
  ),
});

export const IdCardIcon = createIcon("IdCardIcon", {
  body: <rect x="2" y="4.5" width="20" height="15" rx="4.5" />,
  detail: (
    <>
      <circle cx="8.25" cy="10.25" r="2" />
      <path d="M5.25 16.25c.4-1.45 1.5-2.25 3-2.25s2.6.8 3 2.25M14.5 9.5h4m-4 3.5h4" />
    </>
  ),
});

export const GraduationCapIcon = createIcon("GraduationCapIcon", {
  body: (
    <path d="M10.6 3.9a3.4 3.4 0 0 1 2.8 0l7.6 3.5c1 .45 1 1.85 0 2.3l-7.6 3.5a3.4 3.4 0 0 1-2.8 0L3 9.7c-1-.45-1-1.85 0-2.3z" />
  ),
  detail: (
    <path d="M6 12v4c0 1.6 2.7 3.25 6 3.25s6-1.65 6-3.25v-4m3.75-3.5v6.5" />
  ),
});

export const AwardIcon = createIcon("AwardIcon", {
  body: <circle cx="12" cy="9" r="6.5" />,
  line: <path d="m8.25 14.5-1.15 5.7c-.1.6.5 1.1 1.05.8L12 19.25 15.85 21c.55.3 1.15-.2 1.05-.8l-1.15-5.7" />,
  detail: <circle cx="12" cy="9" r="2.5" />,
});

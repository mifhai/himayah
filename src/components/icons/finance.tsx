import { createIcon } from "@/components/icons/create-icon";

/* Uang, pembayaran, dan pembukuan. */

const COIN_RING = (
  <path d="M19.56 11.43A8.75 8.75 0 1 1 12.82 4.69" />
);
const COIN_FILL = <circle cx="11" cy="13.25" r="8.75" />;
const COIN_FACE = <circle cx="11" cy="13.25" r="3.5" />;

const RECEIPT = (
  <path d="M4 6.5a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v15l-2.67-1.75-2.66 1.75L12 19.75 9.33 21.5l-2.66-1.75L4 21.5z" />
);

export const WalletIcon = createIcon("WalletIcon", {
  body: <rect x="2.5" y="5.5" width="19" height="16" rx="5" />,
  line: <path d="m5.5 5.75 8.65-3a2.75 2.75 0 0 1 3.6 2.6v.15" />,
  detail: <path d="M21.5 11h-3.75a2.25 2.25 0 0 0 0 4.5h3.75" />,
});

export const CoinsIcon = createIcon("CoinsIcon", {
  body: <circle cx="9" cy="9" r="6.5" />,
  detail: <path d="M15.48 8.52A6.5 6.5 0 1 1 8.52 15.48" />,
});

export const RupiahIcon = createIcon("RupiahIcon", {
  body: <circle cx="12" cy="12" r="10" />,
  line: (
    <>
      <path d="M5.75 15V8a1.5 1.5 0 0 1 1.5-1.5h1.5a2.75 2.75 0 0 1 0 5.5h-3m3 0 2 3m2.5-5.5V18" />
      <circle cx="15.75" cy="11.75" r="2.5" />
    </>
  ),
  softBody: true,
});

export const BanknoteIcon = createIcon("BanknoteIcon", {
  body: <rect x="2" y="4.5" width="20" height="15" rx="4.5" />,
  detail: (
    <>
      <circle cx="12" cy="12" r="3.25" />
      <path d="M6 12h.01M18 12h.01" />
    </>
  ),
});

export const MoneyBagIcon = createIcon("MoneyBagIcon", {
  body: (
    <path d="M9 8h6c3 1.9 5.5 5 5.5 8.5 0 3.3-2.6 5-5.75 5h-5.5c-3.15 0-5.75-1.7-5.75-5C3.5 13 6 9.9 9 8z" />
  ),
  line: (
    <path d="M9 8 7.6 3.9c-.2-.7.3-1.4 1-1.4h6.8c.7 0 1.2.7 1 1.4L15 8" />
  ),
  detail: <circle cx="12" cy="15" r="2.75" />,
});

export const SavingsIcon = createIcon("SavingsIcon", {
  body: (
    <>
      <rect x="5" y="2.5" width="14" height="4" rx="1.75" />
      <path d="M6.75 6.5C4.75 8 3.5 10 3.5 12.5v4a5 5 0 0 0 5 5h7a5 5 0 0 0 5-5v-4c0-2.5-1.25-4.5-3.25-6z" />
    </>
  ),
  detail: <circle cx="12" cy="14.5" r="3.25" />,
});

export const DonationIcon = createIcon("DonationIcon", {
  body: (
    <>
      <rect x="2" y="12.75" width="3.75" height="9" rx="1.5" />
      <path d="M5.75 14h2.4c.65 0 1.3.2 1.85.5l1.5.9c.55.35 1.2.5 1.85.5h1.5c.95 0 1.75.55 2.05 1.35l3-1.25c1.35-.55 2.45 1.35 1.2 2.15-2.5 1.6-5 3-7.9 3.7-1.05.25-2.15.25-3.2 0l-4.25-1.35z" />
    </>
  ),
  line: <circle cx="14.25" cy="6.75" r="4.75" />,
  detail: (
    <path d="M16.9 17.25c.1.25.15.5.15.75a1.75 1.75 0 0 1-1.75 1.75h-3.8" />
  ),
});

export const IncomeIcon = createIcon("IncomeIcon", {
  body: COIN_RING,
  fill: COIN_FILL,
  line: <path d="m21.75 2.5-7 7m0-4.75V9.5h4.75" />,
  detail: COIN_FACE,
});

export const ExpenseIcon = createIcon("ExpenseIcon", {
  body: COIN_RING,
  fill: COIN_FILL,
  line: <path d="m14.75 9.5 7-7m-5.25 0h5.25v5.25" />,
  detail: COIN_FACE,
});

export const TransferIcon = createIcon("TransferIcon", {
  line: <path d="M3 8.5h16.5M15 4l4.5 4.5L15 13" />,
  detail: <path d="M21 15.5H4.5M9 11l-4.5 4.5L9 20" />,
});

export const ReceiptIcon = createIcon("ReceiptIcon", {
  body: RECEIPT,
  detail: <path d="M8 7.75h8m-8 4h8m-8 4h4" />,
});

export const PaidIcon = createIcon("PaidIcon", {
  body: RECEIPT,
  line: <path d="m8.5 11 2.5 2.5 4.5-5" />,
  softBody: true,
});

export const CreditCardIcon = createIcon("CreditCardIcon", {
  body: <rect x="2" y="4.5" width="20" height="15" rx="4.5" />,
  line: <path d="M2 9.5h20" />,
  detail: <path d="M6 15h3.5" />,
});

export const QrCodeIcon = createIcon("QrCodeIcon", {
  body: (
    <>
      <rect x="2.5" y="2.5" width="8" height="8" rx="2" />
      <rect x="13.5" y="2.5" width="8" height="8" rx="2" />
      <rect x="2.5" y="13.5" width="8" height="8" rx="2" />
    </>
  ),
  line: (
    <>
      <rect x="5.75" y="5.75" width="1.5" height="1.5" rx=".5" />
      <rect x="16.75" y="5.75" width="1.5" height="1.5" rx=".5" />
      <rect x="5.75" y="16.75" width="1.5" height="1.5" rx=".5" />
    </>
  ),
  detail: (
    <path d="M14 14h.01M17.5 14H21M14 17.5V21M17.5 17.5h.01M21 17.5h.01M17.5 21H21" />
  ),
});

export const CalculatorIcon = createIcon("CalculatorIcon", {
  body: <rect x="4" y="2" width="16" height="20" rx="4.5" />,
  detail: (
    <>
      <rect x="8" y="6" width="8" height="3.5" rx="1" />
      <path d="M8 13.5h.01m3.99 0h.01m3.99 0h.01M8 17.5h.01m3.99 0h.01m3.99 0h.01" />
    </>
  ),
});

export const PercentIcon = createIcon("PercentIcon", {
  line: <path d="M20 4 4 20" />,
  detail: (
    <>
      <circle cx="6.25" cy="6.25" r="3.75" />
      <circle cx="17.75" cy="17.75" r="3.75" />
    </>
  ),
});

export const BankIcon = createIcon("BankIcon", {
  body: (
    <>
      <path d="M10.7 2.9a2.5 2.5 0 0 1 2.6 0l7.1 4.35c.95.6.55 2-.55 2H4.15c-1.1 0-1.5-1.4-.55-2z" />
      <rect x="2.5" y="18.5" width="19" height="3" rx="1.5" />
    </>
  ),
  detail: <path d="M12 6h.01M6.5 12.5v6m5.5-6v6m5.5-6v6" />,
});

export const SafeIcon = createIcon("SafeIcon", {
  body: <rect x="2.5" y="2.5" width="19" height="17.5" rx="4.5" />,
  line: <path d="M6.5 20v1.5m11-1.5v1.5" />,
  detail: (
    <>
      <circle cx="12" cy="11.25" r="3.75" />
      <path d="m12 11.25 2.65-2.65" />
    </>
  ),
});

export const AssetIcon = createIcon("AssetIcon", {
  body: (
    <path d="M10.7 2.85a2.75 2.75 0 0 1 2.6 0l6.75 3.65c.9.5 1.45 1.4 1.45 2.4v6.2c0 1-.55 1.9-1.45 2.4l-6.75 3.65a2.75 2.75 0 0 1-2.6 0L3.95 17.5c-.9-.5-1.45-1.4-1.45-2.4V8.9c0-1 .55-1.9 1.45-2.4z" />
  ),
  line: <path d="m3 7.25 9 4.75 9-4.75M12 12v9.5" />,
  detail: <path d="m7.25 4.75 9.25 5" />,
});

export const CartIcon = createIcon("CartIcon", {
  body: (
    <path d="M6.15 6.5H20c.8 0 1.4.75 1.2 1.55l-1.7 6.95a2 2 0 0 1-1.95 1.5h-7.3a2 2 0 0 1-1.95-1.55z" />
  ),
  line: <path d="M2.75 3h1.4c.9 0 1.7.65 1.95 1.55l.05 1.95" />,
  detail: (
    <>
      <circle cx="10.5" cy="20" r="1.5" />
      <circle cx="17.5" cy="20" r="1.5" />
    </>
  ),
});

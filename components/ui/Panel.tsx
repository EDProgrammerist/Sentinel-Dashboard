import { motion } from "framer-motion";
import type { ReactNode } from "react";
import type { Action, State } from "@/lib/simulation";
export type ViewProps = {
  state: State;
  limit: number;
  resetLimit: () => void;
  dispatch: (a: Action) => void;
};
export function Heading({
  label,
  title,
  description,
  children,
}: {
  label: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="heading row">
      <div>
        <div className="label teal">
          <i className="dot" /> {label}
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="tools">{children}</div>
    </div>
  );
}
export function Panel({
  label,
  title,
  actions,
  children,
  className,
}: {
  label: string;
  title: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      className={"panel " + (className ?? "")}
      variants={{ enter: { opacity: 1, y: 0 }, start: { opacity: 0, y: 7 } }}
    >
      <div className="panelHead row">
        <div>
          <div className="label">{label}</div>
          <h2>{title}</h2>
        </div>
        {actions}
      </div>
      {children}
    </motion.section>
  );
}
export function Options({
  items,
  value,
  choose,
}: {
  items: readonly string[];
  value: string;
  choose: (v: string) => void;
}) {
  return (
    <div className="segment">
      {items.map((item) => (
        <button
          key={item}
          onClick={() => choose(item)}
          aria-pressed={value === item}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
export function Empty({ reset }: { reset: () => void }) {
  return (
    <div className="p-6 text-center">
      No matching records{" "}
      <button className="btn" onClick={reset}>
        Clear filters
      </button>
    </div>
  );
}
export function Avatar({ index }: { index: number }) {
  return (
    <svg className="avatar" viewBox="0 0 40 40" aria-hidden>
      <circle
        cx="20"
        cy="20"
        r="20"
        fill={["#acf8e6", "#fbe2a8", "#dedff2", "#f9eee4"][index % 4]}
      />
      <path
        fill="#10171e"
        d={
          index % 2
            ? "M7 23Q3 4 21 5Q39 2 34 24L29 30H10Z"
            : "M5 19Q4 3 19 5Q36 1 34 19L37 26Q22 36 4 25Z"
        }
      />
      <path
        fill="white"
        d="M10 17L17 13 27 16 28 22 31 24 27 25Q26 31 21 29L29 37Q17 43 9 35L16 29Z"
      />
      <path
        d="M6 15Q20 3 29 16L24 14 26 19 18 14 15 23 10 23Z"
        fill="#0a1116"
      />
      <circle cx="24" cy="21" r="1.2" />
    </svg>
  );
}
export function Score({ value, color }: { value: number; color: string }) {
  return (
    <span
      className="score"
      style={{
        background: "conic-gradient(" + color + " " + value + "%,#2b3640 0)",
      }}
    >
      <b>{value}</b>
    </span>
  );
}

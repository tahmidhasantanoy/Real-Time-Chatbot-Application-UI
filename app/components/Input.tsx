"use client";

import React from "react";

interface InputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: React.HTMLInputTypeAttribute;
}

export default function Input({
  label,
  value,
  onChange,
  type = "text",
}: InputProps) {
  return (
    <div className="flex flex-col gap-1 mb-3">
      <label className="text-sm text-stone-700 font-thin">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={type}
        className="p-2 border text-stone-900 rounded-md bg-white"
      />
    </div>
  );
}

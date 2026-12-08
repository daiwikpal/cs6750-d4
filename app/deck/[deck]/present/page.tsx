"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import Presenter from "@/components/Presenter";
import { isDeck } from "@/data/questions";

export default function PresentPage({ params }: { params: Promise<{ deck: string }> }) {
  const { deck } = use(params);
  if (!isDeck(deck)) notFound();
  return <Presenter key={deck} deck={deck} />;
}

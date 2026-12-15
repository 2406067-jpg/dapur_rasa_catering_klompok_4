"use client";
import { useEffect } from "react";
export function ClearCartOnSuccess() {
  useEffect(() => {
    localStorage.removeItem("catering_cart");
  }, []);
  return null;
}

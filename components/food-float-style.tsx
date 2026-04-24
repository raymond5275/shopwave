"use client";

export function FoodFloatStyle() {
  return (
    <style>{`
      @keyframes foodFloat {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-12px); }
      }
    `}</style>
  );
}
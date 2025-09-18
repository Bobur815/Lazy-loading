import React, { lazy, Suspense } from "react";
const Gallery = lazy(() => import("./Gallery")); 

export default function App() {
  return (
    <Suspense fallback={<div>Loading gallery…</div>}>
      <Gallery />
    </Suspense>
  );
}

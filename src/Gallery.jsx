import React, { useEffect, useRef, useState } from "react";

const PAGE_SIZE = 20;
const MAX_IMAGES = 100;

function LazyImage({ id, author }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const full = `https://picsum.photos/id/${id}/600/400`;
  const tiny = `https://picsum.photos/id/${id}/200/140`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setVisible(true);
        io.unobserve(el);
      }
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <figure ref={ref} style={{ aspectRatio: "3/2", overflow: "hidden", borderRadius: 12 }}>
      <img src={tiny} alt="" aria-hidden="true"
           style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(12px)", transform: "scale(1.05)" }} />
      {visible && (
        <img src={full} loading="lazy" alt={`Photo by ${author}`}
             style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      )}
    </figure>
  );
}

export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const sentinelRef = useRef(null);

  const fetchPage = async (p) => {
    if (loading || done) return;
    setLoading(true);
    const remaining = MAX_IMAGES - photos.length;
    const limit = Math.min(PAGE_SIZE, remaining);
    const res = await fetch(`https://picsum.photos/v2/list?page=${p}&limit=${limit}`);
    const data = await res.json();
    setPhotos((prev) => [...prev, ...data]);
    if (photos.length + data.length >= MAX_IMAGES || data.length === 0) setDone(true);
    setLoading(false);
  };

  useEffect(() => { fetchPage(1); }, []); 

  useEffect(() => {
    if (done) return;
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !loading) {
        const next = page + 1;
        setPage(next);
        fetchPage(next);
      }
    }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [page, loading, done]);

  return (
    <>
      <main style={{
        padding: 20,
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(440px, 1fr))",
        gap: 16
      }}>
        {photos.map((p) => (
          <LazyImage key={p.id} id={p.id} author={p.author} />
        ))}
      </main>
      <div ref={sentinelRef} style={{ height: 1 }} />
      <div style={{ textAlign: "center", padding: 12 }}>
        {loading ? "Loading…" : done ? "✅ Reached 100 images." : null}
      </div>
    </>
  );
}

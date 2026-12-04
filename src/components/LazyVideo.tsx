"use client";

import { useEffect, useRef, useState, type VideoHTMLAttributes } from "react";

// Video that only downloads/plays when scrolled near the viewport,
// and pauses again when it leaves. Keeps off-screen videos from
// eating bandwidth on initial page load.
export default function LazyVideo({ src, ...props }: VideoHTMLAttributes<HTMLVideoElement>) {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <video ref={ref} src={visible ? src : undefined} preload="none" {...props} />;
}

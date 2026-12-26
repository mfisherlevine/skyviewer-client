"use client";
import dynamic from "next/dynamic";

// p5 needs `window`, and only a client component may turn server rendering off
const Listener = dynamic(() => import("."), { ssr: false });

export default Listener;

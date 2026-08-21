// Erzinger brand mark — stylized "E" swoosh symbol in brand green (#006341)
export default function ErzingerMark({ className = "w-8 h-8" }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Outer circle shape */}
      <circle cx="32" cy="32" r="30" fill="#006341" />
      {/* Swoosh top — brand green light */}
      <path
        d="M14 22 Q32 10 50 20 Q40 24 32 22 Q24 20 14 22Z"
        fill="#00c389"
      />
      {/* Swoosh bottom — silver/gray like logo */}
      <path
        d="M14 42 Q32 54 50 44 Q40 40 32 42 Q24 44 14 42Z"
        fill="#a6a8ab"
        opacity="0.85"
      />
      {/* Middle band — white */}
      <path
        d="M12 30 Q32 26 52 30 Q32 34 12 30Z"
        fill="white"
        opacity="0.9"
      />
    </svg>
  );
}
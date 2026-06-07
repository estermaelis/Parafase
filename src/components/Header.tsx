"use client";

export default function Header() {
  return (
    <header className="relative z-10 py-8 px-6 text-center animate-fade-in">
      <div className="flex items-center justify-center gap-3 mb-3">

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          <span className="gradient-text">ParaFrase</span>
          <span className="text-navy-400 font-light ml-1"></span>
        </h1>
      </div>
      <p className="text-navy-400 text-sm md:text-base max-w-md mx-auto leading-relaxed">
        Parafrasein teks lu kesini biar ketika mau lu cek ke Detektor AI jadi aman{" "}
      </p>
    </header>
  );
}

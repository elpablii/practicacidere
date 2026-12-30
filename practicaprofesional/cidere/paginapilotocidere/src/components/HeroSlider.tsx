"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";

const folder = "/images/fotos-banners-y-tarjetas/";
const slides = [
    { file: "01-cidere-nueva-identidad-v2", label: "Nueva identidad visual de CIDERE", detail: "La misma historia, una nueva imagen", seconds: 9, href: "", linkText: "" },
    { file: "02-instituciones-socias", label: "Nuestras instituciones socias", detail: "Conoce a las organizaciones que forman parte de nuestra red", seconds: 8, href: "/socios", linkText: "Conoce a nuestros socios" },
    { file: "03-rds", label: "RDS (Red de Socios)", detail: "Más conexión. Transforma tu experiencia como institución socia de CIDERE", seconds: 8, href: "https://rdscidere.cl", linkText: "Descubre RDS" },
    { file: "04-se-parte-de-cidere", label: "Sé parte de CIDERE", detail: "Empieza tu proceso de ingreso y postula para ser parte del desarrollo regional", seconds: 8, href: "/hazte-socio", linkText: "Hazte socio" },
    { file: "05-registro-proveedores", label: "Registro Regional de Proveedores", detail: "Conecta con empresas proveedoras de la Región de Coquimbo", seconds: 8, href: "https://www.espacioindustria.cl/", linkText: "Visita Espacio Industrial Minero" },
];

const HeroSlider = () => {
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(false);
    const [failed, setFailed] = useState(false);
    const [ready, setReady] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const slide = slides[current];
    const posterFinal = folder + slide.file + ".webp";
    const posterInicio = folder + slide.file + "-inicio.webp";
    const poster = failed || paused ? posterFinal : posterInicio;
    const video = folder + slide.file + ".mp4";

    useEffect(() => {
        const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
        if (preference.matches) setPaused(true);
        setReady(true);
        const handlePreference = (event: MediaQueryListEvent) => {
            if (event.matches) setPaused(true);
        };
        preference.addEventListener("change", handlePreference);
        return () => preference.removeEventListener("change", handlePreference);
    }, []);

    const goToSlide = (index: number) => {
        if (index === current) return;
        setFailed(false);
        setCurrent(index);
    };

    const nextSlide = () => goToSlide((current + 1) % slides.length);
    const prevSlide = () => goToSlide((current + slides.length - 1) % slides.length);

    useEffect(() => {
        if (!ready) return;
        const player = videoRef.current;
        if (paused) {
            player?.pause();
            return;
        }

        let active = true;
        if (player && !failed) {
            if (player.ended) player.currentTime = 0;
            player.play().catch(() => {
                if (active) setFailed(true);
            });
        }

        const timer = window.setTimeout(() => {
            setFailed(false);
            setCurrent((prev) => (prev + 1) % slides.length);
        }, failed ? slide.seconds * 1000 : (slide.seconds + 6) * 1000);

        return () => {
            active = false;
            window.clearTimeout(timer);
        };
    }, [current, paused, ready, failed, slide.seconds]);

    const media = (
        <div className="absolute inset-0 overflow-hidden bg-gray-900">
            <img
                src={poster}
                alt={slide.label + ". " + slide.detail}
                className="absolute inset-0 w-full h-full object-cover object-center"
                draggable={false}
            />
            {ready && !failed && (
                <video
                    key={slide.file}
                    ref={videoRef}
                    src={video}
                    poster={poster}
                    muted
                    playsInline
                    preload={paused ? "none" : "auto"}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                    aria-hidden="true"
                    onEnded={() => {
                        if (!paused) nextSlide();
                    }}
                    onError={() => setFailed(true)}
                />
            )}
        </div>
    );

    return (
        <section aria-label="Carrusel de CIDERE" className="w-full max-w-[1920px] mx-auto">
            {/* VIDEO DEL BANNER */}
            <div className="relative w-full aspect-[2/1] sm:aspect-[12/5] lg:aspect-[16/5] bg-gray-900 overflow-hidden">
                {slide.href ? (
                    <Link
                        href={slide.href}
                        aria-label={slide.linkText}
                        className="absolute inset-0 z-10 block focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white"
                        onFocus={() => setPaused(true)}
                    >
                        {media}
                    </Link>
                ) : (
                    media
                )}

                <button
                    type="button"
                    onClick={prevSlide}
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-full bg-black/35 hover:bg-black/55 text-white backdrop-blur-sm border border-white/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white"
                    aria-label="Anterior slide"
                >
                    <ChevronLeftIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>

                <button
                    type="button"
                    onClick={nextSlide}
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-full bg-black/35 hover:bg-black/55 text-white backdrop-blur-sm border border-white/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white"
                    aria-label="Siguiente slide"
                >
                    <ChevronRightIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
            </div>

            {/* INDICADORES Y ENLACES */}
            <div className="relative min-h-[56px] px-4 py-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 bg-white border-b border-gray-100">
                <div className="flex items-center gap-2">
                    {slides.map((item, i) => (
                        <button
                            type="button"
                            key={item.file}
                            onClick={() => goToSlide(i)}
                            aria-label={"Mostrar: " + item.label}
                            aria-current={i === current ? "true" : undefined}
                            className="flex items-center justify-center h-8 px-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                            <span className={`block h-1.5 rounded-full transition-all ${i === current ? "w-8 bg-primary" : "w-2 bg-gray-300"}`} />
                        </button>
                    ))}

                    <button
                        type="button"
                        onClick={() => setPaused((prev) => !prev)}
                        aria-label={paused ? "Reproducir carrusel" : "Pausar carrusel"}
                        title={paused ? "Reproducir" : "Pausar"}
                        className="h-8 w-8 flex justify-center items-center rounded-full text-primary hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
                    </button>
                </div>

                {slide.href && (
                    <Link
                        href={slide.href}
                        onFocus={() => setPaused(true)}
                        className="text-primary font-semibold text-sm underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                    >
                        {slide.linkText} <span aria-hidden="true">→</span>
                    </Link>
                )}
            </div>
        </section>
    );
};

export default HeroSlider;
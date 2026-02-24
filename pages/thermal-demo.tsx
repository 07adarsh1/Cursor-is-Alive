import React from "react";
import ThermodynamicGrid from "@/components/ui/interactive-thermodynamic-grid";

export default function ThermalDemo() {
    return (
        <div className="relative w-full h-screen font-sans bg-[#050505] text-white">

            {/* BACKGROUND: High Resolution Heatmap */}
            <ThermodynamicGrid
                resolution={12} // Finer detail
                coolingFactor={0.96} // Long heat trails
            />

            <div className="relative z-10 flex flex-col items-center justify-center h-full pointer-events-none">
                <h2 className="text-4xl font-bold tracking-tighter opacity-50">Thermodynamic Demo</h2>
                <p className="text-neutral-500">Hover to inject heat</p>
            </div>
        </div>
    );
}

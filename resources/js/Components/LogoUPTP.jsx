import React from 'react';

/**
 * Emblema institucional sobrio para la
 * Universidad Politécnica Territorial del Estado Portuguesa "Juan de Jesús Montilla"
 * (Acarigua - Araure, Portuguesa, Venezuela).
 */
export default function LogoUPTP({ size = 42 }) {
    return (
        <div
            style={{
                width: size,
                height: size,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #0f6b4f 0%, #094a36 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(15,107,79,0.18)',
                flexShrink: 0,
                border: '1px solid rgba(255,255,255,0.16)',
            }}
            title='UPTP "Juan de Jesús Montilla" · Acarigua - Araure, Portuguesa'
        >
            <svg
                width={size * 0.68}
                height={size * 0.68}
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Escudo académico */}
                <path
                    d="M18 3L5 8.5V17.5C5 25.3 10.5 31.6 18 33.5C25.5 31.6 31 25.3 31 17.5V8.5L18 3Z"
                    stroke="#ffffff"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    fill="rgba(255,255,255,0.08)"
                />
                {/* Hoja / Espiga agropecuaria-veterinaria */}
                <path
                    d="M18 25V11M18 19C14.5 19 12.5 16.5 12.5 13.5C15.5 13.5 18 15.5 18 19ZM18 16.5C21.5 16.5 23.5 14 23.5 11C20.5 11 18 13 18 16.5Z"
                    stroke="#d1fae5"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    );
}

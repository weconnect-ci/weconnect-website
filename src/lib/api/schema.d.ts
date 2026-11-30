// Fichier généré, ne pas modifier.
// Source : edit-registry.json et openapi.json exportés par le backend (php artisan contracts:export).
// Régénérer : npm run gen:contracts

export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * ApiError
         * @description Erreur de l'API : { message, code, errors? }.
         */
        ApiError: {
            /** @enum {string} */
            code: "unauthenticated" | "preview_expired" | "invalid_signature" | "forbidden" | "not_found" | "member_not_found" | "payment_not_found" | "method_not_allowed" | "registration_closed" | "sold_out" | "ticket_unavailable" | "already_registered" | "ineligible" | "retry_not_allowed" | "due_not_payable" | "conflict" | "validation_failed" | "unknown_zone" | "too_many_requests" | "server_error" | "payment_provider_unavailable" | "payments_disabled";
            /** @description Présent seulement pour une erreur 422 : messages par champ. */
            errors?: {
                [key: string]: string[];
            };
            /** @description Message en français, affichable. */
            message: string;
        };
        /**
         * Media
         * @description Image de la médiathèque, partout où l'API sert une image (§6.1).
         */
        Media: {
            alt: string;
            caption: string | null;
            credit: string | null;
            focal: {
                x: number;
                y: number;
            };
            height: number;
            id: number;
            /** @description Largeur inférieure à 1080 px : jamais en plein écran. */
            is_low_res: boolean;
            /** @description Aperçu flou (LQIP) en data URI WebP. */
            placeholder: string | null;
            variants: {
                large: {
                    /** Format: uri */
                    url: string;
                    width: number;
                };
                medium: {
                    /** Format: uri */
                    url: string;
                    width: number;
                };
                thumb: {
                    /** Format: uri */
                    url: string;
                    width: number;
                };
            };
            width: number;
        };
        /** MediaVariant */
        MediaVariant: {
            /** Format: uri */
            url: string;
            width: number;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;

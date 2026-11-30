// Fichier généré, ne pas modifier.
// Source : edit-registry.json et openapi.json exportés par le backend (php artisan contracts:export).
// Régénérer : npm run gen:contracts

export interface paths {
    "/achievements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Réalisations publiques, la plus récente d'abord, filtrables par catégorie */
        get: operations["v1.achievements.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/achievements/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Fiche d'une réalisation */
        get: operations["v1.achievements.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/collections/{name}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Éléments publics d'une collection du registre */
        get: operations["v1.collections.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Événements publics : à venir (le plus proche d'abord), passés (le plus récent d'abord) ou
         *     tous (à venir, puis passés), filtrables par catégorie
         */
        get: operations["v1.events.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Fiche d'un événement, ses galeries publiées comprises. Un événement annulé reste accessible */
        get: operations["v1.events.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/free-pages/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Page libre publiée */
        get: operations["v1.free-pages.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/galleries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Galeries publiques, les plus récentes d'abord */
        get: operations["v1.galleries.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/galleries/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Fiche d'une galerie et ses photos dans l'ordre */
        get: operations["v1.galleries.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/pages/{page}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Une page du registre : SEO, sections visibles, collections et relations intégrées */
        get: operations["v1.pages.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/preview/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["v1.preview.session"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/site": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Réglages, éléments communs et pages libres du pied de page */
        get: operations["v1.site.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sitemap": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Plan du site */
        get: operations["v1.sitemap.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** AchievementCollection */
        AchievementCollection: components["schemas"]["AchievementResource"][];
        /** AchievementDetailResource */
        AchievementDetailResource: {
            body_html: string;
            category: {
                name: string;
                slug: string;
            };
            cover: components["schemas"]["Media"] | null;
            excerpt: string;
            gallery: {
                items: {
                    caption: string | null;
                    media: components["schemas"]["Media"];
                }[];
            } | null;
            highlights: string[];
            link: {
                label: string;
                url: string;
            } | null;
            period_label: string | null;
            seo: {
                meta_description: string | null;
                meta_title: string | null;
                og_image: components["schemas"]["Media"] | null;
            };
            slug: string;
            sort_date: string | null;
            title: string;
        };
        /** AchievementResource */
        AchievementResource: {
            category: {
                name: string;
                slug: string;
            };
            cover: components["schemas"]["Media"] | null;
            excerpt: string;
            period_label: string | null;
            slug: string;
            sort_date: string | null;
            title: string;
        };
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
        /** CollectionItemsResource */
        CollectionItemsResource: {
            [key: string]: unknown;
        }[];
        /** EventCollection */
        EventCollection: components["schemas"]["EventResource"][];
        /** EventDetailResource */
        EventDetailResource: {
            body_html: string;
            category: {
                name: string;
                slug: string;
            } | null;
            city: string | null;
            cover: components["schemas"]["Media"] | null;
            /** @constant */
            currency: "XOF";
            date_tbc: boolean;
            ends_at: string | null;
            excerpt: string;
            /** @enum {string|null} */
            format: "in_person" | "online" | "hybrid" | null;
            galleries: {
                cover: components["schemas"]["Media"] | null;
                description: string | null;
                event: {
                    slug: string;
                    title: string;
                } | null;
                items: {
                    caption: string | null;
                    media: components["schemas"]["Media"];
                }[];
                items_count: number;
                slug: string;
                taken_on: string | null;
                title: string;
            }[];
            is_featured: boolean;
            map_url: string | null;
            price_from: number | null;
            registration: {
                closes_at: string | null;
                external_url: string | null;
                /** @enum {string} */
                mode: "none" | "internal" | "external";
                opens_at: string | null;
            };
            seo: {
                meta_description: string | null;
                meta_title: string | null;
                og_image: components["schemas"]["Media"] | null;
            };
            slug: string;
            starts_at: string | null;
            /** @enum {string} */
            status: "scheduled" | "cancelled";
            /** @enum {string} */
            temporal: "upcoming" | "past";
            ticket_types: {
                description: string | null;
                /** @enum {string} */
                eligibility: "everyone" | "alumni" | "members";
                id: number;
                name: string;
                price: number;
                sales_end_at: string | null;
                sales_start_at: string | null;
            }[];
            title: string;
            venue_address: string | null;
            venue_name: string | null;
        };
        /** EventResource */
        EventResource: {
            category: {
                name: string;
                slug: string;
            } | null;
            city: string | null;
            cover: components["schemas"]["Media"] | null;
            /** @constant */
            currency: "XOF";
            date_tbc: boolean;
            ends_at: string | null;
            excerpt: string;
            /** @enum {string|null} */
            format: "in_person" | "online" | "hybrid" | null;
            is_featured: boolean;
            price_from: number | null;
            registration: {
                closes_at: string | null;
                external_url: string | null;
                /** @enum {string} */
                mode: "none" | "internal" | "external";
                opens_at: string | null;
            };
            slug: string;
            starts_at: string | null;
            /** @enum {string} */
            status: "scheduled" | "cancelled";
            /** @enum {string} */
            temporal: "upcoming" | "past";
            title: string;
            venue_name: string | null;
        };
        /** FreePageResource */
        FreePageResource: {
            content_html: string;
            seo: {
                meta_description: string | null;
                meta_title: string | null;
            };
            title: string;
            updated_at: string;
        };
        /** GalleryCollection */
        GalleryCollection: components["schemas"]["GalleryResource"][];
        /** GalleryDetailResource */
        GalleryDetailResource: {
            cover: components["schemas"]["Media"] | null;
            description: string | null;
            event: {
                slug: string;
                title: string;
            } | null;
            items: {
                caption: string | null;
                media: components["schemas"]["Media"];
            }[];
            items_count: number;
            slug: string;
            taken_on: string | null;
            title: string;
        };
        /** GalleryResource */
        GalleryResource: {
            cover: components["schemas"]["Media"] | null;
            description: string | null;
            event: {
                slug: string;
                title: string;
            } | null;
            items_count: number;
            slug: string;
            taken_on: string | null;
            title: string;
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
            /** @description Variante JPEG (1 200 px au plus) pour og:image et twitter:image ; null si elle n’est pas encore produite. */
            share: {
                height: number;
                /** Format: uri */
                url: string;
                width: number;
            } | null;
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
        /** PageResource */
        PageResource: {
            collections: Record<string, never> | {
                [key: string]: {
                    [key: string]: unknown;
                }[];
            };
            key: string;
            relations: Record<string, never> | {
                [key: string]: unknown;
            };
            sections: {
                content: {
                    [key: string]: unknown;
                };
                id: number | null;
                key: string;
            }[];
            seo: {
                meta_description: string | null;
                meta_title: string | null;
                og_image: components["schemas"]["Media"] | null;
            };
        };
        /** PreviewSessionResource */
        PreviewSessionResource: {
            changeset: {
                changes_count: number;
                id: number;
            };
            scope: string;
            user: {
                name: string;
            };
        };
        /** SitemapResource */
        SitemapResource: {
            path: string;
            updated_at: string | null;
        }[];
        /** SiteResource */
        SiteResource: {
            contact: {
                [key: string]: unknown;
            };
            footer_pages: {
                slug: string;
                title: string;
            }[];
            identity: {
                [key: string]: unknown;
            };
            layout: {
                errors: {
                    [key: string]: string;
                };
                footer: {
                    [key: string]: unknown;
                };
                header: {
                    [key: string]: unknown;
                };
                ui: {
                    [key: string]: string;
                };
            };
            legal: {
                [key: string]: string | null;
            };
            seo: {
                [key: string]: unknown;
            };
            social: {
                [key: string]: string | null;
            };
        };
    };
    responses: {
        /** @description Validation error */
        ValidationException: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @description A detailed description of each field that failed validation. */
                    errors: {
                        [key: string]: string[];
                    };
                    /** @description Errors overview. */
                    message: string;
                };
            };
        };
    };
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    "v1.achievements.index": {
        parameters: {
            query?: {
                category?: string | null;
                page?: number | null;
                per_page?: number | null;
            };
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `AchievementResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AchievementCollection"];
                        meta: {
                            categories: string;
                            pagination: {
                                last_page: number;
                                page: number;
                                per_page: number;
                                total: number;
                            };
                        };
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.achievements.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `AchievementDetailResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AchievementDetailResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.collections.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                name: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `CollectionItemsResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["CollectionItemsResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.events.index": {
        parameters: {
            query?: {
                category?: string | null;
                page?: number | null;
                per_page?: number | null;
                scope?: "upcoming" | "past" | "all" | null;
            };
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `EventResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["EventCollection"];
                        meta: {
                            pagination: {
                                last_page: number;
                                page: number;
                                per_page: number;
                                total: number;
                            };
                        };
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.events.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `EventDetailResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["EventDetailResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.free-pages.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `FreePageResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["FreePageResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.galleries.index": {
        parameters: {
            query?: {
                page?: number | null;
                per_page?: number | null;
            };
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `GalleryResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["GalleryCollection"];
                        meta: {
                            pagination: {
                                last_page: number;
                                page: number;
                                per_page: number;
                                total: number;
                            };
                        };
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.galleries.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `GalleryDetailResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["GalleryDetailResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.pages.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                page: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `PageResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["PageResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.preview.session": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `PreviewSessionResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["PreviewSessionResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.site.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `SiteResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["SiteResource"];
                        meta: {
                            registry_hash: string;
                        } | {
                            preview: {
                                changeset_id: number;
                                draft_only: unknown[];
                                scope: string;
                            } | null;
                            registry_hash: string;
                        };
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.sitemap.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `SitemapResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["SitemapResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
}
